'use client';

import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function DeleteAccountPage() {
  const [step, setStep] = useState<'email' | 'verify' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: 6-Digit Email OTP Bhejo
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Kripya apna registered Gmail / Email daalein.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: false },
      });

      if (error) {
        setErrorMsg(error.message || 'Is email par koi account nahi mila.');
      } else {
        setStep('verify');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'OTP bhejne mein error aaya.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: OTP + Password Verify Karke Permanently Delete Karo
  const handlePermanentDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (otp.trim().length !== 6) {
      setErrorMsg('Kripya email par aaya 6-ank ka OTP daalein.');
      return;
    }
    if (!password) {
      setErrorMsg('Kripya apna account password daalein.');
      return;
    }

    setLoading(true);
    try {
      // Pehle 6-digit OTP verify karo
      const { error: otpError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: otp.trim(),
        type: 'email',
      });

      if (otpError) {
        setErrorMsg('Galat ya expired OTP! Kripya sahi 6-digit OTP daalein.');
        setLoading(false);
        return;
      }

      // Ab backend API se Password verify + Permanent Delete karo
      const res = await fetch('/api/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          reason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Account delete nahi ho saka.');
        setLoading(false);
        return;
      }

      // Local storage bhi clean karo
      localStorage.clear();
      sessionStorage.clear();
      setStep('done');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kuch galat hua, dubara koshish karein.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <h1 className="text-xl font-extrabold text-rose-400 mb-1">
          Permanent Account Deletion
        </h1>
        <p className="text-xs text-slate-400 mb-5">
          AIRAVAT SEVA — Aapka profile, documents aur saara data hamesha ke liye delete ho jayega.
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {errorMsg}
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Registered Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Reason for Deleting (Optional)
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Account delete karne ka karan..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'OTP Bhej Rahe Hain...' : 'Send 6-Digit Verification OTP →'}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handlePermanentDelete} className="space-y-4">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[11px] text-cyan-300">
              <strong>{email}</strong> par 6-ank ka OTP bheja gaya hai.
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                6-Digit Email OTP
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white tracking-widest font-mono outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Enter Your Account Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Apna password daalein"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
            >
              {loading ? 'Deleting Permanently...' : 'Verify OTP & Permanently Delete Account'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-4">
            <div className="text-3xl">✅</div>
            <h2 className="text-base font-bold text-emerald-400">
              Account Permanently Deleted
            </h2>
            <p className="text-xs text-slate-400">
              Aapka account aur saara data hamesha ke liye delete ho gaya hai. Ab aap kabhi bhi naya account bana sakte hain.
            </p>
            <a
              href="/"
              className="inline-block px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
            >
              Back to Home
            </a>
          </div>
        )}
      </div>
    </div>
  );
}