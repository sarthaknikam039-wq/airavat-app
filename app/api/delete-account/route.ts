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

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: 'Server configuration error: Service role key missing.' },
        { status: 500 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPin = password.trim();

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 1. airavat_users टेबल से यूज़र और उसका 6-digit pin_code चेक करें
    const { data: dbUser, error: dbError } = await adminClient
      .from('airavat_users')
      .select('email, pin_code')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (dbError || !dbUser) {
      return NextResponse.json(
        { error: 'Account not found in database.' },
        { status: 404 }
      );
    }

    if (dbUser.pin_code !== cleanPin) {
      return NextResponse.json(
        { error: 'Incorrect 6-Digit PIN! Please enter your registered PIN.' },
        { status: 401 }
      );
    }

    // 2. Database की सभी टेबल्स से यूज़र का डेटा permanently delete करें
    await adminClient.from('airavat_users').delete().eq('email', cleanEmail);
    await adminClient.from('profiles').delete().eq('email', cleanEmail);
    await adminClient.from('applications').delete().eq('user_email', cleanEmail);
    await adminClient.from('vault_documents').delete().eq('user_email', cleanEmail);
    await adminClient.from('support_messages').delete().eq('user_email', cleanEmail);

    // 3. Supabase Auth से भी यूज़र को खोजकर permanently delete करें
    const { data: usersList } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const authUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (authUser) {
      await adminClient.auth.admin.deleteUser(authUser.id);
    }

    return NextResponse.json({
      success: true,
      message: 'Account and all associated data permanently deleted.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Server error occurred.' },
      { status: 500 }
    );
  }
}