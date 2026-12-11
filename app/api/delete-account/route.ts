import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const { email, password, reason } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email aur Password dono zaroori hain.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: 'Server configuration error: Service role key missing.' },
        { status: 500 }
      );
    }

    // 1. Pehle user ke Email + Password ko verify karo
    const anonClient = createClient(supabaseUrl, supabaseAnonKey);
    const { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError || !signInData?.user) {
      return NextResponse.json(
        { error: 'Galat Password! Kripya sahi password daalein.' },
        { status: 401 }
      );
    }

    const userId = signInData.user.id;
    const cleanEmail = email.trim().toLowerCase();

    // 2. Admin client se Database aur Auth se permanently delete karo
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Custom tables se user ka data delete karo (agar tables maujood hain)
    await adminClient.from('profiles').delete().eq('email', cleanEmail);
    await adminClient.from('users').delete().eq('email', cleanEmail);
    await adminClient.from('applications').delete().eq('user_email', cleanEmail);
    await adminClient.from('vault_documents').delete().eq('user_email', cleanEmail);

    // Supabase Auth se user ko permanently delete karo
    const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(userId);

    if (deleteAuthError) {
      return NextResponse.json(
        { error: 'Account delete karne mein samasya aayi: ' + deleteAuthError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Aapka account aur saara data permanently delete kar diya gaya hai.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Server error occurred.' },
      { status: 500 }
    );
  }
}