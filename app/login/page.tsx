'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { useRouter } from 'next/navigation';

type Language = 'mr' | 'hi' | 'en';
type ScreenView = 
  | 'INITIAL_CHOICE'   // New Account vs Sign In choice
  | 'QUICK_PIN'        // Rozcha direct 6-digit PIN login (No email needed)
  | 'NEW_REGISTER'     // New registration email entry
  | 'EXISTING_LOGIN'   // Existing user email entry
  | 'VERIFY_OTP'       // Email OTP verification
  | 'SET_PIN'          // Set lifetime permanent 6-digit PIN
  | 'ENTER_OLD_PIN';   // Re-enter old PIN after OTP on fresh device

export default function AiravatLoginPage() {
  /* airavat_theme_and_session_sync */
  const [isThemeReady, setIsThemeReady] = useState(false);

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
    document.documentElement.style.backgroundColor = color;
    let meta = document.querySelector(
      'meta[name="theme-color"]'
    ) as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = color;
    setIsThemeReady(true);

    const user = localStorage.getItem('airavat_user_email');
    const isLogout = sessionStorage.getItem('airavat_logged_out');
    if (isLogout === 'true' || !user) {
      sessionStorage.removeItem('airavat_logged_out');
      setScreen('INITIAL_CHOICE');
    } else {
      setScreen('QUICK_PIN');
    }
  }, []);

  const [showWelcomeAnim, setShowWelcomeAnim] = useState(false);
  const [showSwitchConfirm, setShowSwitchConfirm] = useState(false);
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  // 3 Languages Support (Default Marathi)
  const [lang, setLangState] = useState<'mr' | 'hi' | 'en'>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('airavat_lang') as 'mr' | 'hi' | 'en';
      if (saved === 'mr' || saved === 'hi' || saved === 'en') {
        setLangState(saved);
      } else {
        setLangState('en');
      }
    } catch (e) {
      setLangState('en');
    }
  }, []);

  const setLang = (nextLang: 'mr' | 'hi' | 'en') => {
    setLangState(nextLang);
    try {
      localStorage.setItem('airavat_lang', nextLang);
    } catch (e) {}
  };

  // Screen & Navigation States
  const [screen, setScreen] = useState<ScreenView | null>(null);
  const [accountType, setAccountType] = useState<'NEW' | 'EXISTING'>('NEW');
  const [isForgotMode, setIsForgotMode] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [savedUserEmail, setSavedUserEmail] = useState<string | null>(null);

  // Feedback & Control States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [showPin, setShowPin] = useState(false);

  // Dictionary for complete Marathi, Hindi & English UI
  const dict = {
    mr: {
      subTitle: "शासकीय सेवा व डिजिटल सेवा केंद्र",
      choiceTitle: "आपले स्वागत आहे",
      choiceSub: "कृपया खालीलपैकी एक पर्याय निवडा",
      newAccBtn: "नवीन खाते तयार करा (New Account)",
      oldAccBtn: "माझे जुने खाते आहे (Sign In)",
      quickPinTitle: "6-Digit Security PIN टाका",
      enterEmailTitleNew: "नवीन खाते उघडा",
      enterEmailTitleOld: "खात्यात लॉगिन करा",
      enterEmailSub: "सुरक्षित OTP साठी आपला Gmail / Email टाका",
      emailLabel: "Email Address:",
      continueBtn: "पुढे चला (OTP मिळवा) →",
      checking: "तपासत आहे...",
      verifyOtpTitle: "Email OTP पडताळणी",
      verifyOtpSub: "वर आलेला 6-अंकी OTP टाका:",
      verifyOtpBtn: "OTP पडताळा (Verify) ✓",
      resendOtp: "पुन्हा OTP पाठवा",
      setPinTitleNew: "कायमस्वरूपी 6-अंकी PIN तयार करा",
      setPinTitleForgot: "नवीन 6-अंकी PIN सेट करा",
      setPinSub: "हा PIN आयुष्यभर लक्षात ठेवा, पुन्हा पासवर्डची गरज पडणार नाही",
      choosePin: "6-अंकी PIN निवडा:",
      confirmPin: "PIN पुन्हा प्रविष्ट करा (Confirm):",
      savePinBtn: "PIN सेव्ह करून खाते उघडा ✓",
      enterOldPinTitle: "आपला जुना 6-अंकी PIN टाका",
      enterOldPinSub: "पूर्वी वापरलेला सुरक्षित PIN टाका",
      loginBtn: "खाते उघडा (Login) →",
      forgotPinBtn: "PIN विसरलात? (Forgot PIN)",
      switchAcc: "दुसरे खाते वापरा ⎋",
      backBtn: "← मागे जा",
      showPin: "PIN दाखवा",
      errValidEmail: "कृपया अचूक ईमेल पत्ता टाका.",
      errOtpLength: "कृपया पूर्ण 6-अंकी OTP टाका.",
      errPinMismatch: "दोन्ही PIN जुळत नाहीत. पुन्हा तपासा.",
      errPinLength: "PIN अचूक 6 अंकांचाच असावा.",
      errWrongPin: "चुकीचा PIN आहे! कृपया तपासा किंवा Forgot PIN करा.",
      errAccNotFound: "या ईमेलवर खाते सापडले नाही. कृपया नवीन खाते तयार करा.",
      errUserExists: "या ईमेलवर आधीच खाते आहे. कृपया 'लॉगिन करा' निवडा."
    },
    hi: {
      subTitle: "सरकारी सेवाएं एवं डिजिटल नागरिक पोर्टल",
      choiceTitle: "आपका स्वागत है",
      choiceSub: "कृपया नीचे दिए गए विकल्पों में से चुनें",
      newAccBtn: "नया खाता बनाएं (New Account)",
      oldAccBtn: "मेरा पुराना खाता है (Sign In)",
      quickPinTitle: "6-Digit Security PIN दर्ज करें",
      enterEmailTitleNew: "नया खाता खोलें",
      enterEmailTitleOld: "खाते में लॉगिन करें",
      enterEmailSub: "सुरक्षित OTP के लिए अपना Gmail / Email दर्ज करें",
      emailLabel: "Email Address:",
      continueBtn: "आगे बढ़ें (OTP पाएं) →",
      checking: "जांच जारी है...",
      verifyOtpTitle: "Email OTP सत्यापन",
      verifyOtpSub: "पर भेजा गया 6-अंकीय OTP दर्ज करें:",
      verifyOtpBtn: "OTP सत्यापित करें (Verify) ✓",
      resendOtp: "पुनः OTP भेजें",
      setPinTitleNew: "स्थाई 6-अंकीय PIN सेट करें",
      setPinTitleForgot: "नया 6-अंकीय PIN बनाएं",
      setPinSub: "यह PIN जीवनभर याद रखें, भविष्य में किसी पासवर्ड की आवश्यकता नहीं होगी",
      choosePin: "6-अंकीय PIN चुनें:",
      confirmPin: "PIN पुनः दर्ज करें (Confirm):",
      savePinBtn: "PIN सुरक्षित करें और खाता खोलें ✓",
      enterOldPinTitle: "अपना पुराना 6-अंकीय PIN दर्ज करें",
      enterOldPinSub: "पूर्व में उपयोग किया गया PIN दर्ज करें",
      loginBtn: "खाता खोलें (Login) →",
      forgotPinBtn: "PIN भूल गए? (Forgot PIN)",
      switchAcc: "दूसरा खाता चुनें ⎋",
      backBtn: "← वापस जाएं",
      showPin: "PIN देखें",
      errValidEmail: "कृपया सही ईमेल पता दर्ज करें.",
      errOtpLength: "कृपया पूरा 6-अंकीय OTP दर्ज करें.",
      errPinMismatch: "दोनों PIN मेल नहीं खा रहे हैं.",
      errPinLength: "PIN ठीक 6 अंकों का होना चाहिए.",
      errWrongPin: "गलत PIN दर्ज किया गया है! कृपया जांचें या Forgot PIN करें.",
      errAccNotFound: "इस ईमेल पर कोई खाता नहीं मिला. कृपया नया खाता बनाएं.",
      errUserExists: "इस ईमेल पर पहले से खाता मौजूद है. कृपया 'लॉगिन' चुनें."
    },
    en: {
      subTitle: "Government & Digital Public Services Portal",
      choiceTitle: "Welcome to AIRAVAT SEVA",
      choiceSub: "Please select an option to get started",
      newAccBtn: "Create New Account",
      oldAccBtn: "Sign In with Existing Account",
      quickPinTitle: "Enter 6-Digit Security PIN",
      enterEmailTitleNew: "Create New Account",
      enterEmailTitleOld: "Sign In to Account",
      enterEmailSub: "Enter your Gmail / Email to receive verification OTP",
      emailLabel: "Email Address:",
      continueBtn: "Continue (Get OTP) →",
      checking: "Verifying...",
      verifyOtpTitle: "Email OTP Verification",
      verifyOtpSub: "Enter 6-digit OTP sent to:",
      verifyOtpBtn: "Verify OTP ✓",
      resendOtp: "Resend Code",
      setPinTitleNew: "Create Lifetime 6-Digit PIN",
      setPinTitleForgot: "Set New 6-Digit PIN",
      setPinSub: "Use this single PIN for all future logins without passwords",
      choosePin: "Choose 6-Digit PIN:",
      confirmPin: "Confirm 6-Digit PIN:",
      savePinBtn: "Save PIN & Open Dashboard ✓",
      enterOldPinTitle: "Enter Existing 6-Digit PIN",
      enterOldPinSub: "Enter your registered PIN to authenticate",
      loginBtn: "Unlock Account (Login) →",
      forgotPinBtn: "Forgot PIN?",
      switchAcc: "Switch Account ⎋",
      backBtn: "← Go Back",
      showPin: "Show PIN",
      errValidEmail: "Please enter a valid email address.",
      errOtpLength: "Please enter complete 6-digit OTP.",
      errPinMismatch: "PIN numbers do not match.",
      errPinLength: "PIN must be exactly 6 digits.",
      errWrongPin: "Incorrect PIN! Please try again or use Forgot PIN.",
      errAccNotFound: "No account found for this email. Please create a new account.",
      errUserExists: "Account already exists for this email. Please choose Sign In."
    }
  };

  const t = dict[lang];

  // Lifetime Session Auto-Check
  useEffect(() => {
    try {
      const persistedEmail = localStorage.getItem('airavat_user_email');
      const sessionActive = localStorage.getItem('airavat_session_active');
      if (persistedEmail && sessionActive === 'true') {
        setSavedUserEmail(persistedEmail);
        setEmail(persistedEmail);
        setScreen('QUICK_PIN');
      } else {
        setScreen('INITIAL_CHOICE');
      }
    } catch (e) {
      setScreen('INITIAL_CHOICE');
    }
  }, []);

  // OTP Timer Countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Cleanup redirect timer on unmount
  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const clearAlerts = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  // 1. Send OTP to Email (Supports Registration, Login & Forgot Flow)
  const handleSendOtp = async (targetEmail: string, isForgot = false) => {
    clearAlerts();
    const cleanEmail = targetEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setErrorMsg(t.errValidEmail);
      return;
    }

    setIsLoading(true);
    try {
      const { data: dbUser } = await supabase
        .from('airavat_users')
        .select('email, pin_code')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (!isForgot) {
        if (accountType === 'NEW' && dbUser && dbUser.pin_code) {
          setErrorMsg(t.errUserExists);
          setIsLoading(false);
          return;
        }
        if (accountType === 'EXISTING' && (!dbUser || !dbUser.pin_code)) {
          setErrorMsg(t.errAccNotFound);
          setIsLoading(false);
          return;
        }
      }

      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { shouldCreateUser: true }
      });

      if (otpError) throw otpError;

      setIsForgotMode(isForgot);
      setCountdown(60);
      setSuccessMsg(`OTP sent to ${cleanEmail}`);
      setScreen('VERIFY_OTP');
    } catch (err: any) {
      setErrorMsg(err.message || 'OTP sending failed');
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearAlerts();
    const token = otp.join('');
    if (token.length !== 6) {
      setErrorMsg(t.errOtpLength);
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: token,
        type: 'email',
      });

      if (error) throw error;

      if (accountType === 'NEW' || isForgotMode) {
        setScreen('SET_PIN');
      } else {
        setScreen('ENTER_OLD_PIN');
      }
    } catch (err: any) {
      setErrorMsg('Invalid or Expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Save Lifetime 6-Digit PIN to Database
  const handleSavePin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearAlerts();

    if (pin.length !== 6) {
      setErrorMsg(t.errPinLength);
      return;
    }
    if (pin !== confirmPin) {
      setErrorMsg(t.errPinMismatch);
      return;
    }

    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      const { error } = await supabase
        .from('airavat_users')
        .upsert(
          {
            email: cleanEmail,
            pin_code: pin.trim(),
            is_verified: true,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'email' }
        );

      if (error) throw error;

      localStorage.setItem('airavat_user_email', cleanEmail);
      localStorage.setItem('airavat_session_active', 'true');
      localStorage.setItem('airavat_session_unlocked', 'true');
      setShowWelcomeAnim(true);
      redirectTimeoutRef.current = setTimeout(() => {
        window.location.replace(localStorage.getItem('airavat_last_route') || '/');
      }, 1800);
    } catch (err: any) {
      setErrorMsg('Database save error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Authenticate PIN (Direct Quick PIN / Old PIN on login)
  const handlePinAuth = async (enteredPin: string) => {
    if (enteredPin.length !== 6) return;
    clearAlerts();
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    try {
      const { data, error } = await supabase
        .from('airavat_users')
        .select('pin_code')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (error) throw error;

      if (data && data.pin_code === enteredPin.trim()) {
        localStorage.setItem('airavat_user_email', cleanEmail);
        localStorage.setItem('airavat_session_active', 'true');
        localStorage.setItem('airavat_session_unlocked', 'true');
        setShowWelcomeAnim(true);
        redirectTimeoutRef.current = setTimeout(() => {
          window.location.replace(localStorage.getItem('airavat_last_route') || '/');
        }, 1800);
      } else {
        setErrorMsg(t.errWrongPin);
        setPin('');
      }
    } catch (err: any) {
      setErrorMsg('Auth failed: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Logout / Device Session Reset
  const handleLogout = () => {
    try {
      localStorage.removeItem('airavat_user_email');
      localStorage.removeItem('airavat_session_active');
    } catch (e) {}
    setSavedUserEmail(null);
    setEmail('');
    setPin('');
    setConfirmPin('');
    setOtp(['', '', '', '', '', '']);
    setScreen('INITIAL_CHOICE');
  };

  if (screen === null || !isThemeReady) return null;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 selection:bg-cyan-500 selection:text-black font-sans">
      
      {/* 3-Language Selector Bar */}
      <div className="w-full max-w-sm flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
          <span className="text-xs font-mono font-bold text-slate-400 uppercase">AIRAVAT GATEWAY</span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-full p-1 flex items-center gap-1 shadow-inner">
          <button
            type="button"
            onClick={() => setLang('mr')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
              lang === 'mr' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            मराठी
          </button>
          <button
            type="button"
            onClick={() => setLang('hi')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
              lang === 'hi' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            हिंदी
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
              lang === 'en' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            English
          </button>
        </div>
      </div>

      <div className="text-center mb-6">
       <h1 className="text-3xl font-black text-white tracking-widest">AIRAVAT SEVA</h1>
        <p className="text-xs text-slate-400 mt-1">{t.subTitle}</p>
      </div>

      <div className="w-full max-w-sm bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative">
        
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs text-center font-medium">
            {successMsg}
          </div>
        )}

        {/* 1. QUICK PIN SCREEN */}
        {screen === 'QUICK_PIN' && (
          <div className="text-center space-y-5">
            <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex items-center justify-center mx-auto text-cyan-400 text-2xl">
              🔒
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{t.quickPinTitle}</h2>
              <p className="text-xs text-slate-400 mt-1 font-mono truncate">{savedUserEmail}</p>
            </div>

            <div className="flex justify-center items-center gap-3 py-2">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full border transition-all duration-200 ${
                    pin.length > i ? 'bg-cyan-400 border-cyan-400 scale-110 shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'border-slate-700 bg-slate-800'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map((k, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={k === '' || isLoading}
                  onClick={() => {
                    if (k === '✓') {
                      if (pin.length === 6) {
                        handlePinAuth(pin);
                      } else {
                        setErrorMsg(t.errPinLength);
                      }
                      return;
                    }
                    if (k === '⌫') {
                      setPin(pin.slice(0, -1));
                    } else if (pin.length < 6) {
                      const next = pin + k;
                      setPin(next);
                    }
                  }}
                  className={`py-3 rounded-2xl text-base font-bold transition-all cursor-pointer ${
                    k === ''
                      ? 'bg-transparent border-0 cursor-default'
                      : k === '⌫'
                      ? 'bg-slate-800 hover:bg-slate-700 text-rose-400 border border-slate-700'
                      : k === '✓'
                      ? 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center text-xs pt-2">
              <button
                type="button"
                onClick={() => handleSendOtp(savedUserEmail || email, true)}
                className="text-cyan-400 underline cursor-pointer"
              >
                {t.forgotPinBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowSwitchConfirm(true)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                {t.switchAcc}
              </button>
            </div>
          </div>
        )}

        {/* 2. INITIAL CHOICE SCREEN */}
        {screen === 'INITIAL_CHOICE' && (
          <div className="space-y-4 text-center">
            <div>
              <h2 className="text-lg font-bold text-white">{t.choiceTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">{t.choiceSub}</p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAccountType('NEW');
                  setScreen('NEW_REGISTER');
                }}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-2xl shadow-lg cursor-pointer"
              >
                + {t.newAccBtn}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountType('EXISTING');
                  setScreen('EXISTING_LOGIN');
                }}
                className="w-full py-3.5 bg-slate-800 border border-slate-700 hover:border-cyan-500 text-slate-200 font-bold text-xs rounded-2xl cursor-pointer"
              >
                ➔ {t.oldAccBtn}
              </button>
            </div>
          </div>
        )}

        {/* 3. EMAIL ENTRY SCREEN */}
        {(screen === 'NEW_REGISTER' || screen === 'EXISTING_LOGIN') && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendOtp(email, false);
            }}
            className="space-y-4"
          >
            <div className="text-center">
              <h2 className="text-lg font-bold text-white">
                {accountType === 'NEW' ? t.enterEmailTitleNew : t.enterEmailTitleOld}
              </h2>
              <p className="text-xs text-slate-400 mt-1">{t.enterEmailSub}</p>
            </div>

            <div className="space-y-3">
              <div className="text-left space-y-1">
                <label className="text-[11px] font-semibold text-slate-300">{t.emailLabel}</label>
                <input
                  type="email"
                  required
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
              >
                {isLoading ? t.checking : t.continueBtn}
              </button>
            </div>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setScreen('INITIAL_CHOICE')}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                {t.backBtn}
              </button>
            </div>
          </form>
        )}

        {/* 4. VERIFY OTP SCREEN */}
        {screen === 'VERIFY_OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
            <div>
              <h2 className="text-base font-bold text-white">{t.verifyOtpTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">
                {t.verifyOtpSub} <span className="font-mono text-cyan-400">{email}</span>
              </p>
            </div>

            <div className="flex justify-center gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength={1}
                  inputMode="numeric"
                  value={otp[index]}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    const newOtp = [...otp];
                    newOtp[index] = val;
                    setOtp(newOtp);
                    if (val && index < 5) {
                      document.getElementById(`otp-${index + 1}`)?.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[index] && index > 0) {
                      document.getElementById(`otp-${index - 1}`)?.focus();
                    }
                  }}
                  className="w-10 h-12 text-center text-lg font-bold bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.join('').length !== 6}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
            >
              {isLoading ? t.checking : t.verifyOtpBtn}
            </button>

            <div className="flex justify-between items-center text-xs pt-1">
              <button
                type="button"
                disabled={countdown > 0}
                onClick={() => handleSendOtp(email, isForgotMode)}
                className={`text-cyan-400 ${countdown > 0 ? 'opacity-50 cursor-not-allowed' : 'underline cursor-pointer'}`}
              >
                {countdown > 0 ? `${t.resendOtp} (${countdown}s)` : t.resendOtp}
              </button>
              <button
                type="button"
                onClick={() => setScreen('INITIAL_CHOICE')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                {t.backBtn}
              </button>
            </div>
          </form>
        )}

        {/* 5. SET NEW PIN SCREEN */}
        {screen === 'SET_PIN' && (
          <form onSubmit={handleSavePin} className="space-y-4 text-center">
            <div>
              <h2 className="text-base font-bold text-white">
                {isForgotMode ? t.setPinTitleForgot : t.setPinTitleNew}
              </h2>
              <p className="text-xs text-slate-400 mt-1">{t.setPinSub}</p>
            </div>

            <div className="space-y-3 text-left">
              <div>
                <label className="text-[11px] font-semibold text-slate-400">{t.choosePin}</label>
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full text-center text-xl tracking-[0.5em] py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400">{t.confirmPin}</label>
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full text-center text-xl tracking-[0.5em] py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="toggleShowPin"
                  checked={showPin}
                  onChange={(e) => setShowPin(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 cursor-pointer"
                />
                <label htmlFor="toggleShowPin" className="text-[11px] text-slate-400 cursor-pointer">
                  {t.showPin}
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading || pin.length !== 6 || confirmPin.length !== 6}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? t.checking : t.savePinBtn}
              </button>
            </div>
          </form>
        )}

        {/* 6. ENTER OLD PIN SCREEN */}
        {screen === 'ENTER_OLD_PIN' && (
          <div className="space-y-4 text-center">
            <div>
              <h2 className="text-base font-bold text-white">{t.enterOldPinTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">{t.enterOldPinSub}</p>
            </div>

            <div className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                placeholder="••••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full text-center text-2xl tracking-[0.5em] py-3 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-cyan-500"
                autoFocus
              />

              <button
                type="button"
                disabled={isLoading || pin.length !== 6}
                onClick={() => handlePinAuth(pin)}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
              >
                {isLoading ? t.checking : t.loginBtn}
              </button>
            </div>

            <div className="flex justify-between items-center text-xs pt-1">
              <button
                type="button"
                onClick={() => handleSendOtp(email, true)}
                className="text-cyan-400 underline cursor-pointer"
              >
                {t.forgotPinBtn}
              </button>
              <button
                type="button"
                onClick={() => setScreen('INITIAL_CHOICE')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                {t.backBtn}
              </button>
            </div>
          </div>
        )}

      </div>
      {/* Animated Switch Account Confirmation Popup */}
      {showSwitchConfirm && (
        <div
          onClick={() => setShowSwitchConfirm(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl text-center space-y-4 transform transition-all duration-300 scale-100"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-2xl">
              🔄
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-black text-white">
                {lang === 'mr'
                  ? 'खाते बदलायचे आहे का?'
                  : lang === 'hi'
                  ? 'क्या आप खाता बदलना चाहते हैं?'
                  : 'Switch Account?'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === 'mr'
                  ? 'तुम्ही सध्याचे खाते सोडून दुसऱ्या खात्यात लॉगिन करू इच्छिता का?'
                  : lang === 'hi'
                  ? 'क्या आप वाकई वर्तमान खाते से बाहर निकलकर दूसरा खाता चुनना चाहते हैं?'
                  : 'Are you sure you want to log out and switch to another account?'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSwitchConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-all"
              >
                {lang === 'mr' ? 'रद्द करा' : lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSwitchConfirm(false);
                  handleLogout();
                }}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer shadow-lg shadow-cyan-500/20 transition-all"
              >
                {lang === 'mr'
                  ? 'हो, बदला'
                  : lang === 'hi'
                  ? 'हाँ, बदलें'
                  : 'Yes, Switch'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Welcome to AIRAVAT SEVA Screen UI */}
      {showWelcomeAnim && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center transition-all duration-700">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-3xl mb-4 shadow-[0_0_30px_rgba(6,182,212,0.5)]">
            🐘
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-widest text-white uppercase text-center px-4">
            AIRAVAT <span className="text-cyan-400">SEVA</span>
          </h1>
          <p className="text-xs text-slate-400 mt-2 font-mono tracking-widest uppercase">
            Securing your workspace...
          </p>
        </div>
      )}
    </div>
  );
}