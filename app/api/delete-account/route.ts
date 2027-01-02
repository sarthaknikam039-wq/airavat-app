import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function safeDelete(
  label: string,
  fn: () => PromiseLike<{ error: any }>,
  warnings: string[]
) {
  const { error } = await fn();
  if (!error) return;

  const code = String(error?.code || '');
  const message = String(error?.message || 'Unknown delete error');

  // 42P01 = table does not exist, 42703 = column does not exist
  if (code === '42P01' || code === '42703') {
    const note = `${label}: skipped (${code} - ${message})`;
    console.warn('AIRAVAT DELETE WARNING:', note);
    warnings.push(note);
    return;
  }

  // 42501 = permission denied (e.g., schema/grant mismatch on secondary table)
  if (code === '42501') {
    const note = `${label}: permission denied (${message})`;
    console.error('AIRAVAT DELETE PERMISSION WARNING:', note);
    warnings.push(note);
    return;
  }

  throw error;
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and 6-Digit PIN are required.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: 'Server configuration error.' },
        { status: 500 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPin = String(password).trim();

    if (!/^\d{6}$/.test(cleanPin)) {
      return NextResponse.json(
        { error: 'PIN must contain exactly 6 digits.' },
        { status: 400 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const warnings: string[] = [];

    // 1. Customer account आणि PIN verify
    const { data: dbUser, error: dbError } = await adminClient
      .from('airavat_users')
      .select('id, email, pin_code')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (dbError) throw dbError;

    if (!dbUser) {
      return NextResponse.json(
        { error: 'Account not found.' },
        { status: 404 }
      );
    }

    if (String(dbUser.pin_code).trim() !== cleanPin) {
      return NextResponse.json(
        { error: 'Incorrect 6-Digit PIN.' },
        { status: 401 }
      );
    }

    const userId = dbUser.id;

    // 2. Customer applications शोधा
    const { data: userApplications, error: appLookupError } =
      await adminClient
        .from('applications')
        .select('id, req_code')
        .eq('user_id', userId);

    if (appLookupError) {
      const code = String(appLookupError?.code || '');
      if (code === '42P01' || code === '42703' || code === '42501') {
        warnings.push(`applications lookup: ${appLookupError.message}`);
      } else {
        throw appLookupError;
      }
    }
    void userApplications;

    // 3. Customer service requests शोधा
    let serviceRequestIds: any[] = [];
    const { data: userRequests, error: requestLookupError } =
      await adminClient
        .from('service_requests')
        .select('id')
        .eq('user_id', userId);

    if (requestLookupError) {
      const code = String(requestLookupError?.code || '');
      if (code === '42P01' || code === '42703' || code === '42501') {
        warnings.push(`service_requests lookup: ${requestLookupError.message}`);
      } else {
        throw requestLookupError;
      }
    } else {
      serviceRequestIds = (userRequests || []).map((item: any) => item.id);
    }

    // 4. Service request चे order chats आधी delete करा
    if (serviceRequestIds.length > 0) {
      await safeDelete(
        'order_chats',
        () =>
          adminClient
            .from('order_chats')
            .delete()
            .in('request_id', serviceRequestIds),
        warnings
      );
    }

    // 5. Customer service requests delete करा
    await safeDelete(
      'service_requests',
      () => adminClient.from('service_requests').delete().eq('user_id', userId),
      warnings
    );

    // 6. Customer support messages delete करा
    await safeDelete(
      'support_messages(sender_email)',
      () =>
        adminClient
          .from('support_messages')
          .delete()
          .eq('sender_email', cleanEmail),
      warnings
    );

    await safeDelete(
      'support_messages(customer_email)',
      () =>
        adminClient
          .from('support_messages')
          .delete()
          .eq('customer_email', cleanEmail),
      warnings
    );

    // 7. Customer आणि Admin दोघांचे chat messages delete करा
    // Customer ने पाठवलेले messages
    await safeDelete(
      'messages(sender_email)',
      () => adminClient.from('messages').delete().eq('sender_email', cleanEmail),
      warnings
    );

    // Admin ने त्या customer ला पाठवलेले messages
    await safeDelete(
      'messages(receiver_email)',
      () =>
        adminClient.from('messages').delete().eq('receiver_email', cleanEmail),
      warnings
    );

    // 8. Customer chat profile delete करा
    await safeDelete(
      'chat_users',
      () => adminClient.from('chat_users').delete().eq('email', cleanEmail),
      warnings
    );

    // 9. Customer documents - document_vault (UUID आधारित)
    await safeDelete(
      'document_vault',
      () => adminClient.from('document_vault').delete().eq('user_id', userId),
      warnings
    );

    // 10. Customer documents - airavat_vault (Email आधारित)
    await safeDelete(
      'airavat_vault',
      () =>
        adminClient.from('airavat_vault').delete().eq('user_email', cleanEmail),
      warnings
    );

    // 11. Customer applications UUID ने delete करा
    await safeDelete(
      'applications(user_id)',
      () => adminClient.from('applications').delete().eq('user_id', userId),
      warnings
    );

    // 12. जुन्या email-based applications delete करा
    await safeDelete(
      'applications(user_email)',
      () =>
        adminClient.from('applications').delete().eq('user_email', cleanEmail),
      warnings
    );

    // 13. Customer profile delete करा
    await safeDelete(
      'profiles',
      () => adminClient.from('profiles').delete().eq('email', cleanEmail),
      warnings
    );

    // 14. Supabase Auth UUID email वरून शोधा
    // airavat_users.id आणि auth.users.id वेगळे आहेत.
    let authUser: any = null;
    let page = 1;

    while (!authUser) {
      const { data: usersList, error: usersListError } =
        await adminClient.auth.admin.listUsers({
          page,
          perPage: 1000,
        });

      if (usersListError) throw usersListError;

      const users = usersList?.users || [];

      authUser = users.find(
        (u) => u.email?.trim().toLowerCase() === cleanEmail
      );

      if (authUser || users.length < 1000) break;

      page++;
    }

    // 15. Supabase Auth account delete
    if (authUser) {
      const { error: authDeleteError } =
        await adminClient.auth.admin.deleteUser(authUser.id);

      if (authDeleteError) throw authDeleteError;
    }

    // 16. AIRAVAT customer record शेवटी delete करा
    const { error: usersError } = await adminClient
      .from('airavat_users')
      .delete()
      .eq('id', userId);

    if (usersError) throw usersError;

    return NextResponse.json({
      success: true,
      message: 'Account database records permanently deleted.',
      warnings,
    });
  } catch (err: any) {
    console.error('AIRAVAT DELETE ACCOUNT ERROR:', err);

    return NextResponse.json(
      {
        success: false,
        error: err?.message || 'Server error occurred.',
      },
      { status: 500 }
    );
  }
}