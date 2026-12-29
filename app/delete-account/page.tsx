'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function DeleteAccountPage() {
  const router = useRouter();
  const [lang, setLang] = useState<'mr' | 'hi' | 'en'>('mr');
  const [step, setStep] = useState<'email' | 'verify' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isReady, setIsReady] = useState(false);

  // Theme aani language flicker shivay load kara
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
    const urlLang = params.get('lang');
    const savedLang =
      urlLang ||
      localStorage.getItem('airavat_lang') ||
      localStorage.getItem('language') ||
      localStorage.getItem('lang') ||
      'en';

    if (savedLang === 'en' || savedLang === 'hi' || savedLang === 'mr') {
      setLang(savedLang);
      try {
        localStorage.setItem('airavat_lang', savedLang);
        localStorage.setItem('language', savedLang);
      } catch (e) {}
    }

    setIsReady(true);
  }, []);

  if (!isReady) {
    return null;
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया तुमचा रजिस्टर्ड ईमेल टाका.'
          : lang === 'hi'
          ? 'कृपया अपना रजिस्टर्ड ईमेल दर्ज करें।'
          : 'Please enter your registered email.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: false },
      });

      if (error) {
        setErrorMsg(
          lang === 'mr'
            ? 'या ईमेलवर कोणतेही अकाउंट सापडले नाही.'
            : lang === 'hi'
            ? 'इस ईमेल पर कोई अकाउंट नहीं मिला।'
            : 'No account found with this email.'
        );
      } else {
        setStep('verify');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error sending OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handlePermanentDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (otp.trim().length !== 6) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया ईमेलवर आलेला ६-अंकी OTP टाका.'
          : lang === 'hi'
          ? 'कृपया ईमेल पर आया ६-अंकों का OTP दर्ज करें।'
          : 'Please enter the 6-digit OTP sent to your email.'
      );
      return;
    }
    if (pin.trim().length !== 6) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया तुमचा ६-अंकी Security PIN टाका.'
          : lang === 'hi'
          ? 'कृपया अपना ६-अंकों का Security PIN दर्ज करें।'
          : 'Please enter your 6-digit Security PIN.'
      );
      return;
    }

    setLoading(true);
    try {
      const { error: otpError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: otp.trim(),
        type: 'email',
      });

      if (otpError) {
        setErrorMsg(
          lang === 'mr'
            ? 'चुकीचा किंवा जुना OTP! कृपया बरोबर ६-अंकी OTP टाका.'
            : lang === 'hi'
            ? 'गलत या पुराना OTP! कृपया सही ६-अंकों का OTP दर्ज करें।'
            : 'Invalid or expired OTP! Please enter the correct 6-digit OTP.'
        );
        setLoading(false);
        return;
      }

      const res = await fetch('/api/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: pin.trim(),
          reason,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(
          lang === 'mr'
            ? 'चुकीचा ६-अंकी PIN! कृपया तुमचा रजिस्टर्ड PIN टाका.'
            : lang === 'hi'
            ? 'गलत ६-अंकों का PIN! कृपया अपना रजिस्टर्ड PIN दर्ज करें।'
            : data.error || 'Incorrect 6-Digit PIN!'
        );
        setLoading(false);
        return;
      }
     const cleanEmail = email.trim().toLowerCase();

// फक्त याच Customer चा local chat cache delete करा
try {
  const allChats = JSON.parse(
    localStorage.getItem('AIRAVAT_SUPPORT_CHATS') || '{}'
  );

  if (
    allChats &&
    typeof allChats === 'object' &&
    !Array.isArray(allChats)
  ) {
    Object.keys(allChats).forEach((k) => {
      if (k.trim().toLowerCase() === cleanEmail) {
        delete allChats[k];
      }
    });

    localStorage.setItem(
      'AIRAVAT_SUPPORT_CHATS',
      JSON.stringify(allChats)
    );
  }
} catch (e) {
  console.error('Customer chat cache cleanup failed:', e);
}

// फक्त deleted account चे login details काढा
try {
  const activeEmail = (
    localStorage.getItem('airavat_user_email') || ''
  ).trim().toLowerCase();

  if (activeEmail === cleanEmail) {
    localStorage.removeItem('airavat_user_email');
    localStorage.removeItem('AIRAVAT_CURRENT_USER');
  }
} catch (e) {
  console.error('Customer local login cleanup failed:', e);
}

// Supabase browser session बंद करा
try {
  await supabase.auth.signOut();
} catch (e) {
  console.error('Supabase sign out failed:', e);
}

