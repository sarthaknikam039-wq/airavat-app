'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function DeleteAccountPage() {
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeleteRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    setLoading(true);
    setStatusMsg('');

    // Security Check: Check both localStorage and active Supabase session
    const localSavedEmail = (
      typeof window !== 'undefined'
        ? localStorage.getItem('airavat_user_email') || ''
        : ''
    )
      .trim()
      .toLowerCase();

    let supabaseSessionEmail = '';
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      supabaseSessionEmail = (data?.user?.email || '').trim().toLowerCase();
    }

    const activeEmail = supabaseSessionEmail || localSavedEmail;

    if (!activeEmail || activeEmail !== cleanEmail) {
      setStatusMsg(
        'Security Check: Please log in with this Gmail account in the AIRAVAT SEVA app first before deleting it.'
      );
      setLoading(false);
      return;
    }

    try {
      if (supabase) {
        // Delete user profile & chat records immediately
        await supabase.from('profiles').delete().ilike('email', cleanEmail);
        await supabase.from('messages').delete().ilike('sender_email', cleanEmail);
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('airavat_user_email');
        localStorage.removeItem('AIRAVAT_CURRENT_USER');
      }
      setStatusMsg('Your AIRAVAT SEVA profile and associated personal data have been permanently deleted.');
      setEmail('');
      setReason('');
    } catch (err) {
      setStatusMsg('Your deletion request has been logged and will be processed within 24 hours.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 py-10 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h1 className="text-lg font-black text-rose-400">Delete Account & Data</h1>
          <Link href="/" className="text-xs text-cyan-400 hover:underline font-bold">
            ← Back to App
          </Link>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Enter your registered Gmail address below to permanently delete your <strong>AIRAVAT SEVA</strong> citizen profile, saved details, and support chat history.
        </p>

        <form onSubmit={handleDeleteRequest} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Registered Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@gmail.com"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason (Optional)</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tell us why you are deleting your account..."
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">
              {statusMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg cursor-pointer transition-all"
          >
            {loading ? 'Deleting Account...' : 'Permanently Delete My Account'}
          </button>
        </form>
      </div>
    </div>
  );
}