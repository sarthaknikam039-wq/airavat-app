
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

    if (appLookupError) throw appLookupError;

    // 3. Customer service requests शोधा
    const { data: userRequests, error: requestLookupError } =
      await adminClient
        .from('service_requests')
        .select('id')
        .eq('user_id', userId);

    if (requestLookupError) throw requestLookupError;

    const serviceRequestIds = (userRequests || []).map(
      (item: any) => item.id
    );

    // 4. Service request चे order chats आधी delete करा
    if (serviceRequestIds.length > 0) {
      const { error: orderChatsError } = await adminClient
        .from('order_chats')
        .delete()
        .in('request_id', serviceRequestIds);

      if (orderChatsError) throw orderChatsError;
    }

    // 5. Customer service requests delete करा
    const { error: serviceRequestsError } = await adminClient
      .from('service_requests')
      .delete()
      .eq('user_id', userId);

    if (serviceRequestsError) throw serviceRequestsError;

    // 6. Customer support messages delete करा
    const { error: supportSenderError } = await adminClient
      .from('support_messages')
      .delete()
      .eq('sender_email', cleanEmail);

    if (supportSenderError) throw supportSenderError;

    const { error: supportCustomerError } = await adminClient
      .from('support_messages')
      .delete()
      .eq('customer_email', cleanEmail);

    if (supportCustomerError) throw supportCustomerError;

        // 7. Customer आणि Admin दोघांचे chat messages delete करा

    // Customer ने पाठवलेले messages
    const { error: customerMessagesError } = await adminClient
      .from('messages')
      .delete()
      .eq('sender_email', cleanEmail);

    if (customerMessagesError) throw customerMessagesError;

    // Admin ने त्या customer ला पाठवलेले messages
    const { error: adminMessagesError } = await adminClient
      .from('messages')
      .delete()
      .eq('receiver_email', cleanEmail);

    if (adminMessagesError) throw adminMessagesError;

    // 8. Customer chat profile delete करा
    const { error: chatUsersError } = await adminClient
      .from('chat_users')
      .delete()
      .eq('email', cleanEmail);

    if (chatUsersError) throw chatUsersError;

    // 9. Customer documents - document_vault (UUID आधारित)
const { error: documentVaultError } = await adminClient
  .from('document_vault')
  .delete()
  .eq('user_id', userId);

if (documentVaultError) throw documentVaultError;

// 10. Customer documents - airavat_vault (Email आधारित)
const { error: airavatVaultError } = await adminClient
  .from('airavat_vault')
  .delete()
  .eq('user_email', cleanEmail);

if (airavatVaultError) throw airavatVaultError;

    // 10. Customer applications UUID ने delete करा
    const { error: applicationsError } = await adminClient
      .from('applications')
      .delete()
      .eq('user_id', userId);

    if (applicationsError) throw applicationsError;

    // 11. जुन्या email-based applications delete करा
    const { error: legacyApplicationsError } = await adminClient
      .from('applications')
      .delete()
      .eq('user_email', cleanEmail);

    if (legacyApplicationsError) throw legacyApplicationsError;

    // 12. Customer profile delete करा
    const { error: profilesError } = await adminClient
      .from('profiles')
      .delete()
      .eq('email', cleanEmail);

    if (profilesError) throw profilesError;

    // 13. Supabase Auth UUID email वरून शोधा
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

    // 14. Supabase Auth account delete
    if (authUser) {
      const { error: authDeleteError } =
        await adminClient.auth.admin.deleteUser(authUser.id);

      if (authDeleteError) throw authDeleteError;
    }

    // 15. AIRAVAT customer record शेवटी delete करा
    const { error: usersError } = await adminClient
      .from('airavat_users')
      .delete()
      .eq('id', userId);

    if (usersError) throw usersError;

    return NextResponse.json({
      success: true,
      message: 'Account database records permanently deleted.',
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
