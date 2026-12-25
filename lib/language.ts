"use client";

import { useState, useEffect } from "react";

export type Language = "mr" | "hi" | "en";

export const translations = {
  mr: {
    appName: "AIRAVAT",
    welcome: "स्वागत आहे!",
    subtitle: "सरकारी व डिजिटल सेवांसाठी आपले विश्वासू पोर्टल",
    chooseLang: "भाषा निवडा / Choose Language",
    enterEmail: "ईमेल पत्ता टाका",
    getOtp: "OTP मिळवा",
    enterOtp: "ईमेलवर आलेला OTP टाका",
    verifyOtp: "OTP तपासा",
    setPasscode: "४-अंकी सिक्युरिटी पासकोड सेट करा",
    enterPasscode: "आपला पासकोड टाका",
    loginBtn: "लॉगिन करा",
    myOrders: "माझे अर्ज (Orders)",
    pending: "काम बाकी (Pending)",
    completed: "पूर्ण झाले (Completed)",
    searchService: "कोणती सेवा हवी आहे? शोधा...",
    price: "फी",
    estimatedDays: "अपेक्षित दिवस",
    requiredDocs: "लागणारी कागदपत्रे",
    applyNow: "आता अर्ज करा",
    uploadDoc: "कागदपत्र निवडा",
    writeNote: "काही विशेष सूचना असल्यास इथे लिहा...",
    payUpi: "UPI द्वारे पेमेंट करा",
    enterUtr: "१२-अंकी UTR / Ref Number टाका",
    submitForm: "अर्ज सबमिट करा",
    chatSupport: "सपोर्ट चॅट (चालू अर्ज)",
    chatClosed: "अर्ज पूर्ण झाल्यामुळे ही चॅट बंद करण्यात आली आहे.",
    typeMessage: "मेसेज टाइप करा...",
    send: "पाठवा",
    help: "मदत व तक्रार",
    logout: "लॉगआउट",
    passcodeError: "चुकीचा पासकोड!",
  },
  hi: {
    appName: "AIRAVAT",
    welcome: "स्वागत है!",
    subtitle: "सरकारी एवं डिजिटल सेवाओं के लिए आपका भरोसेमंद पोर्टल",
    chooseLang: "भाषा चुनें / Choose Language",
    enterEmail: "ईमेल पता दर्ज करें",
    getOtp: "OTP प्राप्त करें",
    enterOtp: "ईमेल पर आया OTP दर्ज करें",
    verifyOtp: "OTP सत्यापित करें",
    setPasscode: "४-अंकों का सिक्योरिटी पासकोड सेट करें",
    enterPasscode: "अपना पासकोड दर्ज करें",
    loginBtn: "लॉगिन करें",
    myOrders: "मेरे आवेदन (Orders)",
    pending: "कार्य प्रगति पर (Pending)",
    completed: "पूर्ण हुआ (Completed)",
    searchService: "कौन सी सेवा चाहिए? खोजें...",
    price: "शुल्क",
    estimatedDays: "अनुमानित दिन",
    requiredDocs: "आवश्यक दस्तावेज़",
    applyNow: "आवेदन करें",
    uploadDoc: "दस्तावेज़ चुनें",
    writeNote: "कोई विशेष निर्देश हो तो यहाँ लिखें...",
    payUpi: "UPI द्वारा भुगतान करें",
    enterUtr: "१२-अंकों का UTR / Ref नंबर दर्ज करें",
    submitForm: "आवेदन सबमिट करें",
    chatSupport: "सपोर्ट चैट (सक्रिय आवेदन)",
    chatClosed: "आवेदन पूर्ण होने के कारण यह चैट बंद कर दी गई है।",
    typeMessage: "संदेश लिखें...",
    send: "भेजें",
    help: "सहायता एवं संपर्क",
    logout: "लॉगआउट",
    passcodeError: "गलत पासकोड!",
  },
  en: {
    appName: "AIRAVAT",
    welcome: "Welcome!",
    subtitle: "Your Trusted Digital & Government Services Portal",
    chooseLang: "Choose Language",
    enterEmail: "Enter your Email address",
    getOtp: "Get OTP",
    enterOtp: "Enter OTP received on Email",
    verifyOtp: "Verify OTP",
    setPasscode: "Set your 4-digit Security Passcode",
    enterPasscode: "Enter your Passcode",
    loginBtn: "Login",
    myOrders: "My Applications (Orders)",
    pending: "Pending / In-Progress",
    completed: "Completed",
    searchService: "Search for a service...",
    price: "Fee",
    estimatedDays: "Estimated Days",
    requiredDocs: "Required Documents",
    applyNow: "Apply Now",
    uploadDoc: "Select Document",
    writeNote: "Any special instructions for staff...",
    payUpi: "Pay via UPI",
    enterUtr: "Enter 12-digit UTR / Ref Number",
    submitForm: "Submit Application",
    chatSupport: "Support Chat (Active Request)",
    chatClosed: "This chat is closed because the request is marked completed.",
    typeMessage: "Type your message...",
    send: "Send",
    help: "Help & Support",
    logout: "Logout",
    passcodeError: "Incorrect Passcode!",
  },
};

export function useLanguage() {
  const [lang, setLang] = useState<Language>("mr");

  useEffect(() => {
    const saved = localStorage.getItem("airavat_lang") as Language;
    if (saved && (saved === "mr" || saved === "hi" || saved === "en")) {
      queueMicrotask(() => setLang(saved));
    }
  }, []);

  const changeLanguage = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("airavat_lang", newLang);
  };

  return { lang, t: translations[lang], changeLanguage };
}