setStep('done');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.setItem('airavat_reopen_settings', 'true');
              }
              router.push(`/?lang=${lang}`);
            }}
            className="text-xs text-cyan-400 hover:underline font-semibold cursor-pointer"
          >
            {lang === 'mr' ? '← मागे' : lang === 'hi' ? '← वापस' : '← Back'}
          </button>
          <span className="text-[11px] font-mono text-slate-400">AIRAVAT SEVA</span>
        </div>

        <h1 className="text-xl font-extrabold text-rose-400 mb-1">
          {lang === 'mr'
            ? 'अकाउंट कायमचे डिलीट करा'
            : lang === 'hi'
            ? 'अकाउंट हमेशा के लिए हटाएं'
            : 'Permanent Account Deletion'}
        </h1>
        <p className="text-xs text-slate-400 mb-5">
          {lang === 'mr'
            ? 'तुमचे प्रोफाईल, कागदपत्रे आणि सर्व माहिती कायमची डिलीट होईल.'
            : lang === 'hi'
            ? 'आपका प्रोफ़ाइल, दस्तावेज़ और सारा डेटा हमेशा के लिए हटा दिया जाएगा।'
            : 'Your profile, documents, and all data will be permanently deleted.'}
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
                {lang === 'mr'
                  ? 'रजिस्टर्ड ईमेल पत्ता'
                  : lang === 'hi'
                  ? 'रजिस्टर्ड ईमेल पता'
                  : 'Registered Email Address'}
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
                {lang === 'mr'
                  ? 'डिलीट करण्याचे कारण (ऐच्छिक)'
                  : lang === 'hi'
                  ? 'अकाउंट हटाने का कारण (वैकल्पिक)'
                  : 'Reason for Deleting (Optional)'}
              </label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  lang === 'mr'
                    ? 'कारण लिहा...'
                    : lang === 'hi'
                    ? 'कारण लिखें...'
                    : 'Enter reason...'
                }
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading
                ? lang === 'mr'
                  ? 'OTP पाठवत आहे...'
                  : lang === 'hi'
                  ? 'OTP भेज रहे हैं...'
                  : 'Sending OTP...'
                : lang === 'mr'
                ? '६-अंकी OTP पाठवा →'
                : lang === 'hi'
                ? '६-अंकों का OTP भेजें →'
                : 'Send 6-Digit Verification OTP →'}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handlePermanentDelete} className="space-y-4">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[11px] text-cyan-300">
              {lang === 'mr'
                ? `${email} वर ६-अंकी OTP पाठवला आहे.`
                : lang === 'hi'
                ? `${email} पर ६-अंकों का OTP भेजा गया है।`
                : `A 6-digit OTP has been sent to ${email}.`}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {lang === 'mr'
                  ? '६-अंकी ईमेल OTP'
                  : lang === 'hi'
                  ? '६-अंकों का ईमेल OTP'
                  : '6-Digit Email OTP'}
              </label>
              <input
                type="text"
                inputMode="numeric"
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
                {lang === 'mr'
                  ? 'तुमचा ६-अंकी Security PIN टाका'
                  : lang === 'hi'
                  ? 'अपना ६-अंकों का Security PIN दर्ज करें'
                  : 'Enter Your 6-Digit Security PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white tracking-widest font-mono outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
            >
              {loading
                ? lang === 'mr'
                  ? 'डिलीट होत आहे...'
                  : lang === 'hi'
                  ? 'हटाया जा रहा है...'
                  : 'Deleting Permanently...'
                : lang === 'mr'
                ? 'OTP व PIN तपासा व कायमचे डिलीट करा'
                : lang === 'hi'
                ? 'OTP व PIN सत्यापित करें और अकाउंट हटाएं'
                : 'Verify OTP & PIN — Delete Permanently'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center space-y-4 py-4">
            <div className="text-3xl">✅</div>
            <h2 className="text-base font-bold text-emerald-400">
              {lang === 'mr'
                ? 'अकाउंट कायमचे डिलीट झाले'
                : lang === 'hi'
                ? 'अकाउंट हमेशा के लिए हटा दिया गया'
                : 'Account Permanently Deleted'}
            </h2>
            <p className="text-xs text-slate-400">
              {lang === 'mr'
                ? 'तुमचे अकाउंट आणि सर्व डेटा कायमचा डिलीट झाला आहे. तुम्ही कधीही नवीन अकाउंट तयार करू शकता.'
                : lang === 'hi'
                ? 'आपका अकाउंट और सारा डेटा हमेशा के लिए हटा दिया गया है। अब आप कभी भी नया अकाउंट बना सकते हैं।'
                : 'Your account and all data have been permanently deleted. You can create a new account anytime.'}
            </p>
            <a
              href={`/?lang=${lang}`}
              className="inline-block px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
            >
              {lang === 'mr' ? 'होमवर जा' : lang === 'hi' ? 'होम पर जाएं' : 'Back to Home'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}