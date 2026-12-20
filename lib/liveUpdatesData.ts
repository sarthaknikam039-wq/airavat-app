export type LiveUpdateItem = {
  id: string;
  badge: { mr: string; hi: string; en: string };
  badgeColor: 'emerald' | 'amber' | 'rose' | 'cyan';
  title: { mr: string; hi: string; en: string };
  lastDate: { mr: string; hi: string; en: string };
  desc: { mr: string; hi: string; en: string };
  category: string;
};

// ✅ FAKT ITHECH UPDATE KARA — MAIN page.tsx LA HAAT LAVAYCHI GARAJ NAHI!
export const LIVE_FORM_UPDATES: LiveUpdateItem[] = [
  {
    id: 'upd-1',
    badge: { mr: 'सुरू आहे', hi: 'चालू है', en: 'LIVE NOW' },
    badgeColor: 'emerald',
    title: {
      mr: 'MHT-CET 2026 (PCM / PCB) अर्ज प्रक्रिया',
      hi: 'MHT-CET 2026 (PCM / PCB) आवेदन प्रक्रिया',
      en: 'MHT-CET 2026 (PCM / PCB) Registration'
    },
    lastDate: {
      mr: 'शेवटची तारीख: लवकरच अपडेट होईल',
      hi: 'अंतिम तिथि: जल्द अपडेट होगी',
      en: 'Last Date: Updating Soon'
    },
    desc: {
      mr: 'महाराष्ट्रातील इंजिनिअरिंग व फार्मसी प्रवेशासाठी अधिकृत ऑनलाइन फॉर्म सुरू आहेत. फोटो, सही व आधार लिंक असणे आवश्यक.',
      hi: 'महाराष्ट्र में इंजीनियरिंग और फार्मेसी प्रवेश के लिए आधिकारिक ऑनलाइन फॉर्म चालू हैं। फोटो, हस्ताक्षर और आधार लिंक होना आवश्यक।',
      en: 'Official online registration for Engineering & Pharmacy admissions in Maharashtra. Keep photo, sign, and ID proofs ready.'
    },
    category: 'Entrance Exam'
  },
  {
    id: 'upd-2',
    badge: { mr: 'महत्त्वाचे', hi: 'महत्वपूर्ण', en: 'IMPORTANT' },
    badgeColor: 'amber',
    title: {
      mr: 'MahaDBT शिष्यवृत्ती अर्ज व नूतनीकरण',
      hi: 'MahaDBT छात्रवृत्ति आवेदन और नवीनीकरण',
      en: 'MahaDBT Scholarship Fresh & Renewal'
    },
    lastDate: {
      mr: 'स्थिती: ऑनलाइन सुरू आहे',
      hi: 'स्थिति: ऑनलाइन चालू है',
      en: 'Status: Open Online'
    },
    desc: {
      mr: 'बँक खात्यास NPCI DBT सक्रिय असणे आणि उत्पन्नाचा दाखला अद्ययावत असणे बंधनकारक आहे.',
      hi: 'बैंक खाते में NPCI DBT सक्रिय होना और आय प्रमाण पत्र अपडेट होना अनिवार्य है।',
      en: 'Active NPCI DBT mapping with your bank account and valid income certificate are mandatory.'
    },
    category: 'Scholarship'
  },
  {
    id: 'upd-3',
    badge: { mr: 'नवीन अपडेट', hi: 'नया अपडेट', en: 'NEW UPDATE' },
    badgeColor: 'cyan',
    title: {
      mr: 'PM किसान सन्मान निधी e-KYC',
      hi: 'PM किसान सम्मान निधि e-KYC',
      en: 'PM Kisan Samman Nidhi e-KYC'
    },
    lastDate: {
      mr: 'स्थिती: केव्हाही करू शकता',
      hi: 'स्थिति: कभी भी कर सकते हैं',
      en: 'Status: Available Anytime'
    },
    desc: {
      mr: 'पुढील हप्ता मिळवण्यासाठी e-KYC आणि भूमी अभिलेख (Land Seeding) पूर्ण असणे गरजेचे आहे.',
      hi: 'अगली किस्त प्राप्त करने के लिए e-KYC और भूमि अभिलेख (Land Seeding) पूरा होना आवश्यक है।',
      en: 'Complete e-KYC and land seeding verification to receive the next installment directly in your bank.'
    },
    category: 'Farmer Scheme'
  }
];