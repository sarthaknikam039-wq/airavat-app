'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PrivacyPolicyPage() {
  const router = useRouter();
  const [isThemeReady, setIsThemeReady] = useState(false);
  const [lang, setLang] = useState<'mr' | 'hi' | 'en'>('mr');

  useEffect(() => {
    const savedTheme = (localStorage.getItem('airavat_theme') || 'default') as
      | 'default'
      | 'black'
      | 'white';
    const validTheme =
      savedTheme === 'black' || savedTheme === 'white' ? savedTheme : 'default';
    document.documentElement.setAttribute('data-theme', validTheme);
    document.documentElement.style.colorScheme =
      validTheme === 'white' ? 'light' : 'dark';
    const color =
      validTheme === 'white'
        ? '#f4f6f9'
        : validTheme === 'black'
        ? '#000000'
        : '#020617';
    let meta = document.querySelector(
      'meta[name="theme-color"]'
    ) as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = color;
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    const saved = qLang || localStorage.getItem('airavat_lang') || localStorage.getItem('language') || 'mr';
    if (saved === 'en' || saved === 'hi' || saved === 'mr') {
      setLang(saved);
    }
    setIsThemeReady(true);
  }, []);

  if (!isThemeReady) {
    return null;
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#020617] text-slate-200 py-8 px-4 pb-20">
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white">Privacy Policy — AIRAVAT SEVA</h1>
            <p className="text-xs text-slate-400 mt-1">Last Updated: December 2026</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.setItem('airavat_reopen_settings', 'true');
              }
              router.push('/');
            }}
            className="shrink-0 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold rounded-xl cursor-pointer"
          >
            ← Back
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
          <strong>Important Government Disclaimer:</strong> AIRAVAT SEVA is a private digital facilitation service and is <strong>NOT affiliated with, endorsed by, or associated with any Government entity</strong>. We assist citizens in filling out publicly available online forms. Official government portals (such as mahadbt.maharashtra.gov.in, nta.ac.in, cetcell.mahacet.org) remain the sole official sources.
        </div>

        <section className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          <h2 className="text-base font-bold text-cyan-400">1. Information We Collect</h2>
          <p>
            To process online application forms requested by you, AIRAVAT SEVA collects basic personal and demographic details you voluntarily submit, including your name, email address, mobile number, date of birth, category, address, payment transaction reference (UTR), and supporting documents uploaded by you.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          <h2 className="text-base font-bold text-cyan-400">2. How We Use & Protect Your Data</h2>
          <p>
            Your information is used strictly to complete the specific form-filling service you request and to provide live application status updates. All data is transmitted over encrypted HTTPS connections and stored securely on cloud infrastructure (Supabase & Cloudinary). We never sell, rent, or trade your personal data to third parties.
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          <h2 className="text-base font-bold text-cyan-400">3. Account & Data Deletion</h2>
          <p>
            You have full control over your data. You can permanently delete your profile and associated records anytime directly inside the app or via our{' '}
            <Link
  href={`/delete-account?lang=${lang}`}
  onClick={() => {
    try {
      localStorage.setItem('airavat_lang', lang);
      localStorage.setItem('language', lang);
    } catch (e) {}
  }}
  className="text-cyan-400 underline font-semibold"
>
  {lang === 'mr'
    ? 'अकाउंट डिलीट पेज'
    : lang === 'hi'
    ? 'अकाउंट डिलीट पेज'
    : 'Account Deletion Page'}
</Link>
          </p>
        </section>

        <section className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-300">
          <h2 className="text-base font-bold text-cyan-400">4. Contact Support</h2>
          <p>
            For any privacy or data-related questions, reach out via the in-app Support Chat Desk or email us at <span className="text-cyan-400 font-mono">nikamsarthak401@gmail.com</span>.
          </p>
        </section>
      </div>
    </div>
  );
}