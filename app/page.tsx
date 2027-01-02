'use client';
import { getPdfSlideUrls, validateDocSize } from '@/lib/docUploadHelper';
import { useState, useEffect, useCallback } from 'react';
import { AVAILABLE_DOCS, AIRAVAT_STUDENT_SERVICES, AIRAVAT_CITIZEN_SERVICES, AIRAVAT_ALL_20_SERVICES } from './servicesdata';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { LIVE_FORM_UPDATES } from '@/lib/liveUpdatesData';

const SUPABASE_URL = "https://rczigueskhwrysjuhjsl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjemlndWVza2h3cnlzanVoanNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNTY1NjksImV4cCI6MjExMDgzMjU2OX0.InH1gXQuuq3mlPS7QQ-2I_2vPKKAMs_wnvjFSggx9nk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Cloudinary मध्ये फोटो/PDF अपलोड करून लाईव्ह लिंक मिळवणारा फंक्शन
const uploadToSupabaseStorage = async (
  fileOrBase64: File | string,
  bucketName: string,
  folder: string = 'receipts'
) => {
  try {
    const formData = new FormData();

    if (fileOrBase64 instanceof File) {
      formData.append('file', fileOrBase64, fileOrBase64.name);
    } else {
      formData.append('file', fileOrBase64);
    }

    formData.append('upload_preset', 'airavat_docs');
    formData.append('folder', folder || 'airavat');

    const response = await fetch(
      'https://api.cloudinary.com/v1_1/tcesyon3/auto/upload',
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok || !data.secure_url) {
      throw new Error(
        data.error?.message || 'Cloudinary upload failed'
      );
    }

    return data.secure_url;
  } catch (err) {
    console.error('CLOUDINARY_UPLOAD_ERROR:', err);
    return null;
  }
};



// AIRAVAT 20 Official Services (Student + Citizen/Farmer)
const AIRAVAT_SERVICES = [
  // १. विद्यार्थी विशेष फॉर्म्स
  {
    id: 'jee-main',
    category: 'student',
    title: { mr: 'JEE Main (NTA)', hi: 'JEE Main (NTA)', en: 'JEE Main (NTA)' },
    desc: { mr: 'इंजिनिअरिंग प्रवेश परीक्षा अर्ज', hi: 'इंजीनियरिंग प्रवेश परीक्षा आवेदन', en: 'Engineering Entrance Exam' },
    govtFee: 1000,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा (Voter ID / Driving Licence / Passport)', '१०वी बोर्ड प्रमाणपत्र (जन्मतारखेसाठी)', '१२वी गुणपत्रिका / हॉल तिकीट', 'पासपोर्ट फोटो (पांढरी बॅकग्राउंड, ८०% चेहरा स्पष्ट)', 'स्वाक्षरी (पांढऱ्या कागदावर काळ्या शाईने)', 'कॅटेगरी दाखला (SC/ST/OBC/EWS केंद्र नमुना)'],
    instruction: 'फोटो पांढऱ्या बॅकग्राउंडवर व ८०% चेहरा स्पष्ट असावा. स्वाक्षरी काळ्या शाईने असावी.'
  },
  {
    id: 'mht-cet',
    category: 'student',
    title: { mr: 'MHT-CET (Engineering / Pharmacy)', hi: 'MHT-CET (इंजीनियरिंग / फार्मेसी)', en: 'MHT-CET Entrance Exam' },
    desc: { mr: 'महाराष्ट्र सीईटी प्रवेश परीक्षा अर्ज', hi: 'महाराष्ट्र सीईटी प्रवेश परीक्षा', en: 'Maharashtra CET Application' },
    govtFee: 1000,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी व १२वी गुणपत्रिका (किंवा १२वी हॉल तिकीट)', 'रंगीत पासपोर्ट फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र / EWS दाखला', 'डोमिसिल प्रमाणपत्र'],
    instruction: 'फोटो व स्वाक्षरी स्पष्ट स्कॅन असावी. योग्य ग्रुप (PCM/PCB) निवडावा.'
  },
  {
    id: 'iiser-iat',
    category: 'student',
    title: { mr: 'IISER Aptitude Test (IAT)', hi: 'IISER एप्टीट्यूड टेस्ट (IAT)', en: 'IISER Aptitude Test (IAT)' },
    desc: { mr: 'IISER सायन्स रिसर्च प्रवेश परीक्षा', hi: 'IISER रिसर्च प्रवेश परीक्षा', en: 'BS-MS Dual Degree Entrance' },
    govtFee: 1000,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी व १२वी गुणपत्रिका', 'पासपोर्ट फोटो व स्वाक्षरी', 'कॅटेगरी प्रमाणपत्र (लागू असल्यास)'],
    instruction: 'फोटो स्पष्ट आणि ३ महिन्यांपेक्षा जुना नसावा.'
  },
  {
    id: 'nest-exam',
    category: 'student',
    title: { mr: 'NEST (NISER / CEBS)', hi: 'NEST (NISER / CEBS)', en: 'NEST Entrance Exam' },
    desc: { mr: 'NISER अणुऊर्जा सायन्स प्रवेश परीक्षा', hi: 'NISER प्रवेश परीक्षा आवेदन', en: 'National Entrance Screening Test' },
    govtFee: 700,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी व १२वी शैक्षणिक तपशील', 'पासपोर्ट फोटो व स्वाक्षरी', 'जात / दिव्यांग प्रमाणपत्र'],
    instruction: 'मोबाईलने काढलेला फोटो क्रॉप करून ५०० KB च्या आत अपलोड करा.'
  },
  {
    id: 'neet-ug',
    category: 'student',
    title: { mr: 'NEET UG (Medical Entrance)', hi: 'NEET UG (मेडिकल प्रवेश परीक्षा)', en: 'NEET UG Medical' },
    desc: { mr: 'MBBS/BAMS/BDS वैद्यकीय प्रवेश परीक्षा', hi: 'मेडिकल प्रवेश परीक्षा आवेदन', en: 'National Medical Entrance Exam' },
    govtFee: 1600,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी व १२वी गुणपत्रिका', 'पासपोर्ट व पोस्टकार्ड साइज फोटो (पांढरी बॅकग्राउंड)', 'दोन्ही हातांच्या बोटांचे व अंगठ्यांचे ठसे', 'स्वाक्षरी', 'जात प्रमाणपत्र'],
    instruction: 'पोस्टकार्ड साईज फोटो व बोटांचे ठसे पांढऱ्या कागदावर स्पष्ट असणे बंधनकारक आहे.'
  },
  {
    id: 'mahadbt-scholarship',
    category: 'student',
    title: { mr: 'MahaDBT शिष्यवृत्ती (Scholarship)', hi: 'महाडीबीटी छात्रवृत्ति', en: 'MahaDBT Scholarship Portal' },
    desc: { mr: 'महाविद्यालयीन फी सवलत व स्कॉलरशिप', hi: 'कॉलेज छात्रवृत्ति आवेदन', en: 'State Govt Scholarship Renewal/Fresh' },
    govtFee: 0,


    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा (मोबाईल लिंक)', 'बँक पासबुक (NPCI / DBT ॲक्टिव्ह)', '१०वी, १२वी व मागील वर्षांच्या सर्व गुणपत्रिका', 'चालू वर्षाची कॉलेज फी पावती व बोनाफाइड', 'तहसीलदार चालू उत्पन्न दाखला', 'जात प्रमाणपत्र व जात पडताळणी (Validity)', 'रेशन कार्ड व डोमिसिल प्रमाणपत्र'],
    instruction: 'ओळख पुराव्याला चालू मोबाईल नंबर आणि बँक खात्याला NPCI मॅपिंग असणे अनिवार्य आहे.'
  },
  {
    id: 'cap-option-form',
    category: 'student',
    title: { mr: 'CAP Admission Option Form', hi: 'कॅप एडमिशन ऑप्शन फॉर्म', en: 'CAP Admission Option Form' },
    desc: { mr: 'CET कॉलेज व ब्रांच पसंतीक्रम नोंदणी', hi: 'कॉलेज पसंती सूची आवेदन', en: 'Engineering / Pharmacy Option Form' },
    govtFee: 0,
    ourFee: 150,
    duration: '2 ते 5 दिवस',
    docs: ['MHT-CET स्कोर कार्ड', 'CET पोर्टलचा Application ID व Password', 'कॉलेज व ब्रांच पसंतीक्रम यादी'],
    instruction: 'आपला ॲप्लिकेशन आयडी व पासवर्ड सुरक्षित ठेवा. पसंतीक्रम आधीच कागदावर ठरवून ठेवावा.'
  },
  {
    id: 'nsp-scholarship',
    category: 'student',
    title: { mr: 'National Scholarship Portal (NSP)', hi: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP)', en: 'National Scholarship Portal' },
    desc: { mr: 'केंद्र सरकार शिष्यवृत्ती अर्ज', hi: 'केंद्र सरकार छात्रवृत्ति', en: 'Central Govt Minority & Merit Scholarship' },
    govtFee: 0,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', 'कॉलेज बोनाफाइड प्रमाणपत्र', 'मागील वर्षाची गुणपत्रिका', 'बँक पासबुक', 'तहसीलदार उत्पन्न दाखला', 'कॅटेगरी दाखला'],
    instruction: 'विद्यार्थ्याचे बँक खाते स्वतःच्या नावे व लिंक असावे.'
  },
  {
    id: 'ssc-rrb-bharti',
    category: 'student',
    title: { mr: 'SSC / Railway (RRB) भरती', hi: 'SSC / रेलवे भर्ती आवेदन', en: 'SSC / RRB Railway Recruitment' },
    desc: { mr: 'केंद्र सरकारी नोकरी भरती अर्ज', hi: 'सरकारी नौकरी भर्ती', en: 'Staff Selection / Railway Jobs' },
    govtFee: 100,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी / १२वी / पदवी मार्कशीट', 'रंगीत फोटो व स्वाक्षरी', 'जात प्रमाणपत्र'],
    instruction: 'लाईव्ह फोटो असल्यास कॅमेऱ्यासमोर प्रकाश योग्य असावा.'
  },
  {
    id: 'police-army-bharti',
    category: 'student',
    title: { mr: 'Maharashtra Police / Army भरती', hi: 'महाराष्ट्र पुलिस / आर्मी भर्ती', en: 'Police / Army Recruitment' },
    desc: { mr: 'पोलीस व सैन्यदल भरती नोंदणी', hi: 'पुलिस व सेना भर्ती आवेदन', en: 'Police Constable & Army Agniveer' },
    govtFee: 350,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१०वी व १२वी मार्कशीट', 'शाळा सोडल्याचा दाखला (LC)', 'डोमिसिल प्रमाणपत्र', 'जात प्रमाणपत्र व नॉन-क्रिमिलेअर', 'फोटो व सही'],
    instruction: 'नॉन-क्रिमिलेअर चालू आर्थिक वर्षाचे असावे.'
  },

  // २. शेतकरी आणि सर्वसामान्य नागरिक विशेष फॉर्म्स
  {
    id: 'pm-kisan',
    category: 'citizen',
    title: { mr: 'PM किसान / नमो शेतकरी योजना', hi: 'पीएम किसान / नमो शेतकरी योजना', en: 'PM-Kisan & Namo Shetkari' },
    desc: { mr: 'शेतकरी सन्मान निधी नोंदणी व e-KYC', hi: 'किसान सम्मान निधि व e-KYC', en: 'Farmer Support Scheme Registration' },
    govtFee: 0,
    ourFee: 30,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', 'लिंक मोबाईल नंबर (OTP साठी)', 'चालू डिजिटल ७/१२ व ८-अ उतारा', 'बँक पासबुक (DBT Active)'],
    instruction: 'मोबाईल नंबर लिंक असावा व ७/१२ डिजिटल स्वाक्षरीचा असावा.'
  },
  {
    id: 'pmfby-pik-vima',
    category: 'citizen',
    title: { mr: 'प्रधानमंत्री पिक विमा योजना (PMFBY)', hi: 'प्रधानमंत्री फसल बीमा योजना', en: 'Pradhan Mantri Fasal Bima' },
    desc: { mr: '१ रुपया शेतकरी पिक विमा अर्ज', hi: 'फसल बीमा ₹1 योजना', en: 'Crop Insurance Form' },
    govtFee: 1,
    ourFee: 30,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', 'डिजिटल ७/१२ आणि ८-अ उतारा', 'बँक पासबुक', 'पिक पेरा स्वयंघोषणा पत्र'],
    instruction: 'पिक पेरा नोंद योग्य असणे आवश्यक आहे.'
  },
  {
    id: 'mahadbt-farmer',
    category: 'citizen',
    title: { mr: 'महाडीबीटी शेतकरी योजना (ट्रॅक्टर/ठिबक)', hi: 'महाडीबीटी कृषि यंत्र योजना', en: 'MahaDBT Farmer Equipment' },
    desc: { mr: 'कृषी औजारे व सिंचन अनुदान सोडत', hi: 'कृषि उपकरण व सिंचाई अनुदान', en: 'Tractor, Drip & Sprinkler Subsidy' },
    govtFee: 24,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '७/१२ व ८-अ उतारा', 'बँक पासबुक', 'जात प्रमाणपत्र (SC/ST असल्यास)', 'अधिकृत जीएसटी कोटेशन'],
    instruction: 'कोटेशन अधिकृत कृषी सेवा केंद्राचे असावे.'
  },
  {
    id: 'new-pan-card',
    category: 'citizen',
    title: { mr: 'नवीन पॅन कार्ड (New PAN Card)', hi: 'नया पैन कार्ड (New PAN)', en: 'New PAN Card Application' },
    desc: { mr: 'फिजिकल कार्ड + डिजिटल e-PAN सेवा', hi: 'पैन कार्ड ऑनलाइन सेवा', en: 'UTI/NSDL Physical & e-PAN' },
    govtFee: 107,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा (मोबाईल लिंक असणे उत्तम)', '२ पासपोर्ट आकाराचे फोटो', 'स्वाक्षरी'],
    instruction: 'ओळख पुराव्यावरील नाव आणि जन्म तारीख अचूक असल्याची खात्री करा.'
  },
  {
    id: 'income-certificate',
    category: 'citizen',
    title: { mr: 'तहसीलदार उत्पन्न दाखला (Income Cert)', hi: 'आय प्रमाण पत्र (Income)', en: 'Income Certificate (Tehsildar)' },
    desc: { mr: '१ ते ३ वर्षांचा महसूल उत्पन्न दाखला', hi: 'तहसीलदार आय प्रमाण पत्र', en: '1 to 3 Years Tehsil Income' },
    govtFee: 34,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['रेशन कार्ड', 'अर्जदाराचा ओळख पुरावा', 'तलाठी उत्पन्न अहवाल / फॉर्म १६ / पगार स्लिप', 'स्वयंघोषणा पत्र व फोटो'],
    instruction: 'तलाठी अहवाल किंवा ग्रामसेवकाचा दाखला स्पष्ट स्कॅन असावा.'
  },
  {
    id: 'domicile-certificate',
    category: 'citizen',
    title: { mr: 'वय, अधिवास व राष्ट्रीयत्व दाखला (Domicile)', hi: 'अधिवास प्रमाण पत्र (Domicile)', en: 'Domicile & Nationality Cert' },
    desc: { mr: 'महाराष्ट्र शासन अधिकृत अधिवास दाखला', hi: 'निवास प्रमाण पत्र', en: 'Age, Domicile & Nationality' },
    govtFee: 34,
    ourFee: 50,
    duration: '2 ते 5 दिवस',
    docs: ['शाळा सोडल्याचा दाखला (LC)', 'जन्म दाखला किंवा कॉलेज बोनाफाइड', 'ओळख पुरावा व रेशन कार्ड', 'वडिलांचा शाळा सोडल्याचा दाखला / डोमिसिल'],
    instruction: 'शाळा सोडल्याचा दाखला (LC) स्पष्ट व मूळ प्रतीचा असावा.'
  },
  {
    id: 'caste-certificate',
    category: 'citizen',
    title: { mr: 'जात प्रमाणपत्र (Caste Certificate)', hi: 'जाति प्रमाण पत्र (Caste)', en: 'Caste Certificate' },
    desc: { mr: 'सक्षम प्राधिकारी जातीचा दाखला', hi: 'जाति प्रमाण पत्र आवेदन', en: 'Competent Authority Certificate' },
    govtFee: 34,
    ourFee: 100,
    duration: '2 ते 5 दिवस',
    docs: ['स्वतःचा शाळा सोडल्याचा दाखला (LC)', 'वडिलांचा किंवा आजोबांचा शाळा सोडल्याचा दाखला', '१९६७ पूर्वीचा जातीचा पुरावा (कॅटेगरीनुसार)', '७/१२ उतारा व ओळख पुरावा'],
    instruction: 'जुना वंशावळीचा आणि जातीचा पुरावा व्यवस्थित स्कॅन करून जोडावा.'
  },
  {
    id: 'voter-id-form6',
    category: 'citizen',
    title: { mr: 'नवीन मतदार ओळखपत्र (Voter ID)', hi: 'नया मतदाता पहचान पत्र (Voter)', en: 'New Voter ID (Form 6)' },
    desc: { mr: 'नवीन नाव नोंदणी व स्मार्ट कार्ड', hi: 'नया वोटर आईडी कार्ड', en: 'Election Card Online Registration' },
    govtFee: 0,
    ourFee: 30,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा', '१ पासपोर्ट आकाराचा फोटो', 'पत्त्याचा पुरावा (लाईट बिल / रेशन कार्ड)', 'वयाचा पुरावा (१०वी बोर्ड सर्टिफिकेट किंवा LC)'],
    instruction: 'वय १८ वर्षे पूर्ण असणे आवश्यक आहे.'
  },
  {
    id: 'e-shram-card',
    category: 'citizen',
    title: { mr: 'ई-श्रम कार्ड (e-Shram Card)', hi: 'ई-श्रम कार्ड योजना', en: 'e-Shram Card Registration' },
    desc: { mr: 'असंघटित कामगार राष्ट्रीय कार्ड', hi: 'श्रमिक कार्ड ऑनलाइन', en: 'National Unorganized Workers Card' },
    govtFee: 0,
    ourFee: 10,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा (मोबाईल नंबर लिंक)', 'बँक खाते क्रमांक व IFSC कोड'],
    instruction: 'मोबाईलवर येणारा OTP तात्काळ आवश्यक असतो.'
  },
  {
    id: 'ayushman-abha-card',
    category: 'citizen',
    title: { mr: 'आयुष्मान भारत / आभा कार्ड', hi: 'आयुष्मान भारत / आभा कार्ड', en: 'Ayushman Bharat (ABHA Card)' },
    desc: { mr: '५ लाख रुपयांपर्यंत मोफत उपचार कार्ड', hi: 'स्वास्थ्य सुरक्षा कार्ड', en: 'Golden Health Card' },
    govtFee: 0,
    ourFee: 10,
    duration: '2 ते 5 दिवस',
    docs: ['ओळख पुरावा (मोबाईल OTP)', 'रेशन कार्ड (यादीत नाव असणे आवश्यक)'],
    instruction: 'रेशन कार्ड यादीत नाव असणे गरजेचे आहे.'
  }
];






// --- Full Dynamic Language-Aware Profile Component ---
function AiravatProfileView({ userEmail, lang = 'mr' }: { userEmail: string; lang?: string }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [gender, setGender] = useState('male');
  const [category, setCategory] = useState('open');
  const [city, setCity] = useState('');
  const [college, setCollege] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const t: Record<string, any> = {
    mr: {
      verified: 'अधिकृत पोर्टल सदस्य',
      sec1: '१. वैयक्तिक माहिती',
      nameLabel: 'पूर्ण नाव:',
      namePh: 'उदा. प्रथम नाव मधले नाव आडनाव',
      mobLabel: 'मोबाईल नंबर:',
      mobPh: '१०-अंकी मोबाईल नंबर',
      genLabel: 'लिंग:',
      male: 'पुरुष (Male)',
      female: 'स्त्री (Female)',
      other: 'इतर (Other)',
      sec2: '२. प्रवर्ग व पत्ता',
      catLabel: 'प्रवर्ग (Category):',
      cityLabel: 'गाव / तालुका / जिल्हा:',
      cityPh: 'उदा. छत्रपती संभाजीनगर, महाराष्ट्र',
      sec3: '३. विद्यार्थी व पालक माहिती',
      colLabel: 'शाळा / कॉलेजचे नाव:',
      colPh: 'उदा. MIT College / University',
      fatLabel: 'वडिलांचे पूर्ण नाव:',
      fatPh: 'वडिलांचे नाव',
      incLabel: 'वार्षिक उत्पन्न:',
      incPh: 'उदा. ₹५०,००० - ₹१,००,०००',
      saveBtn: 'सर्व माहिती सेव्ह करा',
      savedMsg: 'माहिती यशस्वीरीत्या सेव्ह झाली! ✓'
    },
    en: {
      verified: 'Verified Portal Member',
      sec1: '1. Personal Details',
      nameLabel: 'Full Name:',
      namePh: 'e.g. First Name Middle Name Last Name',
      mobLabel: 'Mobile Number:',
      mobPh: '10-digit mobile number',
      genLabel: 'Gender:',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      sec2: '2. Category & Address',
      catLabel: 'Category:',
      cityLabel: 'City / Taluka / District:',
      cityPh: 'e.g. Chhatrapati Sambhajinagar, MH',
      sec3: '3. Student & Family Info',
      colLabel: 'School / College Name:',
      colPh: 'e.g. MIT College / University',
      fatLabel: "Father's Full Name:",
      fatPh: "Father's Name",
      incLabel: 'Annual Income:',
      incPh: 'e.g. ₹50,000 - ₹1,00,000',
      saveBtn: 'Save All Information',
      savedMsg: 'Profile saved successfully! ✓'
    },
    hi: {
      verified: 'सत्यापित पोर्टल सदस्य',
      sec1: '1. व्यक्तिगत जानकारी',
      nameLabel: 'पूरा नाम:',
      namePh: 'उदा. प्रथम नाम मध्य नाम उपनाम',
      mobLabel: 'मोबाइल नंबर:',
      mobPh: '10-अंकीय मोबाइल नंबर',
      genLabel: 'लिंग:',
      male: 'पुरुष (Male)',
      female: 'महिला (Female)',
      other: 'अन्य (Other)',
      sec2: '2. वर्ग एवं पता',
      catLabel: 'वर्ग (Category):',
      cityLabel: 'शहर / तहसील / जिला:',
      cityPh: 'उदा. छत्रपति संभाजीनगर, महाराष्ट्र',
      sec3: '3. छात्र एवं अभिभावक विवरण',
      colLabel: 'स्कूल / कॉलेज का नाम:',
      colPh: 'उदा. MIT College / University',
      fatLabel: 'पिताजी का पूरा नाम:',
      fatPh: 'पिताजी का नाम',
      incLabel: 'वार्षिक आय:',
      incPh: 'उदा. ₹50,000 - ₹1,00,000',
      saveBtn: 'सभी जानकारी सुरक्षित करें',
      savedMsg: 'जानकारी सफलतापूर्वक सुरक्षित हुई! ✓'
    }
  };

  const curr = t[lang] || t.en;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const email = userEmail || localStorage.getItem('airavat_user_email') || '';
      const saved = localStorage.getItem('airavat_profile_' + email);
      if (saved) {
        const d = JSON.parse(saved);
        if (d.name) setName(d.name);
        if (d.mobile) setMobile(d.mobile);
        if (d.gender) setGender(d.gender);
        if (d.category) setCategory(d.category);
        if (d.city) setCity(d.city);
        if (d.college) setCollege(d.college);
        if (d.fatherName) setFatherName(d.fatherName);
        if (d.annualIncome) setAnnualIncome(d.annualIncome);
      }
    } catch (e) {}
  }, [userEmail]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      const email = (userEmail || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase();
      const payload = { name, mobile, gender, category, city, college, fatherName, annualIncome };
      localStorage.setItem('airavat_profile_' + email, JSON.stringify(payload));

      if (email) {
        const { data: { user: authUser }, error: authError } =
          await supabase.auth.getUser();

        if (authError) {
          console.error('Supabase Auth user error:', authError);
        }

        if (authUser?.id) {
          const { error: profileError } = await (supabase as any)
            .from('profiles')
            .upsert(
              {
                id: authUser.id,
                email,
                full_name: name || email.split('@')[0],
                mobile: mobile || '-',
                gender,
                category,
                district: city,
                father_name: fatherName,
                annual_income: annualIncome
              },
              { onConflict: 'email' }
            );

          if (profileError) {
            console.error('Profile save error:', profileError);
          }
        } else {
          console.error('Supabase Auth user ID unavailable.');
        }
      }

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {}
  };

  return (
    <div className="space-y-4 pb-28 pt-2 max-w-md mx-auto px-2">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div className="overflow-hidden">
            <h3 className="text-base font-bold text-white tracking-wide truncate">{name || 'Airavat Member'}</h3>
            <p className="text-xs text-slate-400 font-mono truncate">{userEmail || 'Active User'}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {curr.verified}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 pt-4">
          <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider mb-1">
            {curr.sec1}
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.nameLabel}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={curr.namePh}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.mobLabel}</label>
              <input
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder={curr.mobPh}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.genLabel}</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="male">{curr.male}</option>
                <option value="female">{curr.female}</option>
                <option value="other">{curr.other}</option>
              </select>
            </div>
          </div>

          <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider pt-2 mb-1">
            {curr.sec2}
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.catLabel}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="open">Open / General</option>
              <option value="obc">OBC</option>
              <option value="ews">EWS</option>
              <option value="sc">SC</option>
              <option value="st">ST</option>
              <option value="vjnt">VJNT</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.cityLabel}</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={curr.cityPh}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider pt-2 mb-1">
            {curr.sec3}
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.colLabel}</label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder={curr.colPh}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.fatLabel}</label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder={curr.fatPh}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">{curr.incLabel}</label>
              <input
                type="text"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                placeholder={curr.incPh}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {isSaved && (
            <p className="text-xs text-emerald-400 text-center font-bold py-1">
              {curr.savedMsg}
            </p>
          )}

          <button
            type="submit"
            className="w-full mt-2 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-600/30 hover:from-cyan-500 hover:to-blue-500 cursor-pointer"
          >
            {curr.saveBtn}
          </button>
        </form>
      </div>
    </div>
  );
}


export default function CustomerDashboard() {
  
  // --- PWA Auto-Popup & Install Logic ---
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showAutoPopup, setShowAutoPopup] = useState(false);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
      setTimeout(() => {
        setShowAutoPopup(true);
      }, 800);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleDirectInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowAutoPopup(false);
      setShowInstallBtn(false);
    }
    setDeferredPrompt(null);
  };

  const handleInstallClick = handleDirectInstall;
  // --------------------------------------
  const [customerDocPreview, setCustomerDocPreview] = useState<{ name: string; url: string } | null>(null);

  const handlePreviewSelectedDoc = (docItem: any) => {
    let docName = 'Document';
    let docUrl = '';

    if (typeof docItem === 'string') {
      docName = docItem;
      try {
        const vault = JSON.parse(localStorage.getItem('airavat_vault_docs') || '[]');
        const found = vault.find((v: any) => v.name === docItem || v.fileName === docItem || v.id === docItem);
        if (found && (found.data_url || found.url)) {
          docUrl = found.data_url || found.url;
        }
      } catch (e) {}
    } else if (typeof docItem === 'object' && docItem !== null) {
      docName = docItem.name || 'Document';
      docUrl = docItem.url || docItem.data_url || '';
    }

    setCustomerDocPreview({ name: docName, url: docUrl });
  };

  const [syncedStatus, setSyncedStatus] = useState<string>('Submitted');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [customUserName, setCustomUserName] = useState<string>('Airavat Seva User');
  
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [tempNameInput, setTempNameInput] = useState<string>('Airavat Seva User');

  useEffect(() => {
    const loggedEmail = (localStorage.getItem('airavat_user_email') || '').trim().toLowerCase();

    if (loggedEmail && loggedEmail !== 'admin' && loggedEmail !== 'guest@airavat.in') {
      const registerProfile = async () => {
        try {
          const { data: { user: authUser }, error: authError } =
            await supabase.auth.getUser();

          if (authError) {
            console.error('Profile Auth Error:', authError);
            return;
          }

          if (!authUser?.id) {
            console.error('Profile Auto-Register: Auth User ID unavailable.');
            return;
          }

          const { error } = await (supabase as any)
            .from('profiles')
            .upsert(
              {
                id: authUser.id,
                email: loggedEmail
              },
              { onConflict: 'email' }
            );

          if (error) {
            console.error('Profile auto-register error:', error);
          }
        } catch (err) {
          console.error('Profile auto-register failed:', err);
        }
      };

      registerProfile();
    }

    /* SYNC_ADMIN_REPLIES_INTERVAL */
    const chatSyncTimer = setInterval(() => {
      try {
        const currentUser: any = JSON.parse(localStorage.getItem('AIRAVAT_CURRENT_USER') || '{}');
        const userEmail = (sessionUser?.email || currentUser?.email || '').trim().toLowerCase();
        const allChats = (JSON.parse(localStorage.getItem('AIRAVAT_SUPPORT_CHATS') || '{}') as Record<string, any>);
        if (allChats[userEmail] && Array.isArray(allChats[userEmail].messages)) {
          setChatMessages(allChats[userEmail].messages);
        }
      } catch(e) {}
    }, 1500);

    const checkLiveStatus = () => {
      try {
        const apps = JSON.parse(localStorage.getItem('AIRAVAT_ALL_APPLICATIONS') || '[]');
        if (apps && apps.length > 0) {
          
          
setSelectedOrder((prev: any) => {
  // User ne manually select kelela order asel tar toch preserve kara
  const current = prev
    ? apps.find((a: any) =>
        String(a.id) === String(prev.id) ||
        (prev.req_code && (
          String(a.req_code || '') === String(prev.req_code) ||
          String(a.requestCode || '') === String(prev.req_code)
        )) ||
        (prev.requestCode && (
          String(a.req_code || '') === String(prev.requestCode) ||
          String(a.requestCode || '') === String(prev.requestCode)
        ))
      )
    : apps[0];

  // Selected order localStorage madhye nasel tar pahilya order var jau naka
  if (!current) return prev;

  setSyncedStatus(current.status || 'Submitted');
  setRejectReason(current.rejectionReason || '');

  return {
    ...prev,
    ...current
  };
});


        }
        const curUser = localStorage.getItem('AIRAVAT_CURRENT_USER');
        if (curUser) {
          const u = JSON.parse(curUser);
          if (u.name) setCustomUserName(u.name);
        }
      } catch (e) {}
    };
    checkLiveStatus();
    const timer = setInterval(checkLiveStatus, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSaveProfileName = () => {
    if (!tempNameInput.trim()) return;
    setCustomUserName(tempNameInput);
    setIsEditingName(false);
    try {
      const u = JSON.parse(localStorage.getItem('AIRAVAT_CURRENT_USER') || '{}');
      u.name = tempNameInput;
      localStorage.setItem('AIRAVAT_CURRENT_USER', JSON.stringify(u));

      const regList = JSON.parse(localStorage.getItem('AIRAVAT_REGISTERED_USERS') || '[]');
      const updated = regList.map((r: any) => ({ ...r, name: tempNameInput }));
      localStorage.setItem('AIRAVAT_REGISTERED_USERS', JSON.stringify(updated));
    } catch (e) {}
  };

  const registerUserActivity = (userObj: { name: string; contact: string; isOnline: boolean }) => {
    try {
      const usersList: any[] = JSON.parse(localStorage.getItem('AIRAVAT_REGISTERED_USERS') || '[]');
      const targetIndex = usersList.findIndex((u: any) => u.contact === userObj.contact || u.name === userObj.name);
      const updatedRecord = {
        name: userObj.name,
        contact: userObj.contact,
        isOnline: userObj.isOnline,
        lastSeen: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        registeredAt: targetIndex !== -1 ? usersList[targetIndex].registeredAt : new Date().toLocaleDateString()
      };
      if (targetIndex !== -1) {
        usersList[targetIndex] = { ...usersList[targetIndex], ...updatedRecord };
      } else {
        usersList.push(updatedRecord);
      }
      localStorage.setItem('AIRAVAT_REGISTERED_USERS', JSON.stringify(usersList));
    } catch (e) {}
  };

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
        return;
      }
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        // Smart resize to ~1200px max dimension for clear 300KB-400KB output
        const maxDimension = 1200;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        // Compress quality 0.7 gives crystal clear document at ~300KB
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      };
      img.onerror = () => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      };
    });
  };

  
const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const fileList = e.target.files;
  if (!fileList || fileList.length === 0) return;

  const files = Array.from(fileList);

  const MAX_PDF_BYTES = 20 * 1024 * 1024;
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const isPdf =
      f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
    const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
    const maxLabel = isPdf ? '20MB' : '10MB';

    if (f.size > maxBytes) {
      alert(`"${f.name}" ${maxLabel} पेक्षा मोठी आहे. कृपया लहान file निवडा.`);
      e.target.value = '';
      return;
    }
  }

  const selectedNow = Array.isArray(selectedDocs) ? [...selectedDocs] : [];
  const attachedNow = Array.isArray(attachedFilesList) ? [...attachedFilesList] : [];

  try {
    for (let i = 0; i < files.length; i++) {
      const f = files[i];

      const duplicate = selectedNow.some(
        (item: any) =>
          (typeof item === 'string' ? item : item?.name) === f.name
      );

      if (duplicate) continue;

      if (selectedNow.length >= 20) {
        alert('कमाल २० कागदपत्रे अनुमत आहेत (Vault + Gallery मिळून)!');
        break;
      }

      let uploadSource: File | string = f;

      if (f.type.startsWith('image/')) {
        uploadSource = await compressImageFile(f);
      }

      const cloudUrl = await uploadToSupabaseStorage(
        uploadSource,
        'documents',
        'airavat_docs'
      );

      if (!cloudUrl || !String(cloudUrl).startsWith('http')) {
        alert(`"${f.name}" upload झाले नाही. कृपया पुन्हा प्रयत्न करा.`);
        continue;
      }

      const savedDoc = {
        name: f.name,
        url: String(cloudUrl),
        data_url: String(cloudUrl),
        type: f.type,
        size: f.size,
        source: 'gallery'
      };

      selectedNow.push(savedDoc);

      if (!attachedNow.some((item: any) => item.name === f.name)) {
        attachedNow.push({
          name: f.name,
          url: String(cloudUrl),
          source: 'gallery'
        });
      }

      // प्रत्येक यशस्वी upload नंतर लगेच URL सुरक्षित ठेवा.
      try {
        const serviceKey = String(selectedServicePreview?.id || 'default');
        localStorage.setItem(
          `airavat_selected_docs_${serviceKey}`,
          JSON.stringify(selectedNow)
        );
      } catch (storageError) {
        console.error('DOCUMENT_LOCAL_SAVE_ERROR:', storageError);
      }
    }

    setSelectedDocs(selectedNow);
    setAttachedFilesList(attachedNow);

  } catch (err: any) {
    console.error('GALLERY_UPLOAD_ERROR:', err);
    alert('Document upload करताना समस्या आली: ' + (err?.message || 'Unknown error'));
  } finally {
    if (e.target) {
      e.target.value = '';
    }
  }
};
const getAdditionalDocs = (order: any) => {
  const direct = order?.additional_docs ?? order?.additionalDocs;
  const details = order?.details?.additional_docs ?? order?.details?.additionalDocs;
  const docs = Array.isArray(direct) ? direct : Array.isArray(details) ? details : [];
  return docs.filter((d: any) => d && (d.url || d.data_url));
};


const saveAdditionalDocs = async (nextDocs: any[]) => {
  if (!selectedOrder?.id) {
    alert(
      lang === 'en'
        ? 'Application ID not found.'
        : lang === 'hi'
        ? 'आवेदन ID नहीं मिली।'
        : 'अर्जाची ID सापडली नाही.'
    );
    return false;
  }

  const currentDetails =
    selectedOrder.details && typeof selectedOrder.details === 'object'
      ? selectedOrder.details
      : {};

  // Use the real Supabase database ID, not the displayed ARV request ID.
  const dbApplicationId = selectedOrder.dbId || selectedOrder.id;

  try {
    let updateQuery = (supabase as any)
      .from('applications')
      .update({
        additional_docs: nextDocs,
        details: {
          ...currentDetails,
          additional_docs: nextDocs,
          additionalDocs: nextDocs,
        },
      });

    if (selectedOrder.dbId) {
      updateQuery = updateQuery.eq('id', dbApplicationId);
    } else {
      const requestCode =
        selectedOrder.req_code ||
        selectedOrder.requestCode ||
        selectedOrder.id;

      updateQuery = updateQuery.eq('req_code', requestCode);
    }

    const { data, error } = await updateQuery.select('id');

    if (error) {
      console.error('ADDITIONAL_DOC_SAVE_ERROR:', error);
      alert(
        lang === 'en'
          ? 'Documents could not be saved. Please try again.'
          : lang === 'hi'
          ? 'दस्तावेज़ सेव नहीं हुए। कृपया फिर से प्रयास करें।'
          : 'कागदपत्र सेव्ह झाले नाहीत. कृपया पुन्हा प्रयत्न करा.'
      );
      return false;
    }

    if (!Array.isArray(data) || data.length === 0) {
      console.error('ADDITIONAL_DOC_SAVE_NO_ROW:', {
        dbApplicationId,
        selectedOrder,
      });

      alert(
        lang === 'en'
          ? 'Application record was not found. Documents were not saved.'
          : lang === 'hi'
          ? 'आवेदन रिकॉर्ड नहीं मिला। दस्तावेज़ सेव नहीं हुए।'
          : 'अर्जाची नोंद सापडली नाही. कागदपत्रे सेव्ह झाली नाहीत.'
      );
      return false;
    }

    const updatedOrder = {
      ...selectedOrder,
      additional_docs: nextDocs,
      additionalDocs: nextDocs,
      details: {
        ...currentDetails,
        additional_docs: nextDocs,
        additionalDocs: nextDocs,
      },
    };

    setAdditionalDocs(nextDocs);
    setSelectedOrder(updatedOrder);

    setOrders((prev: any[]) =>
      prev.map((o: any) =>
        String(o.dbId || o.id) === String(dbApplicationId)
          ? updatedOrder
          : o
      )
    );

    return true;
  } catch (err: any) {
    console.error('ADDITIONAL_DOC_SAVE_EXCEPTION:', err);

    alert(
      lang === 'en'
        ? 'Documents could not be saved. Please try again.'
        : lang === 'hi'
        ? 'दस्तावेज़ सेव नहीं हुए। कृपया फिर से प्रयास करें।'
        : 'कागदपत्र सेव्ह झाले नाहीत. कृपया पुन्हा प्रयत्न करा.'
    );

    return false;
  }
};


const handleAdditionalGalleryUpload = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const files = Array.from(e.target.files || []);

  const messages = {
    mr: {
      limit: 'कमाल 10 Additional Documents अनुमत आहेत.',
      failed: 'Upload अयशस्वी झाले.',
      success: 'Additional Documents यशस्वीपणे सेव्ह झाले.',
      error: 'Upload करताना समस्या आली: ',
      unknown: 'अज्ञात समस्या',
    },
    hi: {
      limit: 'अधिकतम 10 Additional Documents की अनुमति है।',
      failed: 'Upload असफल हुआ।',
      success: 'Additional Documents सफलतापूर्वक सेव हो गए।',
      error: 'Upload करते समय समस्या आई: ',
      unknown: 'अज्ञात समस्या',
    },
    en: {
      limit: 'Maximum 10 Additional Documents are allowed.',
      failed: 'Upload failed.',
      success: 'Additional Documents saved successfully.',
      error: 'Problem while uploading: ',
      unknown: 'Unknown error',
    },
  }[lang] || {
    limit: 'Maximum 10 Additional Documents are allowed.',
    failed: 'Upload failed.',
    success: 'Additional Documents saved successfully.',
    error: 'Problem while uploading: ',
    unknown: 'Unknown error',
  };

  if (!files.length) return;

  const existing = getAdditionalDocs(selectedOrder);

  if (existing.length + files.length > 10) {
    alert(messages.limit);
    e.target.value = '';
    return;
  }

  setAdditionalUploading(true);

  try {
    const uploaded: any[] = [];

    for (const file of files) {
      const source = await compressImageFile(file);

      const url = await uploadToSupabaseStorage(
        source,
        'documents',
        'airavat_docs'
      );

      if (!url || !String(url).startsWith('http')) {
        throw new Error(`${file.name} ${messages.failed}`);
      }

      uploaded.push({
        name: file.name,
        url: String(url),
        data_url: String(url),
        type: file.type,
        size: file.size,
        source: 'additional_gallery',
        uploaded_at: new Date().toISOString(),
      });
    }

    const success = await saveAdditionalDocs([...existing, ...uploaded]);

    if (success) {
      alert(messages.success);
      setShowAdditionalSource(false);
    }
  } catch (err: any) {
    console.error('ADDITIONAL_UPLOAD_ERROR:', err);
    alert(messages.error + (err?.message || messages.unknown));
  } finally {
    setAdditionalUploading(false);
    e.target.value = '';
  }
};

const handleAdditionalVaultUpload = async (doc: any) => {
  const messages = {
    mr: {
      limit: 'कमाल 10 Additional Documents अनुमत आहेत.',
      missing: 'Vault document ची file link उपलब्ध नाही.',
      confirm: 'हे Vault document Additional Documents मध्ये जोडायचे का?',
    },
    hi: {
      limit: 'अधिकतम 10 Additional Documents की अनुमति है।',
      missing: 'Vault document की file link उपलब्ध नहीं है।',
      confirm: 'क्या यह Vault document Additional Documents में जोड़ना है?',
    },
    en: {
      limit: 'Maximum 10 Additional Documents are allowed.',
      missing: 'Vault document file link is not available.',
      confirm: 'Do you want to add this Vault document to Additional Documents?',
    },
  }[lang] || {
    limit: 'Maximum 10 Additional Documents are allowed.',
    missing: 'Vault document file link is not available.',
    confirm: 'Do you want to add this Vault document to Additional Documents?',
  };

  const existing = getAdditionalDocs(selectedOrder);

  if (existing.length >= 10) {
    alert(messages.limit);
    return;
  }

  const url = doc?.url || doc?.data_url;

  if (!url) {
    alert(messages.missing);
    return;
  }

  if (!window.confirm(messages.confirm)) {
    return;
  }

  setAdditionalUploading(true);

  try {
    const newDoc = {
      name: doc.name || doc.fileName || 'Vault Document',
      url,
      data_url: url,
      type: doc.type || '',
      source: 'additional_vault',
      uploaded_at: new Date().toISOString(),
    };

    const success = await saveAdditionalDocs([...existing, newDoc]);

    if (success) {
      setShowAdditionalVault(false);
      setShowAdditionalSource(false);
    }
  } finally {
    setAdditionalUploading(false);
  }
};

const handleDeleteAdditionalDoc = async (doc: any) => {
  const messages = {
    mr: 'हे Additional Document काढून टाकायचे का?',
    hi: 'क्या यह Additional Document हटाना है?',
    en: 'Do you want to delete this Additional Document?',
  }[lang] || 'Do you want to delete this Additional Document?';

  if (!window.confirm(messages)) return;

  const existing = getAdditionalDocs(selectedOrder);

  const nextDocs = existing.filter(
    (d: any) => d !== doc && d.url !== doc.url
  );

  const success = await saveAdditionalDocs(nextDocs);

  if (success) {
    setAdditionalPreview(null);
  }
};


  const downloadHtmlReceipt = (appData: any) => {
    if (!appData) return;

    // Fallback to selectedOrder agar dashboard se call hua ho
    const target = { ...selectedOrder, ...appData };
    const det = target.details || {};

    const reqId = target.req_code || target.requestCode || target.id || 'ARV-2026';
    const appName = target.applicant_name || target.applicantName || target.user_name || 'Customer';
    const mob = target.mobile || target.contact || '-';
    const srv = target.service_name || target.serviceName || '-';

    const gen = String(target.gender || det.gender || selectedGender || 'male').toLowerCase();
    const cat = String(target.category || det.category || selectedCategoryKey || 'obc').toLowerCase();

    // 1. Total Fee number extract karo
    const rawTotal = String(target.total_fee || target.totalFee || det.totalFee || det.totalAmount || '0');
    const totNum = Number(rawTotal.replace(/[^0-9]/g, '')) || 0;

    // 2. Airavat Fee extract karo
    let aFeeNum = 0;
    if (target.serviceFee !== undefined && target.serviceFee !== null && String(target.serviceFee).trim() !== '') {
      aFeeNum = Number(String(target.serviceFee).replace(/[^0-9]/g, ''));
    } else if (target.service_fee !== undefined && target.service_fee !== null && String(target.service_fee).trim() !== '') {
      aFeeNum = Number(String(target.service_fee).replace(/[^0-9]/g, ''));
    } else if (target.airavat_fee !== undefined && target.airavat_fee !== null && String(target.airavat_fee).trim() !== '') {
      aFeeNum = Number(String(target.airavat_fee).replace(/[^0-9]/g, ''));
    } else if (det.serviceFee !== undefined && det.serviceFee !== null) {
      aFeeNum = Number(String(det.serviceFee).replace(/[^0-9]/g, ''));
    } else if (det.airavatFee !== undefined && det.airavatFee !== null) {
      aFeeNum = Number(String(det.airavatFee).replace(/[^0-9]/g, ''));
    } else {
      aFeeNum = totNum > 0 && totNum <= 100 ? totNum : 100;
    }

    // 3. Govt Fee extract karo
    let gFeeNum = 0;
    if (target.govtFee !== undefined && target.govtFee !== null && String(target.govtFee).trim() !== '') {
      gFeeNum = Number(String(target.govtFee).replace(/[^0-9]/g, ''));
    } else if (target.govt_fee !== undefined && target.govt_fee !== null && String(target.govt_fee).trim() !== '') {
      gFeeNum = Number(String(target.govt_fee).replace(/[^0-9]/g, ''));
    } else if (det.govtFee !== undefined && det.govtFee !== null) {
      gFeeNum = Number(String(det.govtFee).replace(/[^0-9]/g, ''));
    }

    // 4. Exact Auto-Derivation (Agar Govt Fee 0 aayi aur Total bada hai, jaise JEE Main: 1100 - 100 = 1000)
    if (totNum > aFeeNum && (gFeeNum === 0 || gFeeNum === undefined)) {
      gFeeNum = totNum - aFeeNum;
    }

    // 5. Final Total validation
    const finalTotal = totNum > 0 ? totNum : (gFeeNum + aFeeNum);

    const utr = target.utr || det.utr || '-';
    const subDate = target.created_at ? new Date(target.created_at).toLocaleString('en-IN') : (target.createdAt || new Date().toLocaleString('en-IN'));

    const receiptHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>AIRAVAT SEVA Receipt - ${reqId}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:30px;background:#f8fafc;color:#0f172a}.card{max-width:550px;margin:auto;background:#fff;padding:28px;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 4px 6px -1px rgba(0,0,0,0.08)}h2{color:#0284c7;margin:0 0 4px 0;font-size:22px}.subtitle{color:#64748b;font-size:12px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;padding-bottom:12px}.row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #f8fafc;font-size:13px}.row span{color:#64748b}.row b{color:#0f172a;font-weight:600}.total{font-size:15px;font-weight:bold;color:#0f172a;border-top:2px solid #0f172a;margin-top:14px;padding-top:12px}.total b{color:#10b981;font-size:17px}.footer-note{margin-top:22px;text-align:center;font-size:11px;color:#94a3b8}</style></head><body><div class="card"><h2>AIRAVAT SEVA</h2><div class="subtitle">AIRAVAT SEVA - Official Receipt</div><div class="row"><span>Application ID:</span><b>${reqId}</b></div><div class="row"><span>Applicant Name:</span><b>${appName}</b></div><div class="row"><span>Mobile Number:</span><b>${mob}</b></div><div class="row"><span>Service:</span><b>${srv}</b></div><div class="row"><span>Gender & Category:</span><b>${gen} (${cat})</b></div><div class="row"><span>12-Digit UTR:</span><b>${utr}</b></div><div class="row"><span>Govt Fee:</span><b>Rs. ${gFeeNum}</b></div><div class="row"><span>AIRAVAT Fee:</span><b>Rs. ${aFeeNum}</b></div><div class="row total"><span>Total Paid:</span><b>Rs. ${finalTotal}</b></div><div class="row"><span>Submission Date:</span><b>${subDate}</b></div><div class="footer-note">This is an official digital receipt. No signature required.</div></div><script>window.print();</script></body></html>`;

    const blob = new Blob([receiptHtml], { type: 'text/html;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `${reqId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(u);
  };

  const handleRemoveDoc = (docToRemove: any) => {
    const targetName = typeof docToRemove === 'string' ? docToRemove : docToRemove.name;
    setSelectedDocs((prev: any) => {
      if (!Array.isArray(prev)) return [];
      return prev.filter((d: any) => (typeof d === 'string' ? d : d.name) !== targetName);
    });
    setAttachedFilesList((prev) => prev.filter((item) => item.name !== targetName));
  };

 const syncApplicationToAdmin = async (newApp: any) => {
    try {
      // 1. Documents safe extraction (Gallery kivva Vault dohnitun check)
      let finalDocList: any[] = [];
      if (Array.isArray(selectedDocs) && selectedDocs.length > 0) {
        finalDocList = selectedDocs;
      } else if (Array.isArray(newApp?.documents) && newApp.documents.length > 0) {
        finalDocList = newApp.documents;
      } else if (Array.isArray(attachedFilesList) && attachedFilesList.length > 0) {
        finalDocList = attachedFilesList;
      } else if (Array.isArray(newApp?.docs) && newApp.docs.length > 0) {
        finalDocList = newApp.docs;
      }

      // 2. Govt Fee Auto-Correct (Total 1700 asel tar Govt Fee 0 hou naye)
      let calcGovt = Number(newApp?.govtFee !== undefined ? newApp.govtFee : (newApp?.govt_fee ?? 0));
      const calcAiravat = Number(newApp?.serviceFee !== undefined ? newApp.serviceFee : (newApp?.airavat_fee ?? 100));
      let calcTotal = Number(newApp?.totalFee) || (calcGovt + calcAiravat);

      if (calcGovt === 0 && calcTotal > calcAiravat) {
        calcGovt = calcTotal - calcAiravat;
      }

      const curGen = String(selectedGender || newApp?.gender || 'male').toLowerCase();
      const curCat = String(selectedCategoryKey || newApp?.category || 'obc').toLowerCase();
      const curProof = String(paymentProofImage || newApp?.paymentProof || newApp?.payment_proof || '');
      const curReqCode = newApp?.req_code || newApp?.requestCode || newApp?.id || `ARV-2026-${Math.floor(100000 + Math.random() * 900000)}`;

      let curEmail = '';
      try {
        const rawU = localStorage.getItem('AIRAVAT_CURRENT_USER');
        if (rawU) curEmail = JSON.parse(rawU).email || '';
        if (!curEmail) curEmail = localStorage.getItem('airavat_user_email') || '';
      } catch (e) {}

      const payload = {
        req_code: curReqCode,
        applicant_name:
          String(newApp?.applicantName || custName || '').trim() ||
          String(curEmail || '').split('@')[0] ||
          'Applicant',
        user_name:
          String(newApp?.applicantName || custName || '').trim() ||
          String(curEmail || '').split('@')[0] ||
          'Applicant',
        mobile: String(newApp?.mobile || custMobile || '').trim() || null,
        phone_number: String(newApp?.mobile || custMobile || '').trim() || null,
        mobile_number: String(newApp?.mobile || custMobile || '').trim() || null,
        user_email: curEmail.trim().toLowerCase(),
        service_name: newApp?.serviceName || selectedService?.name || 'Govt Form Service',
        gender: curGen,
        category: curCat,
        govt_fee: calcGovt,
        service_fee: calcAiravat,
        airavat_fee: calcAiravat,
        total_fee: `₹${calcTotal}`,
        utr: newApp?.utr || utrNumber || 'DIRECT',
        payment_proof: curProof,
        documents: finalDocList,
        docs: finalDocList,
        uploaded_docs: finalDocList,
        status: 'Submitted',
        details: {
          ...newApp,
          fullName:
            String(newApp?.applicantName || custName || '').trim() ||
            String(curEmail || '').split('@')[0] ||
            'Applicant',
          mobile: String(newApp?.mobile || custMobile || '').trim() || '',
          phone_number: String(newApp?.mobile || custMobile || '').trim() || '',
          gender: curGen,
          category: curCat,
          govtFee: calcGovt,
          serviceFee: calcAiravat,
          totalFee: calcTotal,
          totalAmount: calcTotal,
          paymentProof: curProof,
          documents: finalDocList,
          docs: finalDocList,
          uploaded_docs: finalDocList
        },  
        created_at: new Date().toISOString()
      };

      await (supabase as any).from('applications').insert([payload]);

      let existingList: any[] = [];
      try { 
        existingList = JSON.parse(localStorage.getItem('AIRAVAT_ALL_APPLICATIONS') || '[]'); 
      } catch (e) {}
      localStorage.setItem('AIRAVAT_ALL_APPLICATIONS', JSON.stringify([payload, ...existingList.filter((a: any) => a.req_code !== curReqCode)].slice(0, 50)));
    } catch (err) {
      console.error('syncApplicationToAdmin error:', err);
    }
  };

const [isAdminHelpOpen, setIsAdminHelpOpen] = useState(false);
  
  useEffect(() => {
    const syncInterval = setInterval(() => {
      try {
        let uEmail = '';
        try {
          const rawU = localStorage.getItem('AIRAVAT_CURRENT_USER');
          if (rawU) {
            const parsedU = JSON.parse(rawU);
            if (parsedU && parsedU.email) uEmail = parsedU.email.trim().toLowerCase();
          }
          if (!uEmail) {
            uEmail = (localStorage.getItem('airavat_user_email') || '').trim().toLowerCase();
          }
        } catch(e) {}
        if (!uEmail) return;
        const allChats = (JSON.parse(localStorage.getItem('AIRAVAT_SUPPORT_CHATS') || '{}') as Record<string, any>);
        if (allChats[uEmail] && Array.isArray(allChats[uEmail].messages)) {
          setChatMessages(allChats[uEmail].messages);
        }
      } catch (e) {}
    }, 1000);
    return () => clearInterval(syncInterval);
  }, []);

 const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [inputChatMessage, setInputChatMessage] = useState('');
  const [isUserBlocked, setIsUserBlocked] = useState<boolean>(false);

  // Real-time Chat Sync with Supabase (messages table)
  useEffect(() => {
    if (!isAdminHelpOpen) return;

    let targetEmail = "";
    try {
      if (typeof window !== "undefined") {
        const u = JSON.parse(localStorage.getItem("AIRAVAT_CURRENT_USER") || "{}");
        if (u && u.email) {
          targetEmail = u.email.trim().toLowerCase();
        } else {
          const directEmail = localStorage.getItem('airavat_user_email');
          if (directEmail) targetEmail = directEmail.trim().toLowerCase();
        }
      }
    } catch (e) {}
    if (!targetEmail) return;

    const fetchChatMessages = async () => {
      try {
        const { data, error } = await (supabase as any)
          .from('messages')
          .select('id, sender_email, receiver_email, message, created_at')
          .or(`sender_email.eq.${targetEmail},receiver_email.eq.${targetEmail}`)
          .order('created_at', { ascending: true })
          .limit(50);

        if (data && !error && typeof setChatMessages === "function") {
          const formatted = data.map((m: any) => ({
            id: String(m.id),
            sender: m.sender_email === 'admin' ? 'admin' : 'user',
            sender_role: m.sender_email === 'admin' ? 'admin' : 'customer',
            text: m.message,
            message: m.message,
            time: new Date(m.created_at || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            created_at: m.created_at
          }));

          setChatMessages(formatted);

          try {
            let all = JSON.parse(localStorage.getItem('AIRAVAT_SUPPORT_CHATS') || '{}');
            if (!all[targetEmail]) {
              all[targetEmail] = { name: targetEmail.split('@')[0], email: targetEmail, messages: [] };
            }
            all[targetEmail].messages = formatted;
            localStorage.setItem('AIRAVAT_SUPPORT_CHATS', JSON.stringify(all));
          } catch (e) {}
        }
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchChatMessages();

    // 1. Automatic 3-second background polling (Ctrl+F5 maraychi garaj nahi padnar)
    const chatPollInterval = setInterval(() => {
      if (isAdminHelpOpen && typeof fetchChatMessages === 'function') {
        fetchChatMessages();
      }
    }, 3000);

    // 2. Realtime listener for immediate display without refresh
    const channel = (supabase as any)
      .channel('live_customer_sync_' + targetEmail)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload: any) => {
          const newMsg = payload.new;
          if (newMsg && (newMsg.sender_email === targetEmail || newMsg.receiver_email === targetEmail)) {
            const rawTime = newMsg.created_at || new Date().toISOString();
            const validDate = new Date(rawTime);
            const timeStr = !isNaN(validDate.getTime()) 
              ? validDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) 
              : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            const formattedNew = {
              id: String(newMsg.id),
              sender: newMsg.sender_email === 'admin' ? 'admin' : 'user',
              sender_role: newMsg.sender_email === 'admin' ? 'admin' : 'customer',
              text: newMsg.message,
              message: newMsg.message,
              time: timeStr,
              created_at: rawTime
            };

            setChatMessages((prev: any[]) => {
              const currentList = Array.isArray(prev) ? prev : [];
              const exists = currentList.some((m: any) => String(m.id) === String(newMsg.id));
              if (exists) return currentList;
              return [...currentList, formattedNew];
            });
          }
        }
      )
      .subscribe();

    return () => {
      clearInterval(chatPollInterval);
      (supabase as any).removeChannel(channel);
    };
  }, [isAdminHelpOpen]);

  // Unified single handler - Direct sync with Supabase chat_users and messages
  const handleSendCustomerMessage = async () => {
    const textToSend = (inputChatMessage || "").trim();
    if (!textToSend) return;

    let targetEmail = "";
    let targetName = "";

    try {
      // 1. Dashboard varun customer che update kelele original name aani email ghyave
      const directEmail = localStorage.getItem('airavat_user_email');
      const directName = localStorage.getItem('airavat_user_name');
      const rawUser = localStorage.getItem('AIRAVAT_CURRENT_USER');

      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        targetEmail = parsed?.email || '';
        targetName = parsed?.name || '';
      }

      if (!targetEmail && directEmail) targetEmail = directEmail;
      if (!targetName && directName) targetName = directName;
      if (!targetName && custName) targetName = custName;
      if (!targetName && targetEmail) targetName = targetEmail.split('@')[0];

      targetEmail = targetEmail.trim().toLowerCase();
    } catch (e) {}

    if (!targetEmail) {
      alert(lang === 'en' ? "Please login first!" : "कृपया आधी लॉगिन करा!");
      return;
    }

    // 2. Block check (silent check, failure mule chat ataku naye)
    try {
      const { data: userRow } = await (supabase as any)
        .from('chat_users')
        .select('is_blocked')
        .eq('email', targetEmail)
        .maybeSingle();

      if (userRow && userRow.is_blocked) {
        alert(lang === 'en' ? "Your chat has been restricted by Admin." : "Admin ने तुमची चॅट मर्यादित केली आहे.");
        return;
      }
    } catch (bErr) {}

    const nowIso = new Date().toISOString();
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const tempId = "msg-" + Date.now();
    const userMsg = {
      id: tempId,
      sender: "user",
      sender_role: "customer",
      text: textToSend,
      message: textToSend,
      time: nowTime,
      created_at: nowIso
    };

    setInputChatMessage("");

    // UI var instant update
    setChatMessages((prev: any[]) => [...(Array.isArray(prev) ? prev : []), userMsg]);

    // LocalStorage fallback cache
    try {
      let allChats = JSON.parse(localStorage.getItem('AIRAVAT_SUPPORT_CHATS') || '{}');
      if (!allChats[targetEmail]) {
        allChats[targetEmail] = { name: targetName, email: targetEmail, messages: [] };
      }
      allChats[targetEmail].name = targetName;
      allChats[targetEmail].messages = [...(allChats[targetEmail].messages || []), userMsg];
      localStorage.setItem('AIRAVAT_SUPPORT_CHATS', JSON.stringify(allChats));
    } catch (e) {}

    // 3. Supabase madhe direct save: Svatantra chat_users record & message insert
    try {
      await (supabase as any).from('chat_users').upsert({
        email: targetEmail,
        name: targetName,
        is_online: true,
        last_seen: nowIso
      }, { onConflict: 'email' });

      const { error: msgErr } = await (supabase as any).from('messages').insert([
        {
          sender_email: targetEmail,
          receiver_email: 'admin',
          message: textToSend,
          created_at: nowIso
        }
      ]);

      if (msgErr) {
        console.error("Message insert error:", msgErr);
      }
    } catch (err: any) {
      console.error("Supabase sync failed:", err);
    }
  };

  const handleSendMessage = handleSendCustomerMessage;

  const [galleryPreviewModal, setGalleryPreviewModal] = useState<{ name: string; url: string } | null>(null);
  const [attachedFilesList, setAttachedFilesList] = useState<{ name: string; url?: string; source: 'vault' | 'gallery' }[]>([]);

  const [feeFlowStep, setFeeFlowStep] = useState<'gender' | 'category' | 'ready'>('gender');
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | 'other'>('male');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('open');

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Original Application Documents Preview States
  const [originalDocsOpen, setOriginalDocsOpen] = useState(false);
  const [originalPreview, setOriginalPreview] = useState<any>(null);
  const [additionalDocsOpen, setAdditionalDocsOpen] = useState(false);

  const [isGeneralRulesOpen, setIsGeneralRulesOpen] = useState(false);
  const [isLiveUpdatesOpen, setIsLiveUpdatesOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (sessionStorage.getItem('airavat_reopen_menu') === 'true') {
        sessionStorage.removeItem('airavat_reopen_menu');
        setIsMenuOpen(true);
      }
      if (sessionStorage.getItem('airavat_reopen_settings') === 'true') {
        sessionStorage.removeItem('airavat_reopen_settings');
        setIsSettingsOpen(true);
      }
    }
  }, []);
  const [isChangePassOpen, setIsChangePassOpen] = useState(false);
  const [dashboardTheme, setDashboardTheme] = useState<'default' | 'black' | 'white'>('default');

  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [passMessage, setPassMessage] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [myAppSearch, setMyAppSearch] = useState('');
  const [previewingVaultDoc, setPreviewingVaultDoc] = useState<any | null>(null);
  const [additionalDocs, setAdditionalDocs] = useState<any[]>([]);
const [showAdditionalSource, setShowAdditionalSource] = useState(false);
const [showAdditionalVault, setShowAdditionalVault] = useState(false);
const [additionalPreview, setAdditionalPreview] = useState<any | null>(null);
const [additionalUploading, setAdditionalUploading] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem('airavat_user_email');
      const s = localStorage.getItem('airavat_session_unlocked');
      const pendingOrder = localStorage.getItem('airavat_pending_order_id');
      const pendingTime = Number(localStorage.getItem('airavat_pending_time') || '0');
      const isPayingNow = Boolean(pendingOrder) && (Date.now() - pendingTime < 5 * 60 * 1000); // fakta 5 min
      const appOpened = sessionStorage.getItem('airavat_app_opened');

      // Jar 5 min peksha jast vel zala asel tar pending order clear kar (mhanje PIN screen parat yeil)
      if (pendingOrder && !isPayingNow) {
        localStorage.removeItem('airavat_pending_order_id');
        localStorage.removeItem('airavat_pending_time');
      }

      if (!u || s !== 'true' || (!isPayingNow && appOpened !== 'true')) {
        sessionStorage.setItem('airavat_app_opened', 'true');
        window.location.replace('/login');
      } else {
        setIsReady(true);
      }
    } catch (e) {
      setIsReady(true);
    }
  }, []);

  const router = useRouter();
  const [lang, setLangState] = useState<'mr' | 'hi' | 'en'>(() => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('airavat_lang');
    if (saved === 'mr' || saved === 'hi' || saved === 'en') {
      return saved;
    }
  }
  return 'en'; // पहिल्यांदा नेहमी English लोड होईल
});
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const currentLang = lang;

  useEffect(() => {
    const savedLang = localStorage.getItem('airavat_lang') as 'mr' | 'hi' | 'en';
    if (savedLang) {
      setLangState(savedLang);
    } else {
      setLangState('en');
    }
  }, []);

  const setLang = (nextLang: 'mr' | 'hi' | 'en') => {
    setLangState(nextLang);
    localStorage.setItem('airavat_lang', nextLang);
  };
  const setLanguage = setLang;

  const updateStatusBarColor = (thm: 'default' | 'black' | 'white') => {
    const color = thm === 'white' ? '#f4f6f9' : thm === 'black' ? '#000000' : '#020617';
    let meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = color;
    document.documentElement.style.colorScheme = thm === 'white' ? 'light' : 'dark';
  };

  useEffect(() => {
    const savedTheme = (localStorage.getItem('airavat_theme') || 'default') as 'default' | 'black' | 'white';
    const validTheme = savedTheme === 'black' || savedTheme === 'white' ? savedTheme : 'default';
    setDashboardTheme(validTheme);
    document.documentElement.setAttribute('data-theme', validTheme);
    updateStatusBarColor(validTheme);
  }, []);

  const changeTheme = (thm: 'default' | 'black' | 'white') => {
    if (thm === dashboardTheme) return;
    const msg =
      (language || lang) === 'en'
        ? `Confirm changing theme to "${thm === 'default' ? 'Original Blue' : thm === 'black' ? 'Pure Black' : 'Pure White'}"?`
        : (language || lang) === 'hi'
        ? `क्या आप थीम को "${thm === 'default' ? 'ओरिजिनल ब्लू' : thm === 'black' ? 'ब्लैक' : 'वाइट'}" में बदलना चाहते हैं?`
        : `तुम्हाला थीमचा रंग "${thm === 'default' ? 'ओरिजिनल निळा' : thm === 'black' ? 'काळा (Black)' : 'पांढरा (White)'}" करायचा आहे का?`;

    if (!window.confirm(msg)) return;

    setDashboardTheme(thm);
    localStorage.setItem('airavat_theme', thm);
    document.documentElement.setAttribute('data-theme', thm);
    updateStatusBarColor(thm);
  };

  const handleUpdatePassword = () => {
    if (!newPassInput || newPassInput.length < 6) {
      setPassMessage(language === 'en' ? 'Password must be at least 6 characters!' : language === 'hi' ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए!' : 'पासवर्ड किमान ६ अक्षरांचा असावा!');
      return;
    }
    if (newPassInput !== confirmPassInput) {
      setPassMessage(language === 'en' ? 'Passwords do not match!' : language === 'hi' ? 'दोनों पासवर्ड मेल नहीं खाते!' : 'दोन्ही पासवर्ड जुळत नाहीत!');
      return;
    }
    const usrEmail = localStorage.getItem('airavat_user_email') || 'airavat.user@example.com';
    localStorage.setItem('airavat_pwd_' + usrEmail, newPassInput);
    setPassMessage(language === 'en' ? 'Password updated successfully! ✓' : language === 'hi' ? 'पासवर्ड सफलतापूर्वक बदल गया! ✓' : 'पासवर्ड यशस्वीरीत्या बदलला! ✓');
    setTimeout(() => {
      setIsChangePassOpen(false);
      setNewPassInput('');
      setConfirmPassInput('');
      setPassMessage('');
    }, 1500);
  };

 const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  // Sarva users/emails sathi realtime status sync aani rejection reason display
  useEffect(() => {
    const fetchAllOrdersStatus = async () => {
      try {
        let usrEmail = '';
        try {
          const rawU = localStorage.getItem('AIRAVAT_CURRENT_USER');
          if (rawU) {
            const parsed = JSON.parse(rawU);
            if (parsed && parsed.email) usrEmail = parsed.email;
          }
        } catch (e) {}
        if (!usrEmail) {
          usrEmail = localStorage.getItem('airavat_user_email') || '';
        }

        let query = (supabase as any).from('applications').select('id, req_code, applicant_name, mobile, phone_number, category, service_name, status, progress_percent, total_fee, utr, created_at, details')

        if (usrEmail.trim()) {
          query = query.eq('user_email', usrEmail.trim().toLowerCase());
        }

        query = query.order('created_at', { ascending: false });

        const { data: dbApps, error } = await query;
        if (!error && Array.isArray(dbApps)) {
          const formatted = dbApps.map((item: any) => {
            const rawId = String(item.id || '');
            const reqCode = item.req_code || item.requestCode || '';
            const displayId = reqCode || (rawId.startsWith('ARV-') ? rawId : `ARV-${rawId}`);
            const reason = item.rejection_reason || item.reject_reason || (item.details && item.details.rejectionReason) || '';

            return {
              ...item,
              id: displayId,
              dbId: item.id,
              req_code: displayId,
              requestCode: displayId,
              status: item.status || 'Submitted',
              rejectionReason: reason,
              reject_reason: reason
            };
          });

          setOrders(formatted);
          try {
            localStorage.setItem('AIRAVAT_ALL_APPLICATIONS', JSON.stringify(formatted));
          } catch (e) {}

          setSelectedOrder((prev: any) => {
            if (!prev) {
              return formatted.length > 0 ? formatted[0] : null;
            }
            const match = formatted.find((a: any) => 
              String(a.id) === String(prev.id) || 
              String(a.dbId) === String(prev.dbId || prev.id) ||
              (a.req_code && String(a.req_code) === String(prev.req_code || prev.id))
            );
            return match || prev;
          });
        }
      } catch (err) {
        console.error("Orders sync error:", err);
      }
    };

    fetchAllOrdersStatus();
    const intervalTimer = setInterval(fetchAllOrdersStatus, 2500);

    const appsLiveChannel = (supabase as any)
      .channel('customer_global_orders_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => {
        fetchAllOrdersStatus();
      })
      .subscribe();

    return () => {
      clearInterval(intervalTimer);
      (supabase as any).removeChannel(appsLiveChannel);
    };
  }, []);
  const [submitting, setSubmitting] = useState(false);
  // सर्व जुने (my_orders) आणि नवीन (home, chat, profile) एकत्र ठेवले आहेत जेणेकरून कुठेही टाईप एरर येणार नाही
  // सर्व जुने (my_orders) आणि नवीन (home, chat, profile) एकत्र ठेवले आहेत जेणेकरून कुठेही टाईप एरर येणार नाही
  const [activeTab, setActiveTab] = useState<'home' | 'services' | 'track' | 'my_orders' | 'chat' | 'profile' | 'receipts'>('services');
  const [userProfileName, setUserProfileName] = useState('');
  const [userProfileMobile, setUserProfileMobile] = useState('');
  const [userProfileCategory, setUserProfileCategory] = useState('open');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const currentEmail = localStorage.getItem('airavat_user_email') || '';
      const savedData = localStorage.getItem('airavat_profile_' + currentEmail);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setUserProfileName(parsed.fullName || '');
        setUserProfileMobile(parsed.mobile || '');
        setUserProfileCategory(parsed.category || 'open');
      }
    } catch (e) {}
  }, []);

  const handleSaveProfileData = (e: any) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      const currentEmail = localStorage.getItem('airavat_user_email') || '';
      const payload = {
        fullName: userProfileName,
        mobile: userProfileMobile,
        category: userProfileCategory
      };
      localStorage.setItem('airavat_profile_' + currentEmail, JSON.stringify(payload));
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 2000);
    } catch (err) {}
  };
  const [selectedServicePreview, setSelectedServicePreview] = useState<any>(null);

  const selectedService = selectedServicePreview;
  const isDemoForm = Boolean(selectedService?.isDemo);
  const language = lang;

  const getDynamicGovtFee = () => {
    if (!selectedService) return 0;
    if (selectedService.calcGovtFee) {
      return selectedService.calcGovtFee(selectedGender, selectedCategoryKey);
    }
    return selectedService.baseGovtFee !== undefined ? selectedService.baseGovtFee : (selectedService.govtFee || 0);
  };
  const activeAiravatFee = isDemoForm
  ? 0
  : selectedService
    ? Number(selectedService.airavatFee ?? selectedService.ourFee ?? 0)
    : 0;
const activeTotalFee = isDemoForm ? 0 : getDynamicGovtFee() + activeAiravatFee;

  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<any[]>([]);

useEffect(() => {
  if (typeof window === 'undefined' || !selectedServicePreview?.id) return;

  try {
    const serviceKey = String(selectedServicePreview.id);

    localStorage.setItem(
      `airavat_selected_docs_${serviceKey}`,
      JSON.stringify(Array.isArray(selectedDocs) ? selectedDocs : [])
    );
  } catch (err) {
    console.error('DOCUMENT_STORAGE_ERROR:', err);
  }
}, [selectedDocs, selectedServicePreview?.id]);

  const [formStep, setFormStep] = useState<number>(1);
  const setStep = setFormStep;

  const [vaultDocsForForm, setVaultDocsForForm] = useState<any[]>([]);
  const [showVaultPicker, setShowVaultPicker] = useState(false);

  useEffect(() => {
    const usr = localStorage.getItem('airavat_user_email') || 'default';
    const raw = localStorage.getItem('airavat_vault_' + usr);
    if (raw) {
      try { setVaultDocsForForm(JSON.parse(raw)); } catch (e) {}
    }
  }, [selectedServicePreview]);

  

  const formDict = {
    mr: {
      step1Title: "लागणारी कागदपत्रे:",
      durLabel: "कालावधी: २ ते ५ दिवस",
      step1Btn: "पुढे चला (Step 2) →",
      step2Title: "अर्जदाराची माहिती",
      nameLabel: "अर्जदाराचे पूर्ण नाव:",
      namePh: "पूर्ण नाव टाका",
      mobLabel: "मोबाईल नंबर:",
      mobPh: "10-अंकी मोबाईल नंबर",
      step2Btn: "कागदपत्रे निवडा (Step 3) →",
      step3Title: "आवश्यक कागदपत्रे निवडा",
      step3Btn: "पेमेंट कडे जा (Step 4) →",
      step4Title: "AIRAVAT - पेमेंट गेटवे",
      totalFee: "एकूण देय रक्कम:",
      scanText: "किंवा स्कॅन करून पेमेंट करा",
      utrText: "पेमेंट झाल्यावर 12-अंकी UTR / UPI Ref No. टाका:",
      submitBtn: "व्हेरिफाय व सबमिट करा ✓",
      successTitle: "पेमेंट यशस्वी झाले!",
      successNote: "आपला अर्ज AIRAVAT कडे यशस्वीरीत्या नोंदवला गेला आहे.",
      dtText: "तारीख व वेळ:",
      paidText: "भरलेली फी:",
      closeBtn: "पावती पूर्ण झाली (बंद करा) ✓",
      backBtn: "← मागे",
      cancelBtn: "रद्द करा"
    },
    hi: {
      step1Title: "आवश्यक दस्तावेज़:",
      durLabel: "समय सीमा: 2 से 5 दिन",
      step1Btn: "आगे बढ़ें (Step 2) →",
      step2Title: "आवेदक की जानकारी",
      nameLabel: "आवेदक का पूरा नाम:",
      namePh: "पूरा नाम दर्ज करें",
      mobLabel: "मोबाइल नंबर:",
      mobPh: "10-अंकीय मोबाइल नंबर",
      step2Btn: "दस्तावेज़ चुनें (Step 3) →",
      step3Title: "आवश्यक दस्तावेज़ चुनें",
      step3Btn: "भुगतान की ओर बढ़ें (Step 4) →",
      step4Title: "AIRAVAT - पेमेंट गेटवे",
      totalFee: "कुल देय राशि:",
      scanText: "या स्कैन करके भुगतान करें",
      utrText: "भुगतान के बाद 12-अंकीय UTR / UPI Ref No. दर्ज करें:",
      submitBtn: "सत्यापित और जमा करें ✓",
      successTitle: "भुगतान सफल रहा!",
      successNote: "आपका आवेदन AIRAVAT में सफलतापूर्वक जमा कर दिया गया है.",
      dtText: "दिनांक एवं समय:",
      paidText: "भुगतान की गई फीस:",
      closeBtn: "रसीद पूर्ण (बंद करें) ✓",
      backBtn: "← वापस",
      cancelBtn: "रद्द करें"
    },
    en: {
      step1Title: "Required Documents:",
      durLabel: "Duration: 2 to 5 Days",
      step1Btn: "Proceed (Step 2) →",
      step2Title: "Applicant Information",
      nameLabel: "Applicant's Full Name:",
      namePh: "Enter Full Name",
      mobLabel: "Mobile Number:",
      mobPh: "10-digit mobile number",
      step2Btn: "Select Documents (Step 3) →",
      step3Title: "Select Required Documents",
      step3Btn: "Proceed to Payment (Step 4) →",
      step4Title: "AIRAVAT - Payment Gateway",
      totalFee: "Total Payable Amount:",
      scanText: "Or Scan & Pay via QR",
      utrText: "Enter 12-digit UTR / UPI Ref No. after payment:",
      submitBtn: "Verify & Submit ✓",
      successTitle: "Payment Successful!",
      successNote: "Your application has been successfully submitted to AIRAVAT.",
      dtText: "Date & Time:",
      paidText: "Paid Fee:",
      closeBtn: "Done & Close Receipt ✓",
      backBtn: "← Back",
      cancelBtn: "Cancel"
    }
  };

 const fLang = formDict[((language || lang) as 'mr' | 'hi' | 'en') || 'mr'];

  const [sessionUser, setSessionUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const [paymentState, setPaymentState] = useState<'IDLE' | 'VERIFYING' | 'SUCCESS'>('IDLE');
  const [utrNumber, setUtrNumber] = useState('');
  /* AIRAVAT Automatic Razorpay States */
  const [rzpStatus, setRzpStatus] = useState<'PENDING' | 'PAID' | 'FAILED'>('PENDING');
  const [rzpOrderId, setRzpOrderId] = useState<string>('');
  const [rzpPaymentId, setRzpPaymentId] = useState<string>('');
  const [isRzpPaying, setIsRzpPaying] = useState<boolean>(false);
  const [payAnim, setPayAnim] = useState<'NONE' | 'VERIFYING' | 'SUCCESS' | 'FAILED'>('NONE');
  const [isVerifyingRedirect, setIsVerifyingRedirect] = useState<boolean>(false);

  const isPaymentVerified = rzpStatus === 'PAID' && Boolean(rzpPaymentId);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pendingOrderId = localStorage.getItem('airavat_pending_order_id');
    const pendingSrvId = localStorage.getItem('airavat_pending_service_id');

    const reopenFormStep4 = () => {
      if (!pendingSrvId) return;
      const found = AIRAVAT_ALL_20_SERVICES.find((s: any) => String(s.id) === String(pendingSrvId));
      
if (found) {
  const serviceKey = String(found.id);

  // Restore Step 2 Applicant Information
  try {
    const savedApplicantRaw = localStorage.getItem(
      `airavat_applicant_info_${serviceKey}`
    );

    const savedApplicantInfo = JSON.parse(savedApplicantRaw || '{}');

    setCustName(String(savedApplicantInfo?.name || ''));
    setCustMobile(String(savedApplicantInfo?.mobile || ''));
  } catch (err) {
    console.error('APPLICANT_INFO_RESTORE_ERROR:', err);
  }

  let savedDocs: any[] = [];

  try {
    const savedRaw = localStorage.getItem(
      `airavat_selected_docs_${serviceKey}`
    );

    const parsedDocs = JSON.parse(savedRaw || '[]');

    savedDocs = Array.isArray(parsedDocs) ? parsedDocs : [];
  } catch (err) {
    console.error('DOCUMENT_RESTORE_ERROR:', err);
  }

  setSelectedDocs(savedDocs);

  setAttachedFilesList(
    savedDocs.map((doc: any) => ({
      name: doc?.name || 'Document',
      url: doc?.url || doc?.data_url || '',
      source: doc?.source === 'gallery' ? 'gallery' : 'vault'
    }))
  );

  setSelectedServicePreview(found);
  setFormStep(4);
}

    };

    if (pendingSrvId) {
      const srvKey = String(pendingSrvId);
      const savedPaidId = localStorage.getItem(`airavat_paid_id_${srvKey}`);
      const savedOrderId = localStorage.getItem(`airavat_paid_order_${srvKey}`);

      if (savedPaidId) {
        setRzpPaymentId(savedPaidId);
        setRzpOrderId(savedOrderId || '');
        setUtrNumber(savedPaidId);
        setRzpStatus('PAID');
        reopenFormStep4();
        return;
      }
    }

    if (pendingOrderId) {
      setPayAnim('VERIFYING');
      fetch('/api/razorpay/check-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: pendingOrderId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.paid) {
            const srvKey = String(pendingSrvId || selectedServicePreview?.id || 'default');
            setRzpOrderId(data.orderId);
            setRzpPaymentId(data.paymentId);
            setUtrNumber(data.paymentId);
            setRzpStatus('PAID');
            localStorage.setItem(`airavat_paid_id_${srvKey}`, data.paymentId);
            localStorage.setItem(`airavat_paid_order_${srvKey}`, data.orderId);
            localStorage.removeItem('airavat_pending_order_id');
            reopenFormStep4();
            setPayAnim('SUCCESS');
            setTimeout(() => setPayAnim('NONE'), 1800);
          } else {
            reopenFormStep4();
            setPayAnim('FAILED');
            setTimeout(() => setPayAnim('NONE'), 2200);
          }
        })
        .catch(() => {
          reopenFormStep4();
          setPayAnim('FAILED');
          setTimeout(() => setPayAnim('NONE'), 2200);
        });
    }
  }, []);

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== 'undefined' && (window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleStartRazorpayPayment = async () => {
    setIsRzpPaying(true);
    setRzpStatus('PENDING');
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        alert(lang === 'en' ? 'Razorpay failed to load. Check internet.' : 'Razorpay लोड झाले नाही. इंटरनेट तपासा.');
        setIsRzpPaying(false);
        return;
      }

      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
  serviceId: String(selectedServicePreview?.id || ''),
  gender: selectedGender,
  category: selectedCategoryKey,
}),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.orderId) {
        console.error('RAZORPAY CREATE ORDER FAILED:', orderData);

        alert(
          'Payment Order Error: ' +
          (orderData?.error || orderData?.message || `HTTP ${orderRes.status}`)
        );

        setIsRzpPaying(false);
        setRzpStatus('FAILED');
        return;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('airavat_pending_order_id', orderData.orderId);
        localStorage.setItem('airavat_pending_time', String(Date.now()));
        localStorage.setItem(
          'airavat_pending_service_id',
          String(selectedServicePreview?.id || '')
        );
      }

      const verifyOrderOnServer = async (orderId: string, maxRetries = 4) => {
        for (let attempt = 0; attempt < maxRetries; attempt++) {
          try {
            const res = await fetch('/api/razorpay/check-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId }),
            });
            const data = await res.json();
            if (data.paid) {
              setRzpOrderId(data.orderId);
              setRzpPaymentId(data.paymentId);
              setUtrNumber(data.paymentId);
              setRzpStatus('PAID');
              if (typeof window !== 'undefined') {
                const srvKey = String(selectedServicePreview?.id || 'default');
                localStorage.setItem(`airavat_paid_id_${srvKey}`, data.paymentId);
                localStorage.setItem(`airavat_paid_order_${srvKey}`, data.orderId);
                localStorage.removeItem('airavat_pending_order_id');
              }
              return true;
            }
          } catch (e) {}
          if (attempt < maxRetries - 1) {
            await new Promise((r) => setTimeout(r, 2000));
          }
        }
        return false;
      };

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'AIRAVAT SEVA',
        description: activeSrv?.name || 'Digital Citizen Service',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          const paid = await verifyOrderOnServer(response.razorpay_order_id || orderData.orderId, 4);
          if (!paid) {
            setRzpStatus('FAILED');
          }
          setIsRzpPaying(false);
        },
        modal: {
          ondismiss: async function () {
            const paid = await verifyOrderOnServer(orderData.orderId, 2);
            if (!paid) setRzpStatus('PENDING');
            setIsRzpPaying(false);
          },
        },
        prefill: { name: custName || '', contact: custMobile || '', email: sessionUser?.email || '' },
        theme: { color: '#06b6d4' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', async () => {
        const paid = await verifyOrderOnServer(orderData.orderId, 3);
        if (!paid) setRzpStatus('FAILED');
        setIsRzpPaying(false);
      });
      rzp.open();
    } catch (err) {
      setRzpStatus('FAILED');
      setIsRzpPaying(false);
    }
  };
  const [paymentProofImage, setPaymentProofImage] = useState<string>('');
  const [previewPaymentProof, setPreviewPaymentProof] = useState<boolean>(false);
  const [receiptData, setReceiptData] = useState<{
    requestId: string;
    txnId: string;
    date: string;
    amount: number;
    serviceName: string;
  } | null>(null);

  const [chatMsg, setChatMsg] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  const t = {
    mr: {
      brand: "AIRAVAT",
      subBrand: "डिजिटल नागरिक सेवा केंद्र",
      vault: "कागदपत्र व्हॉल्ट",
      logout: "लॉगआउट",
      loginTitle: "खाते उघडा किंवा लॉगिन करा",
      loginDesc: "तुमच्या Gmail वर सुरक्षित OTP येईल",
      emailLabel: "Gmail पत्ता टाका:",
      sendOtp: "OTP मिळवा (Send OTP)",
      sendingOtp: "OTP पाठवत आहे...",
      otpLabel: "वर आलेला 6-अंकी OTP टाका:",
      verifyLogin: "लॉगिन करा (Verify & Login)",
      verifying: "पडताळणी सुरू...",
      changeEmail: "ईमेल बदला",
      resendOtp: "पुन्हा पाठवा (Resend OTP)",
      resendIn: "पुन्हा पाठवा",
      account: "लॉगिन खाते:",
      totalReq: "एकूण अर्ज",
      tabServices: "+ \u0928\u0935\u0940\u0928 \u0905\u0930\u094D\u091C \u092D\u0930\u093E",
      tabTrack: "\u0925\u0947\u091F \u0905\u0930\u094D\u091C \u092A\u094D\u0930\u0917\u0924\u0940",
      tabOrders: "\u092E\u093E\u091D\u0947 \u0905\u0930\u094D\u091C",
     directApply: "थेट अर्ज करा",
      confirmApply: "अर्ज निश्चित करा (Confirm Apply)",
      applying: "नोंदणी सुरू...",
      liveProgress: "फॉर्म किती पूर्ण झाला:",
      completed: "पूर्ण",
      timelineTitle: "थेट कामाची प्रगती (Live Activity):",
      chatTitle: "सपोर्ट डेस्क ",
      chatPlaceholder: "मेसेज लिहा...",
      send: "पाठवा",
      noOrders: "कोणताही अर्ज सापडला नाही. सेवेवर क्लिक करून थेट अर्ज करा!",
      step1: "अर्ज स्वीकारला",
      step2: "कागदपत्रे तपासली",
      step3: "फॉर्म भरण्याचे काम सुरू",
      step4: "मालकाकडून तपासणी",
      step5: "काम पूर्ण झाले"
    },
    hi: {
      brand: "AIRAVAT",
      subBrand: "डिजिटल नागरिक सेवा केंद्र",
      vault: "दस्तावेज़ वॉल्ट",
      logout: "लॉगआउट",
      loginTitle: "खाता खोलें या लॉगिन करें",
      loginDesc: "आपके Gmail पर सुरक्षित OTP आएगा",
      emailLabel: "Gmail पता दर्ज करें:",
      sendOtp: "OTP प्राप्त करें (Send OTP)",
      sendingOtp: "OTP भेजा जा रहा है...",
      otpLabel: "पर आया हुआ 6-अंकों का OTP दर्ज करें:",
      verifyLogin: "लॉगिन करें (Verify & Login)",
      verifying: "सत्यापन जारी है...",
      changeEmail: "ईमेल बदलें",
      resendOtp: "दोबारा भेजें (Resend OTP)",
      resendIn: "पुनः भेजें",
      account: "लॉगिन खाता:",
      totalReq: "कुल आवेदन",
      tabServices: "+ \u0928\u092F\u093E \u0906\u0935\u0947\u0926\u0928 \u0915\u0930\u0947\u0902",
      tabTrack: "\u0932\u093E\u0907\u0935 \u092B\u0949\u0930\u094D\u092E \u092A\u094D\u0930\u0917\u0924\u093F",
      tabOrders: "\u092E\u0947\u0930\u0947 \u0906\u0935\u0947\u0926\u0928",
      directApply: "सीधा आवेदन करें",
      confirmApply: "आवेदन की पुष्टि करें",
      applying: "आवेदन जारी है...",
      liveProgress: "फॉर्म कितना पूरा हुआ:",
      completed: "पूर्ण",
      timelineTitle: "कार्य की लाइव प्रगति (Live Activity):",
      chatTitle: "सपोर्ट डेस्क ",
      chatPlaceholder: "संदेश लिखें...",
      send: "भेजें",
      noOrders: "कोई आवेदन नहीं मिला। सेवा पर क्लिक करके सीधा आवेदन करें!",
      step1: "आवेदन प्राप्त हुआ",
      step2: "दस्तावेज़ सत्यापित",
      step3: "फॉर्म भरने का काम जारी",
      step4: "प्रशासक द्वारा समीक्षा",
      step5: "काम पूरा हुआ"
    },
    en: {
      brand: "AIRAVAT",
      subBrand: "Digital Citizen Services Portal",
      vault: "Document Vault",
      logout: "Logout",
      loginTitle: "Sign In or Register",
      loginDesc: "You will receive a secure OTP on your Gmail",
      emailLabel: "Enter your Gmail address:",
      sendOtp: "Get OTP (Send OTP)",
      sendingOtp: "Sending OTP...",
      otpLabel: "Enter 6-digit OTP sent to:",
      verifyLogin: "Verify & Login",
      verifying: "Verifying...",
      changeEmail: "Change Email",
      resendOtp: "Resend OTP",
      resendIn: "Resend in",
      account: "Active Account:",
      totalReq: "Total Requests",
      tabServices: "+ Apply for Services",
      tabTrack: "Live Form Progress",
      tabOrders: "My Applications",
      directApply: "Apply Now",
      confirmApply: "Confirm & Apply",
      applying: "Applying...",
      liveProgress: "Form Completion Rate:",
      completed: "Completed",
      timelineTitle: "Live Activity Timeline:",
      chatTitle: "Support Desk ",
      chatPlaceholder: "Type your message...",
      send: "Send",
      noOrders: "No applications found. Click any service to apply directly!",
      step1: "Request Received",
      step2: "Documents Verified",
      step3: "Form Entry in Progress",
      step4: "Admin Quality Review",
      step5: "Application Completed"
    }
  };

  const servicesData = AIRAVAT_ALL_20_SERVICES.map((srv: any) => ({
    ...srv,
    desc: srv.desc || { mr: '', hi: '', en: '' },
    govtFee: srv.baseGovtFee ?? srv.govtFee ?? 0,
    ourFee: srv.airavatFee ?? srv.ourFee ?? 50,
    mr: {
      name: srv.title.mr,
      desc: srv.desc?.mr || '',
      fee: `₹${(srv.baseGovtFee ?? srv.govtFee ?? 0) + (srv.airavatFee ?? srv.ourFee ?? 50)}`
    },
    hi: {
      name: srv.title.hi,
      desc: srv.desc?.hi || '',
      fee: `₹${(srv.baseGovtFee ?? srv.govtFee ?? 0) + (srv.airavatFee ?? srv.ourFee ?? 50)}`
    },
    en: {
      name: srv.title.en,
      desc: srv.desc?.en || '',
      fee: `₹${(srv.baseGovtFee ?? srv.govtFee ?? 0) + (srv.airavatFee ?? srv.ourFee ?? 50)}`
    }
  }));

  const filteredServices = servicesData
    .filter((s: any) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      const tMr = (s.title?.mr || '').toLowerCase();
      const tHi = (s.title?.hi || '').toLowerCase();
      const tEn = (s.title?.en || '').toLowerCase();
      const dMr = (s.desc?.mr || '').toLowerCase();
      const dEn = (s.desc?.en || '').toLowerCase();
      return tMr.includes(q) || tHi.includes(q) || tEn.includes(q) || dMr.includes(q) || dEn.includes(q) || s.id.toLowerCase().includes(q);
    })
    .map((s: any) => {
      const totalNumeric = (s.baseGovtFee ?? s.govtFee ?? 0) + (s.airavatFee ?? s.ourFee ?? 50);
      return {
        ...s,
        name: s[lang]?.name || s.title?.[lang] || s.title?.mr || 'Service',
        description: s[lang]?.desc || s.desc?.[lang] || s.desc?.mr || '',
        totalFee: totalNumeric
      };
    });
    const getOrderDuration = (order: any) => {
    if (!order) return "2 to 5 Days";
    const s = (order.service_name || order.serviceName || "").toLowerCase();
    if (s.includes("pan")) return "5 to 15 Days";
    if (s.includes("jee") || s.includes("cet") || s.includes("neet") || s.includes("iiser")) return "1 to 2 Days";
    if (s.includes("passport")) return "10 to 20 Days";
    if (s.includes("income") || s.includes("caste") || s.includes("domicile")) return "3 to 7 Days";
    if (s.includes("kisan") || s.includes("shetkari") || s.includes("farmer")) return "2 to 4 Days";
    if (s.includes("ration") || s.includes("voter")) return "7 to 15 Days";
    return "2 to 5 Days";
  };

  const getActiveServiceInfo = () => {
    if (!selectedServicePreview) return { name: '', feeText: '₹50', price: 50 };
    const localized = selectedServicePreview[lang] || selectedServicePreview;
    const name = localized?.name || selectedServicePreview?.title?.[lang] || selectedServicePreview?.name || 'Service';
    const numeric = activeTotalFee;
    const feeText = `₹${numeric}`;
    return { name, feeText, price: numeric };
  };

  const resetModalFlow = () => {
    setSelectedServicePreview(null);
    setFormStep(1);
    setFeeFlowStep('gender');
    setCustName('');
    setCustMobile('');
    setSelectedDocs([]);
    setAttachedFilesList([]);
    setGalleryPreviewModal(null);
    setCustomerDocPreview(null);
    setPaymentState('IDLE');
    setUtrNumber('');
    setReceiptData(null);
    setRzpPaymentId('');
    setRzpOrderId('');
    setRzpStatus('PENDING');
  };

  const handleStartApplication = (srv: any) => {
    setSelectedDocs([]);
    setSelectedServicePreview(srv);
    setFormStep(1);
    setFeeFlowStep('gender');
    setAttachedFilesList([]);
    setGalleryPreviewModal(null);
    setCustomerDocPreview(null);
    setPaymentState('IDLE');
    setUtrNumber('');
    setReceiptData(null);
    const srvKey = String(srv?.id || srv?.name || 'default');
    const savedPayId =
      typeof window !== 'undefined' ? localStorage.getItem(`airavat_paid_id_${srvKey}`) : null;
    const savedOrderId =
      typeof window !== 'undefined' ? localStorage.getItem(`airavat_paid_order_${srvKey}`) : null;

    setRzpPaymentId(savedPayId || '');
    setRzpOrderId(savedOrderId || '');
    setRzpStatus(savedPayId ? 'PAID' : 'PENDING');
  };

  const handleCancelWithConfirm = () => {
    const msg =
      lang === 'en'
        ? 'Are you sure you want to cancel this application?'
        : lang === 'hi'
        ? 'क्या आप यह आवेदन रद्द करना चाहते हैं?'
        : 'तुम्हाला हा अर्ज रद्द करायचा आहे का?';
    if (window.confirm(msg)) {
      resetModalFlow();
    }
  };

  useEffect(() => {
    if (!otpSent || timer <= 0) {
      if (otpSent && timer === 0) setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpSent, timer]);

  useEffect(() => {
    let mounted = true;
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) {
        if (session?.user) {
          setSessionUser(session.user);
        }
        setAuthChecked(true);
      }
    }
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSessionUser(session?.user || null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadOrders = useCallback(async () => {
    let currentEmail = sessionUser?.email;
    if (!currentEmail && typeof window !== 'undefined') {
      try {
        const rawU = localStorage.getItem('AIRAVAT_CURRENT_USER');
        if (rawU && JSON.parse(rawU).email) {
          currentEmail = JSON.parse(rawU).email;
        }
      } catch (e) {}
      if (!currentEmail) {
        currentEmail = localStorage.getItem('airavat_user_email') || '';
      }
    }
    if (!currentEmail) {
      setOrders([]);
      setSelectedOrder(null);
      return;
    }

    try {
      const { data, error } = await (supabase as any)
        .from('applications')
        .select(
          'id, req_code, applicant_name, mobile, phone_number, category, service_name, status, progress_percent, total_fee, utr, created_at, details'
        )
        .eq('user_email', currentEmail.trim().toLowerCase())
        .order('created_at', { ascending: false })
        .limit(30);

      if (!error && data && Array.isArray(data)) {
        // Pratyek application cha individual live status merge karne
        const merged = data.map((item: any) => {
          const directCode = item.req_code || item.requestCode || item.id;
          let localStatus = null;
          if (typeof window !== 'undefined') {
            localStatus = localStorage.getItem(`STATUS_${item.id}`) || localStorage.getItem(`STATUS_${directCode}`);
          }
          return {
            ...item,
            status: localStatus || item.status || 'Submitted'
          };
        });

       const list = Array.isArray(merged) ? merged : [];
        setOrders(list as any);

        if (list.length === 0) {
          setSelectedOrder(null);
        } else {
          setSelectedOrder((prev: any) => {
            if (!prev) return list[0];
            const matched = list.find((item: any) => 
              String(item.id) === String(prev.id) ||
              (item.req_code && prev.req_code && item.req_code === prev.req_code) ||
              (item.requestCode && prev.requestCode && item.requestCode === prev.requestCode) ||
              (item.service_name && prev.service_name && item.service_name === prev.service_name)
            );
            return matched || list[0];
          });
        }
      }
    } catch (e) {
      console.error('loadOrders fetch error:', e);
    }
  }, [sessionUser?.email]);

 
     useEffect(() => {
    if (!sessionUser?.email) return;
    loadOrders();

    const channel = supabase
      .channel(`realtime:cust-apps-${sessionUser.email}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'applications',
          filter: `user_email=eq.${sessionUser.email}`
        },
        (payload: any) => {
          if (payload.eventType === 'DELETE') {
            const deletedId = payload.old?.id;
            setOrders((prev: any[]) =>
              prev.filter((row) => String(row.id) !== String(deletedId))
            );
            return;
          }
          const nextRow = payload.new;
          if (!nextRow?.id) return;
          setOrders((prev: any[]) => {
            const idx = prev.findIndex((row) => String(row.id) === String(nextRow.id));
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = { ...copy[idx], ...nextRow };
              return copy;
            }
            return [nextRow, ...prev];
          });
          setSelectedOrder((prev: any) =>
            prev && String(prev.id) === String(nextRow.id)
              ? { ...prev, ...nextRow }
              : prev
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionUser?.email, loadOrders]);

  useEffect(() => {
    if (!selectedOrder?.id) return;
    const reqId = String(selectedOrder.id);

    async function loadChat() {
      const { data } = await supabase
        .from('support_messages')
        .select('id, request_id, sender_type, sender_email, message, created_at')
        .eq('request_id', reqId)
        .order('created_at', { ascending: true })
        .limit(50);
      if (data) setMessages(data);
    }
    loadChat();

    const chatChannel = supabase
      .channel(`chat-${reqId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'support_messages',
          filter: `request_id=eq.${reqId}`
        },
        (payload) => {
          setMessages((prev) => {
            const exists = prev.some((m) => m.id && m.id === payload.new.id);
            return exists ? prev : [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatChannel);
    };
  }, [selectedOrder?.id]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!emailInput.trim()) return alert('Email टाका!');
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: emailInput.trim(),
        options: { shouldCreateUser: true }
      });
      if (error) throw error;
      setOtpSent(true);
      setTimer(30);
      setCanResend(false);
      alert('OTP तुमच्या Gmail वर पाठवला आहे!');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput.trim()) return alert('OTP टाका!');
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: emailInput.trim(),
        token: otpInput.trim(),
        type: 'email'
      });
      if (error) throw error;
      setSessionUser(data.user);
      setOtpSent(false);
      setOtpInput('');
    } catch (err: any) {
      alert('Invalid OTP: ' + err.message);
    } finally {
      setAuthLoading(false);
    }
  };
const sendDocsToAdminRow = async (row: any, reqCode: string, docsInput: any[]) => {
    try {
      const list = Array.isArray(docsInput) ? docsInput : [];
      const payloadDocs = list
        .map((item: any, idx: number) =>
          typeof item === 'string'
            ? { name: `Document_${idx + 1}`, url: item, source: 'vault' }
            : {
                name: item?.name || item?.fileName || item?.file_name || `Document_${idx + 1}`,
                url:
                  typeof item?.url === 'string' && item.url.startsWith('data:')
                    ? ''
                    : (item?.url || item?.secure_url || item?.file_url || ''),
                source: item?.source === 'gallery' ? 'gallery' : 'vault',
                size: item?.size ?? null,
                type: item?.type ?? null,
              }
        )
        .filter((d: any) => Boolean(d.name));

      if (!payloadDocs.length) return;

      const q = (supabase as any).from('applications').update({
        docs: payloadDocs,
        documents: payloadDocs,
        uploaded_docs: payloadDocs,
        details: {
          ...(row?.details || {}),
          docs: payloadDocs,
          documents: payloadDocs,
          uploaded_docs: payloadDocs,
        },
      });

      let updateResult: any;

      if (row?.id) {
        updateResult = await q.eq('id', row.id);
      } else if (reqCode) {
        updateResult = await q.eq('req_code', reqCode);
      } else {
        throw new Error('Application row ID आणि request code दोन्ही उपलब्ध नाहीत.');
      }

      if (updateResult?.error) {
        console.error('ADMIN DOCUMENT UPDATE FAILED:', updateResult.error);
        throw updateResult.error;
      }

      console.log('ADMIN DOCUMENT UPDATE RESULT:', updateResult?.data);
    } catch (err) {
      console.error('SEND_DOCS_TO_ADMIN_ERROR:', err);
    }
  };
  const handleDirectApply = async (serviceName: string, extraMeta?: { utr?: string; reqCode?: string }) => {
    if (!sessionUser?.email) return alert('आधी लॉगिन करा!');
    setSubmitting(true);
    try {
      const generatedReqCode = extraMeta?.reqCode || `ARV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const currentGovtFee = typeof getDynamicGovtFee === 'function' ? getDynamicGovtFee() : (selectedService?.baseGovtFee ?? selectedService?.govtFee ?? 0);
      const currentAiravatFee = isDemoForm ? 0 : (activeAiravatFee ?? 0);
      const totalNumeric = Number(currentGovtFee) + Number(currentAiravatFee);
const serviceKey = String(
  selectedServicePreview?.id || selectedService?.id || ''
);

let savedDocsFromStorage: any[] = [];

try {
  if (typeof window !== 'undefined' && serviceKey) {
    const storedDocs = localStorage.getItem(
      `airavat_selected_docs_${serviceKey}`
    );

    if (storedDocs) {
      const parsedDocs = JSON.parse(storedDocs);
      if (Array.isArray(parsedDocs)) {
        savedDocsFromStorage = parsedDocs;
      }
    }
  }
} catch (storageError) {
  console.error('DOCUMENT_RESTORE_ERROR:', storageError);
}

const applicationDocs =
  Array.isArray(selectedDocs) && selectedDocs.length > 0
    ? selectedDocs
    : Array.isArray(attachedFilesList) && attachedFilesList.length > 0
    ? attachedFilesList
    : savedDocsFromStorage;

console.log('FINAL DOCUMENTS BEFORE SUBMIT:', applicationDocs);
console.log('DEBUG applicationDocs:', applicationDocs);
      const normalizedDocs = applicationDocs.map((doc: any, idx: number) => ({
        name: doc?.name || doc?.fileName || doc?.file_name || `Document_${idx + 1}`,
        url:
          doc?.url ||
          doc?.secure_url ||
          doc?.file_url ||
          doc?.data_url ||
          doc?.preview ||
          '',
        source: doc?.source === 'gallery' ? 'gallery' : 'vault',
        size: doc?.size ?? null,
        type: doc?.type ?? null,
      }));

     const cleanName =
        String(custName || '').trim() ||
        String(sessionUser?.user_metadata?.full_name || '').trim() ||
        String(sessionUser?.email || '').split('@')[0] ||
        'Applicant';

      const cleanMobile = String(custMobile || '').trim() || null;
      const cleanCategory = String(selectedCategoryKey || '').trim() || null;
      const cleanGender = String(selectedGender || '').trim() || null;

      const safeDocs = normalizedDocs.map((d: any) => ({
        ...d,
        url: typeof d?.url === 'string' && d.url.startsWith('data:') ? '' : (d?.url || ''),
      }));

      const safePaymentProof =
        typeof paymentProofImage === 'string' && paymentProofImage.startsWith('data:')
          ? ''
          : (paymentProofImage || '');

      const cleanDetails = {
        fullName: cleanName,
        applicant_name: cleanName,
        mobile: cleanMobile || '',
        phone_number: cleanMobile || '',
        mobile_number: cleanMobile || '',
        category: cleanCategory || '',
        gender: cleanGender || '',
        govtFee: currentGovtFee,
        serviceFee: currentAiravatFee,
        totalAmount: totalNumeric,
        paymentProof: safePaymentProof,
        docs: safeDocs,
        documents: safeDocs,
        uploaded_docs: safeDocs,
      };

      const basePayload: any = {
        req_code: generatedReqCode,
        applicant_name: cleanName,
        mobile: cleanMobile,
        phone_number: cleanMobile,
        mobile_number: cleanMobile,
        user_email: sessionUser.email.trim().toLowerCase(),
        service_name: serviceName || selectedService?.name || 'शासकीय सेवा',
        category: cleanCategory,
        gender: cleanGender,
        govt_fee: currentGovtFee,
        service_fee: currentAiravatFee,
        total_fee: `₹${totalNumeric}`,
        utr: extraMeta?.utr || utrNumber.trim() || '-',
        payment_proof: safePaymentProof,
        docs: safeDocs,
        documents: safeDocs,
        uploaded_docs: safeDocs,
        status: 'Submitted',
        progress_percent: 20,
        details: cleanDetails,
      };

      const { data, error } = await supabase
        .from('applications')
        .insert([basePayload])
        .select();

      if (error) throw error;
      if (data && data[0]) {
        await sendDocsToAdminRow(data[0], generatedReqCode, normalizedDocs);
        setSelectedOrder(data[0]);
        if (typeof loadOrders === 'function') {
          await loadOrders();
        }
      }
      return data?.[0] || null;
    } catch (err: any) {
      alert('Apply करताना एरर आला: ' + err.message);
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatMsg.trim() || !selectedOrder?.id) return;
    const text = chatMsg.trim();
    setChatMsg('');

    const newEntry = {
      request_id: String(selectedOrder.id),
      sender_type: 'customer',
      sender_email: sessionUser?.email || 'customer',
      message: text
    };

    const { data, error } = await supabase
      .from('support_messages')
      .insert([newEntry])
      .select()
      .single();

    if (!error && data) {
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === data.id);
        return exists ? prev : [...prev, data];
      });
    }
  };

  const activeSrv = getActiveServiceInfo();


  if (!isReady) return null;

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-black">
      {/* Modern Navbar Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-xl py-1">
          <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-2 sm:px-4 py-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button 
                type="button" 
                onClick={() => setIsMenuOpen(prev => !prev)} 
                className="p-2.5 text-slate-300 hover:text-cyan-400 hover:bg-slate-800/70 rounded-xl transition-all cursor-pointer flex flex-col justify-center gap-1.5 shrink-0" 
                aria-label="Open Menu"
              >
                <span className="w-6 h-0.5 bg-slate-300 rounded-full block"></span>
                <span className="w-6 h-0.5 bg-slate-300 rounded-full block"></span>
                <span className="w-6 h-0.5 bg-slate-300 rounded-full block"></span>
              </button>

              
<div className="flex items-center gap-3">
  <img
    src="/airavat-brand-logo.png"
    alt="AIRAVAT SEVA Logo"
    className="w-10 h-10 rounded-xl object-contain border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.45)] shrink-0"
  />
  <div>
    <div className="flex items-center gap-2">
      <span className="text-base font-black text-white tracking-wide">AIRAVAT SEVA</span>
      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-bold">
        v2.0
      </span>
    </div>
    <span className="text-[11px] text-slate-400 block font-medium">
      Digital Citizen Services Portal
    </span>
  </div>
</div>

            </div>

<div className="relative shrink-0 ml-auto">
              <button
                type="button"
                onClick={() => setIsLangDropdownOpen(prev => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-semibold shadow-sm hover:border-cyan-500/50 transition-all cursor-pointer"
                aria-label="Language Selector"
              >
                <span className="text-cyan-400 font-bold">LANG:</span>
                <span>{lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिन्दी' : 'English'}</span>
                <svg className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isLangDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isLangDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-32 bg-slate-900 border border-slate-700 rounded-lg shadow-xl py-1 z-50">
              <button
                type="button"
                onClick={() => { setLang('mr'); localStorage.setItem('airavat_lang', 'mr'); setIsLangDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-200"
              >
                <span>मराठी</span>
                {lang === 'mr' && <span className="text-cyan-400 text-xs font-bold">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => { setLang('hi'); localStorage.setItem('airavat_lang', 'hi'); setIsLangDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-200"
              >
                <span>हिन्दी</span>
                {lang === 'hi' && <span className="text-cyan-400 text-xs font-bold">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => { setLang('en'); localStorage.setItem('airavat_lang', 'en'); setIsLangDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-200"
              >
                <span>English</span>
                {lang === 'en' && <span className="text-cyan-400 text-xs font-bold">✓</span>}
              </button>
            </div>
          )}
            </div>
          </div>
        </header>
        {/* PWA Install Banner */}
      {showInstallBtn && (
        <div className="bg-gradient-to-r from-cyan-950 to-slate-900 border-b border-cyan-500/40 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg sticky top-[57px] z-30">
          <div className="flex items-center gap-2.5">
            <img
              src="/airavat-brand-logo.png"
              alt="Airavat App"
              className="w-8 h-8 rounded-lg object-contain border border-cyan-500/30 shrink-0"
            />
            <div>
              <span className="text-xs font-bold text-white block">
                {lang === 'en'
                  ? 'Install Airavat Seva App'
                  : lang === 'hi'
                  ? 'Airavat Seva ऐप इंस्टॉल करें'
                  : 'Airavat Seva ॲप इंस्टॉल करा'}
              </span>
              <span className="text-[10px] text-cyan-300">
                {lang === 'en'
                  ? 'Fast form filing & instant receipts'
                  : lang === 'hi'
                  ? 'तेज़ फॉर्म भरने और तुरंत रसीद के लिए'
                  : 'जलद फॉर्म भरणे आणि थेट पावतीसाठी'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer shrink-0"
          >
            {lang === 'en' ? 'Install App' : lang === 'hi' ? 'इंस्टॉल करें' : 'इंस्टॉल करा'}
          </button>
        </div>
      )}

      {showAutoPopup && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/50 rounded-3xl p-6 max-w-sm w-full text-center shadow-[0_0_40px_rgba(6,182,212,0.3)]">
            <div className="w-20 h-20 mx-auto mb-4 bg-slate-950 rounded-2xl border border-cyan-500/40 p-2 shadow-inner flex items-center justify-center">
              <img
                src="/airavat-brand-logo.png"
                alt="Airavat Seva"
                className="w-full h-full object-contain"
              />
            </div>

            <h3 className="text-xl font-black text-white tracking-wide mb-1">
              AIRAVAT SEVA
            </h3>
            <p className="text-xs text-slate-300 mb-6 leading-relaxed">
              {lang === 'en'
                ? 'Install the app on your phone for faster applications and direct receipt downloads.'
                : lang === 'hi'
                ? 'तेज़ आवेदन और सीधे रसीद डाउनलोड के लिए ऐप फ़ोन में इंस्टॉल करें।'
                : 'जलद अर्ज आणि थेट पावती डाउनलोडसाठी ॲप फोनमध्ये इंस्टॉल करा.'}
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDirectInstall}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-xl text-sm shadow-lg shadow-cyan-500/30 cursor-pointer active:scale-95 transition-all"
              >
                {lang === 'en' ? '📲 Install App Directly' : lang === 'hi' ? '📲 सीधे ऐप इंस्टॉल करें' : '📲 थेट ॲप इंस्टॉल करा'}
              </button>

              <button
                type="button"
                onClick={() => setShowAutoPopup(false)}
                className="text-xs text-slate-500 hover:text-slate-300 underline block mx-auto cursor-pointer"
              >
                {lang === 'en' ? 'Continue on website' : lang === 'hi' ? 'वेबसाइट पर जारी रखें' : 'वेबसाइटवरच सुरू ठेवा'}
              </button>
            </div>
          </div>
        </div>
      )}

       {/* Main Content */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain w-full max-w-[96%] xl:max-w-[98%] mx-auto px-3 sm:px-6 pt-20 pb-28 space-y-6">
        {!isReady || !authChecked ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-7 h-7 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !sessionUser ? (
          <div className="max-w-md mx-auto p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5 my-8">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-white">{t[lang].loginTitle}</h2>
              <p className="text-xs text-slate-400">{t[lang].loginDesc}</p>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t[lang].emailLabel}</label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow"
                >
                  {authLoading ? t[lang].sendingOtp : t[lang].sendOtp}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {emailInput} {t[lang].otpLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white outline-none focus:border-cyan-500 font-mono tracking-widest text-center text-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow"
                >
                  {authLoading ? t[lang].verifying : t[lang].verifyLogin}
                </button>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    {t[lang].changeEmail}
                  </button>
                  {canResend ? (
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={(e) => { e.preventDefault(); handleSendOtp(e as any); }}
                      className="text-cyan-400 hover:text-cyan-300 font-bold underline cursor-pointer"
                    >
                      🔄 {t[lang].resendOtp}
                    </button>
                  ) : (
                    <span className="text-slate-500 font-mono">
                      {t[lang].resendIn} <span className="text-amber-400 font-bold">{timer}s</span>
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        ) : (
          <>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex justify-between items-center shadow-lg">
              <div>
                <span className="text-[11px] text-cyan-400 font-bold block">{t[lang].account}</span>
                <span className="text-sm font-bold text-white font-mono">{sessionUser.email}</span>
              </div>
              <span className="px-3 py-1 bg-cyan-950 border border-cyan-800 rounded-xl text-cyan-300 font-bold text-xs">
                {orders.length} {t[lang].totalReq}
              </span>
            </div>

            {/* Tisrya photosarkhe 3 Unch Card Buttons */}
            <div className="grid grid-cols-3 gap-2.5 my-3">
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  activeTab === 'services'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-base mb-1 font-bold">➕</span>
                <span className="text-[11px] leading-tight font-bold">
                  {t[lang]?.tabServices || 'Apply for Services'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('track')}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  activeTab === 'track'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-base mb-1">🎯</span>
                <span className="text-[11px] leading-tight font-bold">
                  {t[lang]?.tabTrack || 'Live Form Progress'}
                </span>
                {selectedOrder && (
                  <span className="text-[9px] font-mono opacity-80 truncate max-w-full block mt-0.5">
                    (#{selectedOrder.req_code || selectedOrder.requestCode || selectedOrder.id})
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('my_orders')}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  activeTab === 'my_orders'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.35)] font-bold'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-base mb-1">📋</span>
                <span className="text-[11px] leading-tight font-bold">
                  {t[lang]?.tabOrders || 'My Applications'}
                </span>
                <span className="text-[10px] font-mono opacity-80 block mt-0.5">
                  ({orders.length})
                </span>
              </button>
            </div>
            

            {(activeTab === 'home' || activeTab === 'services') && (
              <>
                {/* Modern Glow Search Bar */}
                <div className="mb-6 max-w-xl mx-auto">
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-slate-400 text-sm">🔍</span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        language === 'en'
                          ? 'Search services (e.g. JEE, CET, PAN, Caste, Scholarship)...'
                          : language === 'hi'
                          ? 'सेवा खोजें (जैसे: JEE, CET, पैन कार्ड, जाति प्रमाण पत्र)...'
                          : 'सेवा शोधा (उदा. JEE, CET, पॅन कार्ड, जात प्रमाणपत्र, शिष्यवृत्ती)...'
                      }
                      className="w-full pl-11 pr-10 py-3 rounded-2xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-500/50 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-xs sm:text-sm text-white placeholder-slate-500 transition-all shadow-inner outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3.5 w-6 h-6 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Hero Header Strip */}
                <div className="mb-5 flex flex-col md:flex-row md:items-end justify-between gap-3 bg-gradient-to-r from-slate-900/90 via-slate-900/50 to-slate-950/90 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold bg-cyan-950/80 px-3 py-1 rounded-full border border-cyan-500/30 inline-block">
                      {currentLang === 'mr' ? 'नागरिक व विद्यार्थी सेवा केंद्र' : currentLang === 'hi' ? 'नागरिक एवं छात्र सेवा केंद्र' : 'Citizen & Student Fast-Track Portal'}
                    </span>
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-tight">
                      {currentLang === 'mr' ? 'सर्व ऑनलाइन अर्ज व योजना' : currentLang === 'hi' ? 'सभी ऑनलाइन फॉर्म और योजनाएं' : 'Explore & Apply For All Services'}
                    </h2>
                    <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                      {currentLang === 'mr' ? 'कमी शुल्कात अचूक फॉर्म भरणे, कागदपत्रे पडताळणी आणि थेट पावती मिळवा.' : currentLang === 'hi' ? 'कम शुल्क में सटीक फॉर्म भरना, दस्तावेज सत्यापन और सीधी रसीद प्राप्त करें।' : 'High-speed government form filing, instant document verification and real-time status tracking.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('services-grid-anchor');
                      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className="self-start md:self-auto px-3.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 text-xs font-semibold border border-slate-700/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <span>{currentLang === 'mr' ? 'सर्व फॉर्म्स पहा' : currentLang === 'hi' ? 'सभी फॉर्म देखें' : 'View All Forms'}</span>
                    <span className="text-xs">↓</span>
                  </button>
                </div>

                {/* High-Converting Services Grid */}
                <div id="services-grid-anchor" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 pb-6">
                  {(filteredServices || []).map((srv: any) => {
                    const isEngg = srv.name?.includes('JEE') || srv.name?.includes('CET');
                    const isMed = srv.name?.includes('NEET');
                    const isSci = srv.name?.includes('IISER') || srv.name?.includes('NEST');
                    const isFarmer = srv.name?.includes('Kisan') || srv.name?.includes('PMFBY');

                    const icon = isEngg ? '⚙️' : isMed ? '🩺' : isSci ? '🔬' : isFarmer ? '🌾' : '📄';
                    const tag = isEngg ? 'Engineering Entrance' : isMed ? 'Medical Entrance' : isSci ? 'National Aptitude' : isFarmer ? 'Farmer Direct Scheme' : 'Government Portal';

                    const localizedDesc = currentLang === 'mr'
                      ? 'अधिकृत पोर्टलवर अचूक ऑनलाइन फॉर्म सबमिशन आणि व्हेरिफिकेशन सुविधा.'
                      : currentLang === 'hi'
                      ? 'आधिकारिक पोर्टल पर सटीक ऑनलाइन फॉर्म सबमिशन और सत्यापन सुविधा।'
                      : 'Fast, verified application submission on official government portals with receipt.';

                    const localizedApplyText = currentLang === 'mr'
                      ? 'आताच अर्ज करा'
                      : currentLang === 'hi'
                      ? 'आवेदन करें'
                      : 'Apply Online Now';

                    return (
                      <div
                        key={srv.id}
                        className="group relative bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-slate-950/95 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-950/40 backdrop-blur-sm"
                      >
                        {/* Soft Hover Ambient Light */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-cyan-500/15 transition-all"></div>

                        <div>
                          {/* Top Header: Badge & Fee */}
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-950 border border-slate-800 text-cyan-300 tracking-wide flex items-center gap-1.5 shadow-inner">
                              <span>{icon}</span>
                              <span className="truncate max-w-[130px] sm:max-w-none">{tag}</span>
                            </span>
                            <div className="text-right">
                              {(() => {
                                const isDemoSrv =
                                  process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
                                  Boolean((srv as any).isDemo) ||
                                  Number((srv as any).totalFee ?? srv.fee ?? 0) === 0;
                                const displayFee = isDemoSrv
                                  ? 0
                                  : Number((srv as any).totalFee ?? srv.fee ?? 1100);
                                const cafeFee = isDemoSrv ? 0 : displayFee + 50;

                                return (
                                  <>
                                    <span className="text-base font-black text-emerald-400 font-mono block tracking-tight">
                                      ₹{displayFee}
                                    </span>
                                    <span className="text-[9px] text-slate-500 line-through font-mono">
                                      Cafe: ₹{cafeFee}
                                    </span>
                                  </>
                                );
                              })()}
                            </div>
                          </div>

                          {/* Title & Short Description */}
                          <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-cyan-200 transition-colors line-clamp-1 mb-1.5">
                            {srv.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 line-clamp-2 mb-3.5 leading-relaxed">
                            {srv.description || localizedDesc}
                          </p>

                          {/* Quick Document Checklist Pills */}
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {['Photo & Sign', 'Marksheet', 'ID Proof'].map((docTag, dIdx) => (
                              <span key={dIdx} className="bg-slate-950/80 border border-slate-800/90 text-[10px] text-slate-400 px-2 py-0.5 rounded-md font-mono">
                                ✓ {docTag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Bottom CTA Button */}
                        <div className="pt-3 border-t border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => handleStartApplication(srv)}
                            className="w-full py-2.5 bg-slate-800 group-hover:bg-cyan-600 text-slate-200 group-hover:text-white rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 shadow-md group-hover:shadow-cyan-500/25 cursor-pointer"
                          >
                            <span>{localizedApplyText}</span>
                            <span className="group-hover:translate-x-1 transition-transform font-bold">→</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {activeTab === 'track' && selectedOrder && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-5">
                  <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-xs font-bold text-cyan-400">
                            Request #{selectedOrder.req_code || selectedOrder.requestCode || selectedOrder.id}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                            <span>
                              ⏳ {
                                (selectedOrder.service_name || selectedOrder.serviceName || "").toLowerCase().includes("pan")
                                  ? "5 to 15 Days"
                                  : ["jee", "cet", "neet", "iiser"].some(k => (selectedOrder.service_name || selectedOrder.serviceName || "").toLowerCase().includes(k))
                                  ? "1 to 2 Days"
                                  : (selectedOrder.service_name || selectedOrder.serviceName || "").toLowerCase().includes("passport")
                                  ? "10 to 20 Days"
                                  : ["income", "caste", "domicile"].some(k => (selectedOrder.service_name || selectedOrder.serviceName || "").toLowerCase().includes(k))
                                  ? "3 to 7 Days"
                                  : ["kisan", "shetkari", "farmer"].some(k => (selectedOrder.service_name || selectedOrder.serviceName || "").toLowerCase().includes(k))
                                  ? "2 to 4 Days"
                                  : "2 to 5 Days"
                              }
                            </span>
                          </span>
                        </div>
                        <h2 className="text-lg font-black text-white">{selectedOrder.service_name || selectedOrder.serviceName}</h2>
                      </div>
                      <span className={`px-3.5 py-1.5 text-xs font-bold rounded-full border ${
                        selectedOrder.status === 'Completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : selectedOrder.status === 'In Progress'
                          ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                          : selectedOrder.status === 'Rejected'
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}>
                        {selectedOrder.status || 'Submitted'}
                      </span>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-xs font-bold text-white block">Form Completion Status</span>
                          <span className="text-[10px] text-slate-400 font-mono">Real-time sync with Admin desk</span>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                          selectedOrder.status === 'Completed'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : selectedOrder.status === 'In Progress'
                            ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                            : selectedOrder.status === 'Rejected'
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                            : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                        }`}>
                          {selectedOrder.status === 'Completed'
                            ? '✓ Application Done'
                            : selectedOrder.status === 'In Progress'
                            ? '⏳ 50% In Progress'
                            : selectedOrder.status === 'Rejected'
                            ? '✕ Form Rejected'
                            : '20% Submitted'}
                        </span>
                      </div>

                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            selectedOrder.status === 'Completed'
                              ? 'w-full bg-gradient-to-r from-emerald-500 to-teal-400'
                              : selectedOrder.status === 'In Progress'
                              ? 'w-1/2 bg-gradient-to-r from-cyan-500 to-blue-500'
                              : selectedOrder.status === 'Rejected'
                              ? 'w-full bg-gradient-to-r from-rose-600 to-red-500 animate-pulse'
                              : 'w-1/5 bg-cyan-400'
                          }`}
                        ></div>
                      </div>

                      {selectedOrder.status === 'Rejected' && (
                        <div className="p-3 bg-rose-950/40 border border-rose-900/60 rounded-xl space-y-1 animate-fade-in">
                          <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                            <span>⚠️</span> Rejection Reason by Admin:
                          </span>
                          <p className="text-xs text-rose-200">
                            {selectedOrder.rejectionReason || selectedOrder.rejection_reason || 'दस्तावेज अपूर्ण आहेत.'}
                          </p>
                        </div>
                      )}

                      <div className="pt-2 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          <span>Request Received & Stored</span>
                        </div>
                        <div className={`flex items-center gap-2 ${
                          ['In Progress', 'Completed'].includes(selectedOrder.status)
                            ? 'text-emerald-400 font-semibold'
                            : 'text-slate-500'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${
                            ['In Progress', 'Completed'].includes(selectedOrder.status)
                              ? 'bg-emerald-400'
                              : 'bg-slate-700'
                          }`}></span>
                          <span>Document Verified & Form Entry in Progress</span>
                        </div>
                        <div className={`flex items-center gap-2 ${
                          selectedOrder.status === 'Completed'
                            ? 'text-emerald-400 font-semibold'
                            : 'text-slate-500'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${
                            selectedOrder.status === 'Completed' ? 'bg-emerald-400' : 'bg-slate-700'
                          }`}></span>
                          <span>Application Completed & Submitted to Portal</span>
                        </div>
                      </div>

                      {/* Download Official Receipt Button */}
                      <button
                        type="button"
                        onClick={() => downloadHtmlReceipt(selectedOrder)}
                        className="mt-4 w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/30 transition-all cursor-pointer border border-cyan-400/20 active:scale-[0.98]"
                      >
                        
                        <span>
                          📄 {lang === 'en'
                            ? 'Download Official Receipt'
                            : lang === 'hi'
                            ? 'आधिकारिक रसीद डाउनलोड करें'
                            : 'अधिकृत पावती डाउनलोड करा'}
                        </span>
                      </button>

                    </div>
                  </div>
                </div>

                {/* Application Details & Real Submission Date/Time */}
                {(() => {
                  const rawDate = selectedOrder.created_at || selectedOrder.createdAt;
                  const formattedDateTime = rawDate
                    ? new Date(rawDate).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })
                    : '—';

                  const reqId = selectedOrder.req_code || selectedOrder.requestCode || selectedOrder.id || '—';
                  const appName = selectedOrder.applicant_name || selectedOrder.applicantName || customUserName || 'Citizen';
                  const srvName = selectedOrder.service_name || selectedOrder.serviceName || 'Service Form';
                  const payStatus = selectedOrder.status || selectedOrder.paymentStatus || 'Submitted';
                  const utrNo = selectedOrder.utr || selectedOrder.utr_number || selectedOrder.razorpayPaymentId || '—';

                  return (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl space-y-4">
                      <div className="pb-3 border-b border-slate-800 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <span>📋</span>
                          <span>
                            {lang === 'en'
                              ? 'Application Details'
                              : lang === 'hi'
                              ? 'आवेदन विवरण'
                              : 'अर्जाचा तपशील'}
                          </span>
                        </h3>
                        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full font-bold">
                          #{String(reqId).replace(/^#/, '')}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-slate-400 font-medium shrink-0">
                            {lang === 'en' ? 'Submitted On' : lang === 'hi' ? 'आवेदन समय' : 'अर्जाची तारीख व वेळ'}
                          </span>
                          <span className="text-emerald-400 font-mono font-bold text-right">
                            {formattedDateTime}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-slate-400 font-medium shrink-0">
                            {lang === 'en' ? 'Applicant Name' : lang === 'hi' ? 'आवेदक का नाम' : 'अर्जदाराचे नाव'}
                          </span>
                          <span className="text-white font-semibold text-right truncate max-w-[160px]">
                            {appName}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-slate-400 font-medium shrink-0">
                            {lang === 'en' ? 'Service' : lang === 'hi' ? 'सेवा' : 'सेवा'}
                          </span>
                          <span className="text-cyan-300 font-semibold text-right truncate max-w-[160px]">
                            {srvName}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-slate-400 font-medium shrink-0">
                            {lang === 'en' ? 'Payment Status' : lang === 'hi' ? 'भुगतान स्थिति' : 'पेमेंट स्थिती'}
                          </span>
                          <span className="text-emerald-400 font-bold text-right">
                            {utrNo && utrNo !== '—' ? '✓ Payment Successful' : 'Pending'}
                          </span>
                        </div>
                       
{(() => {
  const docs = getAdditionalDocs(selectedOrder);

  const originalDocsRaw = [
  selectedOrder?.documents,
  selectedOrder?.docs,
  selectedOrder?.uploaded_docs,
  selectedOrder?.uploadedDocs,
  selectedOrder?.details?.documents,
  selectedOrder?.details?.docs,
  selectedOrder?.details?.uploaded_docs,
].find(
  (item: any) => Array.isArray(item) && item.length > 0
) || [];

const originalDocs = Array.isArray(originalDocsRaw)
  ? originalDocsRaw
  : [];

  const vault = Array.isArray(vaultDocsForForm) ? vaultDocsForForm : [];

  const activeLang: 'en' | 'hi' | 'mr' =
    lang === 'en' || lang === 'hi' || lang === 'mr' ? lang : 'en';

  const labels = {
    en: {
      original: 'Original Application Documents',
      additional: 'Customer Additional Documents',
      noOriginal: 'No original documents found.',
      noAdditional: 'No additional documents uploaded.',
      upload: 'Upload Additional Documents',
      uploading: 'Uploading...',
      uploadTitle: 'Upload Additional Documents',
      vault: 'Upload from Vault',
      gallery: 'Upload from Gallery',
      cancel: 'Cancel',
      vaultTitle: 'Select Documents from Vault',
      noVault: 'No Vault documents found.',
      back: 'Back',
      close: 'Close',
      delete: 'Delete',
      preview: 'Document Preview',
      file: 'PDF / FILE',
      document: 'Document',
      selected: 'Selected Documents',
      removeConfirm: 'Delete this additional document?',
    },
    hi: {
      original: 'मूल आवेदन दस्तावेज़',
      additional: 'ग्राहक के अतिरिक्त दस्तावेज़',
      noOriginal: 'कोई मूल दस्तावेज़ नहीं मिला।',
      noAdditional: 'कोई अतिरिक्त दस्तावेज़ अपलोड नहीं किया गया।',
      upload: 'अतिरिक्त दस्तावेज़ अपलोड करें',
      uploading: 'अपलोड हो रहा है...',
      uploadTitle: 'अतिरिक्त दस्तावेज़ अपलोड करें',
      vault: 'Vault से अपलोड करें',
      gallery: 'Gallery से अपलोड करें',
      cancel: 'रद्द करें',
      vaultTitle: 'Vault से दस्तावेज़ चुनें',
      noVault: 'Vault में कोई दस्तावेज़ नहीं मिला।',
      back: 'वापस',
      close: 'बंद करें',
      delete: 'हटाएं',
      preview: 'दस्तावेज़ देखें',
      file: 'PDF / फ़ाइल',
      document: 'दस्तावेज़',
      selected: 'चुने गए दस्तावेज़',
      removeConfirm: 'क्या आप यह अतिरिक्त दस्तावेज़ हटाना चाहते हैं?',
    },
    mr: {
      original: 'मूळ अर्जाची कागदपत्रे',
      additional: 'ग्राहकाची अतिरिक्त कागदपत्रे',
      noOriginal: 'मूळ कागदपत्रे उपलब्ध नाहीत.',
      noAdditional: 'अतिरिक्त कागदपत्रे अपलोड केलेली नाहीत.',
      upload: 'अतिरिक्त कागदपत्रे अपलोड करा',
      uploading: 'अपलोड होत आहे...',
      uploadTitle: 'अतिरिक्त कागदपत्रे अपलोड करा',
      vault: 'Vault मधून अपलोड करा',
      gallery: 'Gallery मधून अपलोड करा',
      cancel: 'रद्द करा',
      vaultTitle: 'Vault मधून कागदपत्रे निवडा',
      noVault: 'Vault मध्ये कागदपत्रे उपलब्ध नाहीत.',
      back: 'मागे',
      close: 'बंद करा',
      delete: 'डिलीट करा',
      preview: 'कागदपत्र पहा',
      file: 'PDF / फाइल',
      document: 'कागदपत्र',
      selected: 'निवडलेली कागदपत्रे',
      removeConfirm: 'हे अतिरिक्त कागदपत्र डिलीट करायचे आहे का?',
    },
  }[activeLang];

  const getDocUrl = (doc: any) =>
    typeof doc === 'string' ? doc : doc?.url || doc?.data_url || '';

  const getDocType = (doc: any, url: string) => {
    const type = typeof doc === 'object' ? doc?.type || '' : '';

    if (String(type).startsWith('image/')) return 'image';

    if (
      /\.(jpg|jpeg|png|gif|webp|bmp)(\?|$)/i.test(url) ||
      url.startsWith('data:image/')
    ) {
      return 'image';
    }

    return 'file';
  };

  return (
    <>
      {/* ORIGINAL APPLICATION DOCUMENTS */}
      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">

        <button
          type="button"
          onClick={() => setOriginalDocsOpen((prev: boolean) => !prev)}
          className="w-full flex items-center justify-between gap-3 text-left"
        >
          <span className="flex items-center gap-2 font-bold text-cyan-300 text-xs">
            <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              📁
            </span>

            {labels.original}

            <span className="text-[10px] text-slate-400">
              ({originalDocs.length})
            </span>
          </span>

          <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-300">
            {originalDocsOpen ? '−' : '+'}
          </span>
        </button>

        {originalDocsOpen && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800">

            {originalDocs.length === 0 ? (
              <p className="col-span-full text-slate-500 text-xs py-3 text-center">
                {labels.noOriginal}
              </p>
            ) : (
              originalDocs.map((doc: any, i: number) => {
                const url = getDocUrl(doc);
                const type = getDocType(doc, url);

                return (
                  <button
                    type="button"
                    key={i}
                    disabled={!url}
                    onClick={() =>
                      setOriginalPreview({ url, type })
                    }
                    className="aspect-square rounded-xl overflow-hidden border border-slate-700 bg-slate-900 flex items-center justify-center hover:border-cyan-400 transition-all active:scale-95 disabled:opacity-40"
                  >
                    {url && type === 'image' ? (
                      <img
                        src={url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1">
                        <span className="text-3xl">📄</span>
                        <span className="text-[9px] text-cyan-300">
                          {labels.file}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}

          </div>
        )}
      </div>

      {/* ORIGINAL DOCUMENT PREVIEW */}
      {originalPreview && (
        <div
          className="fixed inset-0 z-[130] bg-black/90 flex items-center justify-center p-3"
          onClick={() => setOriginalPreview(null)}
        >
          <div
            className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl p-3 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {labels.preview}
              </h3>

              <button
                type="button"
                onClick={() => setOriginalPreview(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-white"
              >
                ✕
              </button>
            </div>

            {originalPreview.type === 'image' ? (
              <img
                src={originalPreview.url}
                alt=""
                className="w-full max-h-[75vh] object-contain rounded-xl bg-black"
              />
            ) : (
              <iframe
                src={originalPreview.url}
                title={labels.preview}
                className="w-full h-[70vh] rounded-xl bg-white"
              />
            )}
          </div>
        </div>
      )}

      
      {/* CUSTOMER ADDITIONAL DOCUMENTS */}
      <div className="p-3 rounded-xl bg-slate-950/70 border border-cyan-800/60 space-y-3">

        <button
          type="button"
          onClick={() => setAdditionalDocsOpen((prev: boolean) => !prev)}
          className="w-full flex justify-between items-center gap-3 text-left"
        >
          <span className="font-bold text-cyan-300 text-xs flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              📎
            </span>

            {labels.additional} ({docs.length}/10)
          </span>

          <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-300">
            {additionalDocsOpen ? '−' : '+'}
          </span>
        </button>

        {additionalDocsOpen && (
          <div className="space-y-3 pt-2 border-t border-slate-800">

            <button
              type="button"
              disabled={additionalUploading || docs.length >= 10}
              onClick={() => setShowAdditionalSource(true)}
              className="w-full py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-xs disabled:opacity-50"
            >
              {additionalUploading ? labels.uploading : `+ ${labels.upload}`}
            </button>

            {docs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-3">
                {labels.noAdditional}
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">

                {docs.map((doc: any, i: number) => {
                  const url = getDocUrl(doc);
                  const type = getDocType(doc, url);

                  return (
                    <button
                      type="button"
                      key={i}
                      disabled={!url}
                      onClick={() => setAdditionalPreview(doc)}
                      className="aspect-square rounded-xl overflow-hidden border border-slate-700 bg-slate-900 flex items-center justify-center hover:border-cyan-400 transition-all active:scale-95 disabled:opacity-40"
                    >
                      {url && type === 'image' ? (
                        <img
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1">
                          <span className="text-3xl">📄</span>
                          <span className="text-[9px] text-cyan-300">
                            {labels.file}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}

              </div>
            )}

          </div>
        )}
      </div>


      {/* ADDITIONAL DOCUMENT SOURCE MODAL */}
      {showAdditionalSource && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3">

            <h3 className="font-bold text-white">
              {labels.uploadTitle}
            </h3>

            <button
              type="button"
              onClick={() => setShowAdditionalVault(true)}
              className="w-full p-3 rounded-xl bg-slate-800 text-cyan-300 font-bold text-sm"
            >
              {labels.vault}
            </button>

            <label className="block w-full p-3 rounded-xl bg-slate-800 text-center text-cyan-300 font-bold text-sm cursor-pointer">
              {labels.gallery}

              <input
                type="file"
                multiple
                accept="image/*,.pdf"
                className="hidden"
                disabled={additionalUploading}
                onChange={handleAdditionalGalleryUpload}
              />
            </label>

            <button
              type="button"
              onClick={() => setShowAdditionalSource(false)}
              className="w-full p-2 text-slate-400 text-sm"
            >
              {labels.cancel}
            </button>

          </div>
        </div>
      )}

      {/* VAULT DOCUMENT SELECT MODAL */}
      {showAdditionalVault && (
        <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm max-h-[80vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3">

            <h3 className="font-bold text-white">
              {labels.vaultTitle}
            </h3>

            {vault.length === 0 ? (
              <p className="text-slate-400 text-xs">
                {labels.noVault}
              </p>
            ) : (
              vault.map((doc: any, i: number) => (
                <button
                  type="button"
                  key={i}
                  disabled={additionalUploading}
                  onClick={() => handleAdditionalVaultUpload(doc)}
                  className="w-full text-left p-3 rounded-lg bg-slate-800 text-sm text-white"
                >
                  📄 {doc.name || doc.fileName || `${labels.document} ${i + 1}`}
                </button>
              ))
            )}

            <button
              type="button"
              onClick={() => setShowAdditionalVault(false)}
              className="w-full p-2 text-slate-400 text-sm"
            >
              {labels.back}
            </button>

          </div>
        </div>
      )}

      {/* ADDITIONAL DOCUMENT PREVIEW */}
      {additionalPreview && (
        <div className="fixed inset-0 z-[120] bg-black/90 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-3">

            {getDocType(
              additionalPreview,
              getDocUrl(additionalPreview)
            ) === 'image' ? (
              <img
                src={getDocUrl(additionalPreview)}
                alt=""
                className="w-full max-h-[65vh] object-contain rounded-lg"
              />
            ) : (
              <iframe
                src={getDocUrl(additionalPreview)}
                title={labels.preview}
                className="w-full h-[65vh] rounded-lg bg-white"
              />
            )}

            <div className="flex gap-2">

              <button
                type="button"
                onClick={() => setAdditionalPreview(null)}
                className="flex-1 p-2 rounded-lg bg-slate-700 text-white"
              >
                {labels.close}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(labels.removeConfirm)) {
                    handleDeleteAdditionalDoc(additionalPreview);
                  }
                }}
                className="flex-1 p-2 rounded-lg bg-rose-700 text-white"
              >
                {labels.delete}
              </button>

            </div>
          </div>
        </div>
      )}

    </>
  );
})()}


                        <div className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5">
                          <span className="text-slate-400 font-medium shrink-0">
                            {lang === 'en' ? 'Current Status' : lang === 'hi' ? 'वर्तमान स्थिति' : 'सध्याची स्थिती'}
                          </span>
                          <span className="text-amber-300 font-bold text-right">
                            {payStatus}
                          </span>
                        </div>
                        {(() => {
                          const activeOrder: any =
                            (Array.isArray(orders)
                              ? orders.find(
                                  (o: any) =>
                                    String(o?.id) === String(selectedOrder?.id) ||
                                    (o?.req_code && o?.req_code === selectedOrder?.req_code)
                                )
                              : null) || selectedOrder;

                          const activeLang: 'en' | 'hi' | 'mr' =
                            lang === 'en' || lang === 'hi' || lang === 'mr' ? lang : 'en';

                          const rawDocs =
                            (Array.isArray(activeOrder?.admin_delivery_docs) && activeOrder.admin_delivery_docs.length > 0
                              ? activeOrder.admin_delivery_docs
                              : null) ||
                            (Array.isArray(activeOrder?.details?.adminDeliveryDocs) &&
                            activeOrder.details.adminDeliveryDocs.length > 0
                              ? activeOrder.details.adminDeliveryDocs
                              : null) ||
                            [];

                          const docs = rawDocs.filter((d: any) => Boolean(d?.url));

                          const labels = {
                            en: {
                              title: 'Admin Form Delivery',
                              empty: 'No document uploaded yet.',
                              doc: 'Document',
                              view: 'View Document',
                              download: 'Download Document',
                            },
                            hi: {
                              title: 'एडमिन फॉर्म डिलीवरी',
                              empty: 'अभी तक कोई दस्तावेज़ अपलोड नहीं हुआ है।',
                              doc: 'दस्तावेज़',
                              view: 'दस्तावेज़ देखें',
                              download: 'दस्तावेज़ डाउनलोड',
                            },
                            mr: {
                              title: 'अ‍ॅडमिन फॉर्म डिलिव्हरी',
                              empty: 'अजून कोणताही दस्तऐवज अपलोड झालेला नाही.',
                              doc: 'कागदपत्र',
                              view: 'कागदपत्र पहा',
                              download: 'कागदपत्र डाउनलोड',
                            },
                          }[activeLang];

                          return (
                            <div className="mt-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                              <div className="font-bold text-cyan-300">{labels.title}</div>
                              {docs.length === 0 ? (
                                <div className="text-slate-400 italic">{labels.empty}</div>
                              ) : (
                                docs.map((doc: any, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between gap-2 bg-slate-900/80 px-2.5 py-1.5 rounded-lg"
                                  >
                                    
                                    <div className="flex items-center justify-end gap-2 shrink-0 w-full">

  {/* VIEW DOCUMENT */}
  <a
    href={doc.url}
    target="_blank"
    rel="noreferrer"
    className="flex-1 min-w-0 h-[48px] inline-flex items-center justify-center gap-1.5 px-2 rounded-xl text-[11px] font-extrabold !text-white bg-gradient-to-r from-cyan-500 to-blue-600 border border-cyan-300 shadow-md shadow-blue-500/20 hover:brightness-110 active:scale-95 transition-all duration-200 whitespace-nowrap"
  >
    <span className="w-5 h-5 inline-flex items-center justify-center text-base shrink-0">👁️</span>
    <span>{labels.view}</span>
  </a>

  {/* DOWNLOAD DOCUMENT */}
  <button
    type="button"
    onClick={async () => {
      try {
        const res = await fetch(doc.url);
        if (!res.ok) throw new Error('Fetch failed');

        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = doc?.name || `document-${idx + 1}`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      } catch {
        window.open(doc.url, '_blank', 'noopener,noreferrer');
      }
    }}
    className="flex-1 min-w-0 h-[48px] inline-flex items-center justify-center gap-1.5 px-2 rounded-xl text-[11px] font-extrabold !text-white bg-gradient-to-r from-emerald-500 to-teal-600 border border-emerald-300 shadow-md shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
  >
    <span className="w-5 h-5 inline-flex items-center justify-center text-base shrink-0">📥</span>
    <span>{labels.download}</span>
  </button>

</div>
                                  </div>
                                ))
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {activeTab === 'my_orders' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-full mb-2">
                  <input
                    type="text"
                    value={myAppSearch}
                    onChange={(e) => setMyAppSearch(e.target.value)}
                    placeholder={
                      lang === 'en'
                        ? 'Search by Request ID or Service...'
                        : lang === 'hi'
                        ? 'आवेदन आईडी या सेवा खोजें...'
                        : 'अर्ज आयडी किंवा सेवा शोधा...'
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>
                {orders.length === 0 ? (
                  <div className="col-span-full py-16 text-center text-slate-400 text-xs">{t[lang].noOrders}</div>
                ) : (
                  orders
  .filter((item: any) => {
    const q = myAppSearch.trim().toLowerCase();
    if (!q) return true;
    const reqId = String(item?.req_code ?? item?.requestCode ?? item?.id ?? '').toLowerCase();
    const formName = String(item?.service_name ?? item?.serviceName ?? '').toLowerCase();
    return reqId.includes(q) || formName.includes(q);
  })
  .map((ord: any) => {
                    const displayCode = ord.req_code || ord.requestCode || ord.id;

                    let currentStatus = ord.status || 'Pending';
if (currentStatus === 'Payment Successful' || currentStatus === 'Submitted') {
  currentStatus = 'Pending';
}
                    if (typeof window !== 'undefined') {
                      try {
                        const adminList = JSON.parse(localStorage.getItem('AIRAVAT_ALL_APPLICATIONS') || '[]');
                        const match = adminList.find((adm: any) => 
                          (adm.serviceName && adm.serviceName === (ord.serviceName || ord.service_name)) ||
                          (adm.utr && ord.utr && adm.utr === ord.utr) ||
                          String(adm.id) === String(displayCode)
                        );
                        if (match && match.status) {
                          currentStatus = match.status;
                        } else {
                          const directSave = localStorage.getItem(`STATUS_${ord.id}`) || 
                                             localStorage.getItem(`STATUS_${displayCode}`);
                          if (directSave) currentStatus = directSave;
                        }
                      } catch (e) {}
                    }

                    const badgeStyle = 
                      currentStatus === 'Completed' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                      currentStatus === 'In Progress' ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' :
                      currentStatus === 'Rejected' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                      'bg-amber-500/20 text-amber-300 border-amber-500/30';

                    const barStyle = 
                      currentStatus === 'Rejected' ? 'bg-rose-500 w-full' :
                      currentStatus === 'Completed' ? 'bg-emerald-400 w-full' :
                      currentStatus === 'In Progress' ? 'bg-cyan-400 w-3/5' :
                      'bg-amber-400 w-1/4';

                    return (
                      <div
                        key={ord.id}
                        onClick={() => {
                          setSelectedOrder({ ...ord, status: currentStatus });
                          setActiveTab('track');
                        }}
                        className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500 cursor-pointer space-y-2.5 transition-all shadow-sm"
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-mono text-xs font-bold text-cyan-400">
  Request #{ord.req_code || ord.requestCode || ord.id}
</span>
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${badgeStyle}`}>
                            {currentStatus}
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-100">
                          {ord.serviceName || ord.service_name || 'Service Form'}
                        </h3>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-300 ${barStyle}`} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
        
            

        {/* Multi-Step Service Modal (Steps 1 to 4) */}
        {/* Clean Zero-Error Profile Tab */}
      {/* Clean In-Page Profile Tab (Keeps Bottom 3 Buttons Visible) */}
      {/* Live Payment Receipts Tab */}
      {activeTab === 'receipts' && (
        <div className="min-h-screen bg-[#020617] pb-36 pt-1 max-w-md mx-auto px-2 space-y-4 text-white animate-fade-in">
          {/* Top Header */}
          <div className="bg-slate-900/90 border border-slate-800 px-4 py-3 rounded-2xl flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-200 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer transition-all"
              >
                ←
              </button>
              <h2 className="text-sm font-black text-white">
                {lang === 'mr' ? 'पेमेंट पावत्या (Receipts)' : lang === 'hi' ? 'भुगतान रसीदें (Receipts)' : 'Payment Receipts'}
              </h2>
            </div>
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full font-bold">
              {(orders || []).length} {lang === 'mr' ? 'पावत्या' : 'Receipts'}
            </span>
          </div>

          {/* Live Receipts List */}
          <div className="space-y-4 px-1">
            {(!orders || orders.length === 0) ? (
              <div className="p-8 rounded-2xl bg-slate-900/70 border border-slate-800 text-center space-y-2">
                <div className="text-3xl">🧾</div>
                <p className="text-xs font-bold text-slate-300">
                  {lang === 'mr' ? 'अजून कोणतीही पेमेंट पावती उपलब्ध नाही.' : lang === 'hi' ? 'अभी तक कोई भुगतान रसीद उपलब्ध नहीं है।' : 'No payment receipts found yet.'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {lang === 'mr' ? 'नवीन अर्ज व पेमेंट केल्यावर अधिकृत पावती येथे लाईव्ह दिसेल.' : 'Your official payment receipt will appear live here after submitting an application.'}
                </p>
              </div>
            ) : (
              orders.map((ord: any) => {
                const reqId = ord.req_code || ord.requestCode || ord.id || 'ARV-2026-101';
                const appName = ord.applicant_name || ord.applicantName || customUserName || 'Citizen';
                const appMobile = ord.mobile || ord.phone || '-';
                const srvName = ord.serviceName || ord.service_name || 'Service Form';
                const genderCat = `${ord.gender || 'Male'} (${ord.category || 'Open'})`;
                const utrNo = ord.utr || ord.utr_number || ord.txnId || '-';
                const parseFee = (v: any) => Number(String(v ?? 0).replace(/[^0-9]/g, '')) || 0;
                const totalPaid = parseFee(ord.total_fee ?? ord.totalFee ?? ord.amount ?? 0);
                const srvFee = parseFee(ord.service_fee ?? ord.serviceFee ?? ord.airavat_fee ?? 0);
                const rawGovtFee = parseFee(ord.govt_fee ?? ord.govtFee ?? 0);
                const govtFee = rawGovtFee > 0 ? rawGovtFee : Math.max(0, totalPaid - srvFee);
                const subDate = ord.created_at
                  ? new Date(ord.created_at).toLocaleString('en-IN')
                  : ord.createdAt || new Date().toLocaleString('en-IN');

                return (
                  <div key={ord.id || reqId} className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-3 shadow-xl">
                    {/* Live White Official Receipt Card */}
                    <div className="bg-white text-slate-900 rounded-xl p-4 shadow-md space-y-2.5">
                      <div className="border-b border-slate-200 pb-2">
                        <h3 className="text-sky-600 font-black text-sm tracking-wide">AIRAVAT SEVA</h3>
                        <p className="text-[10px] text-slate-400 font-medium">AIRAVAT SEVA - Official Receipt</p>
                      </div>

                      <div className="text-[11px] space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Application ID:</span>
                          <span className="font-bold text-slate-800 font-mono">{reqId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Applicant Name:</span>
                          <span className="font-bold text-slate-800">{appName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Mobile Number:</span>
                          <span className="font-bold text-slate-800 font-mono">{appMobile}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Service:</span>
                          <span className="font-bold text-slate-800 text-right max-w-[180px]">{srvName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Gender & Category:</span>
                          <span className="font-bold text-slate-800">{genderCat}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">12 Digit UTR:</span>
                          <span className="font-bold text-slate-800 font-mono">{utrNo}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Govt Fee:</span>
                          <span className="font-bold text-slate-800">Rs. {govtFee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">AIRAVAT Fee:</span>
                          <span className="font-bold text-slate-800">Rs. {srvFee}</span>
                        </div>
                      </div>

                      <div className="border-t-2 border-slate-700 pt-2 flex justify-between items-center">
                        <span className="text-xs font-extrabold text-slate-900">Total Paid:</span>
                        <span className="text-xs font-black text-emerald-600">Rs. {totalPaid}</span>
                      </div>

                      <div className="flex justify-between text-[10px] pt-0.5">
                        <span className="text-slate-400">Submission Date:</span>
                        <span className="font-bold text-slate-700">{subDate}</span>
                      </div>

                      <p className="text-[9px] text-slate-400 text-center pt-2 border-t border-slate-100">
                        This is an official digital receipt. No signature required.
                      </p>
                    </div>

                    {/* Download Official Receipt Button */}
                    <button
                      type="button"
                      onClick={() =>
                        downloadHtmlReceipt({
                          id: reqId,
                          applicantName: appName,
                          mobile: appMobile,
                          serviceName: srvName,
                          gender: ord.gender || 'Male',
                          category: ord.category || 'Open',
                          govtFee: govtFee,
                          serviceFee: srvFee,
                          totalFee: totalPaid,
                          utr: utrNo,
                          createdAt: subDate
                        })
                      }
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow cursor-pointer transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>📥</span>
                      <span>
                        {lang === 'en'
                          ? 'Download Official Receipt'
                          : lang === 'hi'
                          ? 'अधिकृत रसीद डाउनलोड करें'
                          : 'अधिकृत पावती डाउनलोड करा'}
                      </span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
      
      {isProfileModalOpen && (
        <div
          onClick={() => { setIsProfileModalOpen(false); setIsMenuOpen(true); }}
          className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full h-[85vh] flex flex-col overflow-hidden shadow-2xl text-white touch-auto"
          >
            {/* Clean Header */}
            <div className="flex justify-between items-center px-5 py-4 border-b border-slate-800 bg-slate-950/60 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h2 className="text-sm font-bold text-white">
                  {lang === 'mr' ? 'माझे संपूर्ण प्रोफाईल' : lang === 'hi' ? 'मेरी संपूर्ण प्रोफ़ाइल' : 'Complete Citizen Profile'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => { setIsProfileModalOpen(false); setIsMenuOpen(true); }}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl transition font-semibold cursor-pointer"
              >
                {lang === 'mr' ? '← मागे' : lang === 'hi' ? '← वापस' : '← Back'}
              </button>
            </div>

            {/* Scrollable Form Area */}
         <div style={{ WebkitOverflowScrolling: 'touch' }} className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 space-y-4 pb-12">
            {/* 1. Photo & Identity Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800 shadow-xl flex items-center gap-4">
              <div className="relative group">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-500/50 bg-slate-950 flex items-center justify-center shadow-inner">
                  {typeof window !== 'undefined' && (localStorage.getItem(`airavat_avatar_url_${(sessionUser?.email || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase()}`) || localStorage.getItem(`airavat_avatar_${sessionUser?.email}`)) ? (
                    <img 
                      src={localStorage.getItem(`airavat_avatar_url_${(sessionUser?.email || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase()}`) || localStorage.getItem(`airavat_avatar_${sessionUser?.email}`) || ''} 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-2xl text-cyan-400 font-bold">👤</span>
                  )}
                </div>
                <label className="absolute -bottom-1 -right-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 p-1.5 rounded-full cursor-pointer shadow-md transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        alert(lang === 'mr' ? 'फोटो 5MB पेक्षा लहान असावा!' : 'Photo must be under 5MB!');
                        return;
                      }
                      const cleanEm = (sessionUser?.email || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase();
                      const compressedBase64 = await compressImageFile(file);
                      const cloudAvatarUrl = (await uploadToSupabaseStorage(compressedBase64, 'avatars', 'airavat_docs')) || compressedBase64;

                      if (cleanEm) {
                        localStorage.setItem(`airavat_avatar_url_${cleanEm}`, cloudAvatarUrl);
                        localStorage.setItem(`airavat_avatar_${sessionUser?.email}`, cloudAvatarUrl);
                        const { error: avErr } = await (supabase as any)
                          .from('profiles')
                          .upsert({ email: cleanEm, avatar_url: cloudAvatarUrl, updated_at: new Date().toISOString() }, { onConflict: 'email' });
                        if (avErr) {
                          console.error('Avatar DB sync error:', avErr);
                        }
                      }
                      setIsProfileModalOpen(false);
                      setTimeout(() => setIsProfileModalOpen(true), 10);
                    }}
                    className="hidden"
                  />
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </label>
              </div>

              <div className="overflow-hidden">
                <h3 className="text-base font-bold text-white truncate">
                  {typeof window !== 'undefined' ? localStorage.getItem(`airavat_fullName_${sessionUser?.email}`) || (lang === 'mr' ? 'नागरिक / अर्जदार' : 'Citizen Member') : 'Citizen Member'}
                </h3>
                <p className="text-xs text-slate-400 font-mono truncate">{sessionUser?.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {lang === 'mr' ? 'सत्यापित अर्जदार प्रोफाईल' : 'Verified Applicant Profile'}
                </span>
              </div>
            </div>

            {/* Comprehensive 15-Point Form with Supabase Realtime Sync */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.target as any;
                const rawMail = sessionUser?.email || (typeof window !== 'undefined' ? localStorage.getItem('airavat_user_email') || '' : '');
                const userMail = rawMail.trim().toLowerCase();
                if (!userMail) return;

                const savedAvatar =
                  (typeof window !== 'undefined' &&
                    (localStorage.getItem(`airavat_avatar_url_${userMail}`) || localStorage.getItem(`airavat_avatar_${rawMail}`))) ||
                  '';

                const profPayload: any = {
                  email: userMail,
                  full_name: form.fullName?.value || '',
                  father_name: form.fatherName?.value || '',
                  mother_name: form.motherName?.value || '',
                  dob: form.dob?.value || '',
                  gender: form.gender?.value || 'Male',
                  mobile: form.mobile?.value || '',
                  alt_mobile: form.altMobile?.value || '',
                  aadhaar_no: form.aadhaarNo?.value ? 'MASKED' : '',
                  pan_no: form.panNo?.value || '',
                  category: form.category?.value || 'Open / General',
                  caste_name: form.casteName?.value || '',
                  annual_income: form.annualIncome?.value || '',
                  address: form.address?.value || '',
                  taluka: form.taluka?.value || '',
                  district: form.district?.value || '',
                  pincode: form.pincode?.value || '',
                  state: form.state?.value || 'Maharashtra',
                  avatar_url: savedAvatar,
                  updated_at: new Date().toISOString()
                };

                // 1. Per-Gmail LocalStorage Backup
                Object.entries(profPayload).forEach(([k, v]) => {
                  localStorage.setItem(`airavat_${k}_${userMail}`, String(v || ''));
                  localStorage.setItem(`airavat_${k}_${rawMail}`, String(v || ''));
                });
                localStorage.setItem(`airavat_fullName_${rawMail}`, profPayload.full_name);
                localStorage.setItem(`airavat_fatherName_${rawMail}`, profPayload.father_name);
                localStorage.setItem(`airavat_motherName_${rawMail}`, profPayload.mother_name);
                localStorage.setItem(`airavat_panNo_${rawMail}`, profPayload.pan_no);
                localStorage.setItem(`airavat_casteName_${rawMail}`, profPayload.caste_name);
                localStorage.setItem(`airavat_annualIncome_${rawMail}`, profPayload.annual_income);

                // 2. Save directly to Supabase profiles table
                try {
                  if (typeof supabase !== 'undefined' && supabase) {
                    const { error: profErr } = await (supabase as any)
                      .from('profiles')
                      .upsert(profPayload, { onConflict: 'email' });

                    if (profErr) {
                      console.error('Supabase profile sync error:', profErr);
                      alert('⚠️ Database Sync Warning: ' + profErr.message);
                    }
                  }
                } catch (err: any) {
                  console.error('Supabase profile sync error:', err);
                }

                alert(
  lang === 'mr'
    ? 'माहिती सुरक्षित सेव्ह व ॲडमिनकडे सिंक झाली!'
    : lang === 'hi'
    ? 'जानकारी सुरक्षित रूप से सेव और एडमिन डेस्क के साथ सिंक हो गई!'
    : 'Profile saved and synced with Admin desk!'
);
              }}
              className="space-y-4"
            >
              {/* Section 1: Basic & Family Info (Points 1 to 5) */}
              <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                  1. {lang === 'mr' ? 'वैयक्तिक व कौटुंबिक माहिती' : 'Personal & Family Details'}
                </span>

                {/* Point 1: Full Name */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">
                    1. {lang === 'mr' ? 'पूर्ण नाव (आधार किंवा मार्कशीट प्रमाणे):' : 'Full Name (As per Govt ID):'}
                  </label>
                  <input
                    name="fullName"
                    type="text"
                    defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_fullName_${sessionUser?.email}`) || '' : ''}
                    placeholder={lang === 'mr' ? 'नाव आडनाव...' : 'Enter your full name...'}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    required
                  />
                </div>

                {/* Points 2 & 3: Father & Mother Name */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      2. {lang === 'mr' ? 'वडिलांचे नाव:' : "Father's Name:"}
                    </label>
                    <input
                      name="fatherName"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_fatherName_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'वडिलांचे पूर्ण नाव' : "Father's full name"}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      3. {lang === 'mr' ? 'आईचे नाव:' : "Mother's Name:"}
                    </label>
                    <input
                      name="motherName"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_motherName_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'आईचे नाव' : "Mother's full name"}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Points 4 & 5: DOB & Gender */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      4. {lang === 'mr' ? 'जन्मतारीख (DOB):' : 'Date of Birth:'}
                    </label>
                    <input
                      name="dob"
                      type="date"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_dob_${sessionUser?.email}`) || '' : ''}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      5. {lang === 'mr' ? 'लिंग (Gender):' : 'Gender:'}
                    </label>
                    <select
                      name="gender"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_gender_${sessionUser?.email}`) || 'Male' : 'Male'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="Male">{lang === 'mr' ? 'पुरुष (Male)' : 'Male'}</option>
                      <option value="Female">{lang === 'mr' ? 'स्त्री (Female)' : 'Female'}</option>
                      <option value="Other">{lang === 'mr' ? 'इतर (Other)' : 'Other'}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Contact & Official IDs (Points 6 to 10) */}
              <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                  2. {lang === 'mr' ? 'संपर्क व अधिकृत ओळखपत्रे' : 'Contact & Official ID Proofs'}
                </span>

                {/* Points 6 & 7: Mobile & Alt Mobile */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      6. {lang === 'mr' ? 'मोबाईल नंबर:' : 'Primary Mobile:'}
                    </label>
                    <input
                      name="mobile"
                      type="tel"
                      maxLength={10}
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_mobile_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? '१०-अंकी मोबाईल' : '10-digit primary'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      7. {lang === 'mr' ? 'पर्यायी मोबाईल:' : 'Alt Mobile / WhatsApp:'}
                    </label>
                    <input
                      name="altMobile"
                      type="tel"
                      maxLength={10}
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_altMobile_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'व्हॉट्सॲप नंबर' : 'WhatsApp number'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Point 8: Email */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">
                    8. {lang === 'mr' ? 'नोंदणीकृत ईमेल:' : 'Registered Email:'}
                  </label>
                  <input
                    name="emailId"
                    type="email"
                    defaultValue={sessionUser?.email || ''}
                    readOnly
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400 font-mono"
                  />
                </div>

                {/* Points 9 & 10: Aadhaar & PAN Card */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      9. {lang === 'mr' ? 'आधार कार्ड नंबर:' : 'Aadhaar Card No:'}
                    </label>
                    <input
                      name="aadhaarNo"
                      type="password"
                      maxLength={12}
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_aadhaarNo_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? '१२-अंकी क्रमांक' : '12-digit number'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400 tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      10. {lang === 'mr' ? 'पॅन कार्ड नंबर:' : 'PAN Card No:'}
                    </label>
                    <input
                      name="panNo"
                      type="text"
                      maxLength={10}
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_panNo_${sessionUser?.email}`) || '' : ''}
                      placeholder="ABCDE1234F"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>
              {/* Section 3: Caste, Income & Address (Points 11 to 15) */}
              <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block">
                  3. {lang === 'mr' ? 'प्रवर्ग, उत्पन्न व पत्ता' : 'Category, Income & Address'}
                </span>

                {/* Points 11 & 12: Category & Caste Name */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      11. {lang === 'mr' ? 'प्रवर्ग (Category):' : 'Category:'}
                    </label>
                    <select
                      name="category"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_category_${sessionUser?.email}`) || 'Open / General' : 'Open / General'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="Open / General">Open / General</option>
                      <option value="OBC">OBC</option>
                      <option value="EWS">EWS</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="VJNT">VJNT / NT</option>
                      <option value="SBC">SBC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 font-semibold">
                      12. {lang === 'mr' ? 'जात / पोटजात:' : 'Caste / Sub-Caste:'}
                    </label>
                    <input
                      name="casteName"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_casteName_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'आपली जात लिहा' : 'Enter caste / sub-caste'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Point 13: Annual Family Income */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">
                    13. {lang === 'mr' ? 'वार्षिक उत्पन्न (दाखल्याप्रमाणे ₹):' : 'Annual Income (₹):'}
                  </label>
                  <input
                    name="annualIncome"
                    type="number"
                    defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_annualIncome_${sessionUser?.email}`) || '' : ''}
                    placeholder={lang === 'mr' ? 'उदा. ५००००' : 'e.g. 50000'}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Point 14: Permanent Address */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">
                    14. {lang === 'mr' ? 'कायमचा पत्ता (घर क्र., रस्ता, गाव):' : 'Permanent Address:'}
                  </label>
                  <textarea
                    name="address"
                    rows={2}
                    defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_address_${sessionUser?.email}`) || '' : ''}
                    placeholder={lang === 'mr' ? 'घर क्र., गल्ली, पोस्ट...' : 'House No., Street, Village...'}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Point 15: Taluka, District, Pincode & State */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">
                    15. {lang === 'mr' ? 'तालुका, जिल्हा, पिनकोड व राज्य:' : 'Taluka, District, Pincode & State:'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      name="taluka"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_taluka_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'तालुका' : 'Taluka'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      name="district"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_district_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'जिल्हा' : 'District'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      name="pincode"
                      type="text"
                      maxLength={6}
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_pincode_${sessionUser?.email}`) || '' : ''}
                      placeholder={lang === 'mr' ? 'पिनकोड' : 'PIN Code'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                    <input
                      name="state"
                      type="text"
                      defaultValue={typeof window !== 'undefined' ? localStorage.getItem(`airavat_state_${sessionUser?.email}`) || 'Maharashtra' : 'Maharashtra'}
                      placeholder={lang === 'mr' ? 'राज्य' : 'State'}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

            

              {/* Action Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  {lang === 'mr' ? 'रद्द करा' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-2 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-500/20 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <span>{lang === 'mr' ? 'सर्व माहिती सेव्ह करा' : 'Save Complete Profile'}</span>
                </button>
              </div>
            </form>
          </div>
          </div>
          </div>
      )}
        {selectedServicePreview && (
          <div className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 pb-24 sm:p-5">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-lg max-h-[82vh] overflow-y-auto rounded-2xl p-5 space-y-4 text-white shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h3 className="font-bold text-base text-cyan-400">{activeSrv.name}</h3>
                <button
                  type="button"
                  onClick={handleCancelWithConfirm}
                  className="text-slate-400 hover:text-white px-2 py-1 text-sm bg-slate-800 rounded-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {formStep === 1 && (
                <div className="space-y-4">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl mb-3 text-left">
                    {feeFlowStep === 'gender' && (
                      <div>
                        <span className="text-[11px] font-bold text-cyan-400 block mb-2">
                          {language === 'en' ? 'Select Your Gender:' : language === 'hi' ? 'अपना लिंग चुनें:' : 'आपले लिंग निवडा:'}
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { k: 'male', mr: 'मुले (Male)', hi: 'पुरुष (Male)', en: 'Male' },
                            { k: 'female', mr: 'मुली (Female)', hi: 'महिला (Female)', en: 'Female' },
                            { k: 'other', mr: 'इतर (Other)', hi: 'अन्य (Other)', en: 'Other' }
                          ].map((g) => (
                            <button
                              key={g.k}
                              type="button"
                              onClick={() => {
                                setSelectedGender(g.k as any);
                                setFeeFlowStep('category');
                              }}
                              className="py-2.5 px-2 bg-slate-950 border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                            >
                              {g[language] || g.mr}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {feeFlowStep === 'category' && (
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[11px] font-bold text-cyan-400">
                            {language === 'en' ? 'Select Your Category:' : language === 'hi' ? 'अपना वर्ग (Category) चुनें:' : 'आपला प्रवर्ग (Category) निवडा:'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setFeeFlowStep('gender')}
                            className="text-[10px] text-slate-400 hover:text-cyan-400 flex items-center gap-1 cursor-pointer"
                          >
                            ⟲ {language === 'en' ? 'Change Gender' : 'लिंग बदला'}
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { k: 'open', label: 'Open / Gen' },
                            { k: 'obc', label: 'OBC / VJNT' },
                            { k: 'ews', label: 'EWS' },
                            { k: 'sc', label: 'SC' },
                            { k: 'st', label: 'ST' },
                            { k: 'pwd', label: 'PwD / दिव्यांग' }
                          ].map((cat) => (
                            <button
                              key={cat.k}
                              type="button"
                              onClick={() => {
                                setSelectedCategoryKey(cat.k);
                                setFeeFlowStep('ready');
                              }}
                              className="py-2 px-1.5 bg-slate-950 border border-slate-700 hover:border-cyan-400 text-xs font-semibold text-white rounded-xl transition-all cursor-pointer"
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {feeFlowStep === 'ready' && (
                      <div>
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800 mb-2">
                          <span className="text-xs text-slate-300 font-semibold">
                            {selectedGender === 'female' ? (language === 'en' ? 'Female' : 'मुली') : (language === 'en' ? 'Male' : 'मुले')} • {selectedCategoryKey.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            onClick={() => setFeeFlowStep('gender')}
                            className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                            title="Change Gender / Category"
                          >
                            ⟲ {language === 'en' ? 'Change' : 'बदला'}
                          </button>
                        </div>
                        <div className="text-xs text-slate-300 space-y-1">
                          <div className="flex justify-between">
                            <span>{language === 'en' ? 'Govt Fee:' : language === 'hi' ? 'सरकारी शुल्क:' : 'शासकीय फी:'}</span>
                            <span className="font-bold text-white">₹{getDynamicGovtFee()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>{language === 'en' ? 'AIRAVAT Service Fee:' : language === 'hi' ? 'AIRAVAT शुल्क:' : 'आपली फी:'}</span>
                            <span className="font-bold text-cyan-400">₹{activeAiravatFee}</span>
                          </div>
                          <div className="flex justify-between pt-1 border-t border-slate-800 text-sm font-black text-emerald-400">
                            <span>{language === 'en' ? 'Total Pay:' : language === 'hi' ? 'कुल शुल्क:' : 'एकूण फी:'}</span>
                            <span>₹{activeTotalFee}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl mb-3 text-left flex justify-between items-center">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {language === 'en' ? 'SERVICE DURATION:' : language === 'hi' ? 'सेवा अवधि:' : 'कालावधी:'}
                    </span>
                    <span className="text-xs font-bold text-amber-400">
                      ⏱ {(selectedService?.duration?.[language]) || (selectedService?.duration?.mr) || (language === 'en' ? '1 to 2 Days' : language === 'hi' ? '1 से 2 दिन' : '1 ते 2 दिवस')}
                    </span>
                  </div>

                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl mb-3 text-left">
                    <span className="text-[11px] font-bold text-amber-300 block mb-1">
                      ⚠️ {language === 'en' ? 'Mandatory Instructions:' : language === 'hi' ? 'अनिवार्य निर्देश:' : 'महत्त्वाच्या सूचना:'}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {language === 'en'
                        ? 'Clear photo and signature required under 500 KB. Keep mobile phone active for OTP verification during processing.'
                        : language === 'hi'
                        ? 'फोटो और हस्ताक्षर 500 KB के अंदर साफ होने चाहिए. फॉर्म भरते समय OTP के लिए मोबाइल पास रखें.'
                        : 'फोटो व सही मोबाईल कॅमेऱ्याने काढताना व्यवस्थित क्रॉप करून ५०० KB च्या आत ठेवा. OTP पडताळणीसाठी मोबाईल जवळ ठेवा.'}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-2xl mb-4 text-left">
                    <span className="text-[11px] font-bold text-slate-300 block mb-1.5 uppercase tracking-wider">
                      📋 {language === 'en' ? 'Required Documents for this Service:' : language === 'hi' ? 'इस सेवा के लिए आवश्यक दस्तावेज़:' : 'या सेवेसाठी लागणारी आवश्यक कागदपत्रे:'}
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                      {((selectedService?.docs?.[language]) || (selectedService?.docs?.mr) || []).map((docItem: string, idx: number) => (
                        <li key={idx} className="leading-relaxed">
                          <span className="text-slate-200">{docItem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        const msg =
                          (language || lang) === 'en'
                            ? 'Are you sure you want to cancel this application?'
                            : (language || lang) === 'hi'
                            ? 'क्या आप वाकई इस आवेदन को रद्द करना चाहते हैं?'
                            : 'तुम्हाला नक्की हा अर्ज रद्द करायचा आहे का?';
                        if (window.confirm(msg)) {
                          setSelectedServicePreview(null);
                        }
                      }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                    >
                      {language === 'en' ? 'Cancel' : language === 'hi' ? 'रद्द करें' : 'रद्द करा'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (feeFlowStep !== 'ready' || !selectedCategoryKey) {
                          alert(
                            language === 'en'
                              ? 'Please select your Gender & Category / Caste first!'
                              : language === 'hi'
                              ? 'कृपया पहले अपना लिंग और प्रवर्ग (Category) चुनें!'
                              : 'कृपया आधी लिंग आणि प्रवर्ग / जात (Category) निवडा!'
                          );
                          return;
                        }
                        setFormStep(2);
                      }}
                      className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow-lg cursor-pointer"
                    >
                      {language === 'en' ? 'Continue' : language === 'hi' ? 'जारी रखें' : 'पुढे सुरू ठेवा (Continue)'}
                    </button>
                  </div>
                </div>
              )}

              {formStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-cyan-400 font-bold">
                    <span>{fLang.step2Title}</span>
                    <span>Step 2 / 4</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">{fLang.nameLabel}</label>
                      <input
                        type="text"
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder={fLang.namePh}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">{fLang.mobLabel}</label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={custMobile}
                        onChange={(e) => setCustMobile(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder={fLang.mobPh}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setFormStep(1)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold cursor-pointer"
                    >
                      {fLang.backBtn}
                    </button>
                    <button
                      type="button"
                     onClick={() => {
  if (!custName.trim() || custMobile.trim().length !== 10) {
    return alert(
      (language || lang) === 'en'
        ? 'Please enter your full name and a valid 10-digit mobile number!'
        : (language || lang) === 'hi'
        ? 'कृपया पूरा नाम और 10 अंकों का मोबाइल नंबर दर्ज करें!'
        : 'कृपया पूर्ण नाव आणि 10-अंकी मोबाईल नंबर टाका!'
    );
  }

  try {
    const serviceKey = String(selectedServicePreview?.id || 'default');

    localStorage.setItem(
      `airavat_applicant_info_${serviceKey}`,
      JSON.stringify({
        name: custName.trim(),
        mobile: custMobile.trim()
      })
    );
  } catch (err) {
    console.error('APPLICANT_INFO_SAVE_ERROR:', err);
  }

  setFormStep(3);
}}
                      className="flex-2 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs rounded-xl font-bold cursor-pointer"
                    >
                      {lang === 'en' ? 'Select Documents (Step 3) →' : lang === 'hi' ? 'दस्तावेज़ चुनें (Step 3) →' : 'कागदपत्रे निवडा (Step 3) →'}
                    </button>
                  </div>
                </div>
              )}

              {formStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-cyan-400 font-bold">
                    <span>
  {language === 'en'
    ? 'Select Required Documents'
    : language === 'hi'
    ? 'आवश्यक दस्तावेज़ चुनें'
    : 'आवश्यक कागदपत्रे निवडा'}
</span>
                    <span>Step 3 / 4</span>
                  </div>

                  <div className="p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-2xl mb-3 text-left">
                    <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
                      📋 {language === 'en' ? 'DOCUMENTS REQUIRED FOR THIS SERVICE:' : language === 'hi' ? 'इस सेवा के लिए आवश्यक दस्तावेज़:' : 'या सेवेसाठी लागणारी आवश्यक कागदपत्रे:'}
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                      {((selectedService?.docs?.[language]) || (selectedService?.docs?.mr) || []).map((docItem: string, idx: number) => (
                        <li key={idx} className="leading-relaxed">
                          <span className="font-medium text-slate-200">{docItem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 p-3 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-2.5">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>{language === 'en' ? 'ATTACH DOCUMENTS:' : language === 'hi' ? 'दस्तावेज़ जोड़ें:' : 'कागदपत्रे जोडा:'}</span>
                      <span className="text-[10px] text-cyan-400 font-mono">
  {language === 'en'
    ? '(MAX 20 DOCS / 500 KB)'
    : language === 'hi'
    ? '(अधिकतम 20 दस्तावेज़ / 500 KB)'
    : '(जास्तीत जास्त 20 कागदपत्रे / 500 KB)'}
</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setShowVaultPicker(!showVaultPicker)}
                        className="p-2.5 rounded-xl bg-slate-900 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm"
                      >
                        <span>📁</span>
                        <span>{language === 'en' ? 'Pick from Vault' : language === 'hi' ? 'वॉल्ट से चुनें' : 'व्हॉल्टमधून निवडा'}</span>
                      </button>

                      <label htmlFor="gallery-upload" className="p-2.5 rounded-xl bg-slate-900 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-sm text-center">
                        <span>📤</span>
                        <span>{language === 'en' ? 'Upload from Gallery' : language === 'hi' ? 'गैलरी से अपलोड' : 'गॅलरीमधून अपलोड'}</span>
                      </label>
                      <input type="file" id="gallery-upload" multiple accept="image/*,application/pdf" className="hidden" onChange={handleGalleryUpload} />
                    </div>

                    {showVaultPicker && (
                      <div className="p-2.5 bg-slate-900 border border-cyan-500/30 rounded-xl">
                        <div className="flex justify-between items-center mb-1.5 pb-1 border-b border-slate-800">
                          <span className="text-[10px] font-bold text-cyan-400">
                            {language === 'en' ? 'Saved Vault Documents:' : 'व्हॉल्टमधील कागदपत्रे:'}
                          </span>
                          <button type="button" onClick={() => setShowVaultPicker(false)} className="text-xs text-slate-400">✕</button>
                        </div>
                        {vaultDocsForForm.length === 0 ? (
                          <p className="text-[10px] text-slate-500 italic">
                            {language === 'en' ? 'No docs found in vault.' : 'व्हॉल्टमध्ये कागदपत्रे नाहीत.'}
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {vaultDocsForForm.map((vd: any, idx: number) => {
                              const docName = vd.name || vd.fileName || vd.type || `Doc-${idx + 1}`;
                              const docUrl = vd.url || vd.data_url || '';
                              const isSelected = (selectedDocs || []).some(
                                (d: any) => (typeof d === 'string' ? d : d.name) === docName
                              );
                              return (
                                <div
                                  key={vd.id || `${docName}-${idx}`}
                                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                                    isSelected
                                      ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                                      : 'border-cyan-500/40 bg-slate-950 text-cyan-200'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedDocs((curr: any[]) => {
                                        const list = Array.isArray(curr) ? curr : [];
                                        if (isSelected) {
                                          return list.filter((d: any) => (typeof d === 'string' ? d : d.name) !== docName);
                                        }
                                        if (list.length >= 20) return list;
                                        return [...list, { name: docName, url: docUrl, type: vd.type || 'vault', source: 'vault' }];
                                      });
                                      setAttachedFilesList((curr) => {
                                        if (isSelected) return curr.filter((x) => x.name !== docName);
                                        if (curr.length >= 20) return curr;
                                        return [...curr, { name: docName, url: docUrl, source: 'vault' }];
                                      });
                                    }}
                                    className="cursor-pointer"
                                  >
                                    {isSelected ? '✓ ' : '+ '} {docName}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPreviewingVaultDoc(vd)}
                                    className="text-[10px] text-cyan-400 hover:underline ml-1 cursor-pointer"
                                    title="Preview"
                                  >
                                    👁️
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="w-full max-h-44 overflow-y-auto border border-slate-800 bg-slate-950/70 rounded-2xl p-2.5 my-2">
                      <div className="flex justify-between items-center mb-1.5 px-1">
                        <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider font-bold">
                          SELECTED DOCUMENTS: {(selectedDocs || []).length} / 20
                        </span>
                        {(selectedDocs || []).length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedDocs([])}
                            className="text-[10px] text-rose-400 hover:underline cursor-pointer"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      {(selectedDocs || []).length === 0 ? (
                        <div className="text-[11px] text-slate-500 py-3 text-center italic">
  {lang === 'en'
    ? 'No documents attached yet. Pick from Vault or Upload from Gallery.'
    : lang === 'hi'
    ? 'कोई दस्तावेज़ संलग्न नहीं है। Vault या Gallery से जोड़ें।'
    : 'कोणतेही डॉक्युमेंट जोडलेले नाही. Pick from Vault किंवा Upload from Gallery वरून ॲड करा.'}
</div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {(selectedDocs || []).map((docItem: any, docIdx: number) => {
                            const displayName = typeof docItem === 'string' ? docItem : docItem.name;
                            return (
                              <div
                                key={docIdx}
                                className="flex items-center justify-between p-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-xl text-xs shadow-sm transition-all"
                              >
                                <button
                                  type="button"
                                  onClick={() => handlePreviewSelectedDoc(docItem)}
                                  className="font-mono text-[11px] text-cyan-300 hover:text-cyan-200 hover:underline truncate max-w-[105px] text-left cursor-pointer flex items-center gap-1"
                                  title="क्लिक करून पाहा (Click to View)"
                                >
                                  <span>👁️</span>
                                  <span className="truncate">{displayName}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDoc(docItem)}
                                  className="w-5 h-5 rounded-full bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white flex items-center justify-center text-xs font-bold transition-all cursor-pointer shrink-0 ml-1"
                                  title="काढून टाका (Delete)"
                                >
                                  ✕
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setFormStep(2)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold cursor-pointer"
                    >
                      {fLang.backBtn}
                    </button>
                    <button
  type="button"
  onClick={() => {
    const docsArr = Array.isArray(selectedDocs) ? selectedDocs : [];
    const curLang = language || lang;

    if (docsArr.length === 0) {
      return alert(
        curLang === 'en'
          ? 'Please attach at least 1 document from Vault or Gallery!'
          : curLang === 'hi'
          ? 'कृपया आवेदन के लिए कम से कम 1 दस्तावेज़ वॉल्ट या गैलरी से जोड़ें!'
          : 'कृपया अर्जासाठी किमान १ कागदपत्र व्हॉल्ट किंवा गॅलरीमधून जोडा!'
      );
    }

    let photoCount = 0;
    let pdfCount = 0;

    for (const item of docsArr) {
      const name = String(typeof item === 'string' ? item : item?.name || '').toLowerCase();
      const type = String(typeof item === 'object' ? item?.type || '' : '').toLowerCase();
      const isPdf = type === 'application/pdf' || name.endsWith('.pdf');
      if (isPdf) pdfCount += 1;
      else photoCount += 1;
    }

    if (photoCount > 10) {
      return alert(
        curLang === 'en'
          ? 'Maximum 10 photos allowed!'
          : curLang === 'hi'
          ? 'अधिकतम 10 फोटो की अनुमति है!'
          : 'कमाल १० फोटो अनुमत आहेत!'
      );
    }

    if (pdfCount > 20) {
      return alert(
        curLang === 'en'
          ? 'Maximum 20 PDFs allowed!'
          : curLang === 'hi'
          ? 'अधिकतम 20 PDF की अनुमति है!'
          : 'कमाल २० PDF अनुमत आहेत!'
      );
    }

    setFormStep(4);
  }}
  className="flex-2 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 cursor-pointer transition-all disabled:opacity-50"
>
  {(language || lang) === 'en'
    ? 'Proceed to Payment (Next) →'
    : (language || lang) === 'hi'
    ? 'भुगतान करें (Next) →'
    : 'पेमेंट करा (Next) →'}
</button>
                  </div>
                </div>
              )}

              {formStep === 4 && (
                
                <div className="space-y-4 pb-24">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
                      <h3 className="text-sm font-bold text-white tracking-wide">{lang === 'en' ? 'AIRAVAT - Payment Gateway' : 'AIRAVAT - पेमेंट गेटवे'}</h3>
                    </div>
                    <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full font-semibold">
                      Step 4 / 4
                    </span>
                  </div>

                  {paymentState === 'SUCCESS' && receiptData ? (
                    <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 text-center space-y-3">
                      <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                        ✓
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{fLang.successTitle}</h4>
                        <p className="text-xs text-slate-400">{fLang.successNote}</p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-left space-y-2 text-xs font-mono">
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="text-slate-400">Request ID:</span>
                          <span className="text-cyan-400 font-bold">{receiptData.requestId}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="text-slate-400">UTR / Ref No:</span>
                          <span className="text-white">{receiptData.txnId}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="text-slate-400">{lang === 'en' ? 'Service:' : lang === 'hi' ? 'सेवा:' : 'सेवा:'}</span>
                          <span className="text-white">{receiptData.serviceName}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="text-slate-400">{lang === 'en' ? 'Date & Time:' : lang === 'hi' ? 'दिनांक एवं समय:' : 'तारीख व वेळ:'}</span>
                          <span className="text-slate-300">{receiptData.date}</span>
                        </div>
                        <div className="flex justify-between font-bold pt-1">
                          <span className="text-slate-300">{lang === 'en' ? 'Paid Fee:' : lang === 'hi' ? 'भुगतान शुल्क:' : 'भरलेली फी:'}</span>
                          <span className="text-emerald-400 text-sm">₹{receiptData.amount}</span>
                        </div>
                      </div>

                      <div className="pt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => downloadHtmlReceipt({
                            id: receiptData.requestId || 'AIR-2026-101',
                            applicantName: custName || customUserName || 'Airavat Seva User',
                            mobile: custMobile || '9876543210',
                            serviceName: receiptData.serviceName || selectedService?.title?.[language] || selectedService?.title?.mr || 'Service',
                            gender: selectedGender,
                            category: selectedCategoryKey,
                            govtFee: getDynamicGovtFee(),
                            serviceFee: activeAiravatFee,
                            totalFee: receiptData.amount || activeTotalFee,
                            utr: receiptData.txnId || utrNumber || '676543456789',
                            createdAt: receiptData.date || new Date().toLocaleString()
                          })}
                          className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow cursor-pointer transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>📥</span>
                          <span>{language === 'en' ? 'Download Official Receipt' : language === 'hi' ? 'रसीद डाउनलोड करें' : 'अधिकृत पावती डाउनलोड करा'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          resetModalFlow();
                          setActiveTab('track');
                        }}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-lg"
                      >
                        {fLang.closeBtn}
                      </button>
                    </div>
                  ) : (
                    
                    <>
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                        <div className="text-xs font-semibold text-slate-300 flex justify-between">
                          <span>{lang === 'en' ? 'AIRAVAT Service Fee:' : lang === 'hi' ? 'AIRAVAT सेवा शुल्क:' : 'AIRAVAT सेवा शुल्क:'}</span>
                          <span className="text-white font-mono">₹{activeAiravatFee}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-400 flex justify-between">
                          <span>{lang === 'en' ? 'Govt Fee:' : lang === 'hi' ? 'सरकारी शुल्क:' : 'शासकीय फी:'}</span>
                          <span className="text-white font-mono">₹{getDynamicGovtFee()}</span>
                        </div>
                        <div className="border-t border-slate-800 pt-2 flex justify-between items-center">
                          <span className="text-xs font-bold text-white">{fLang.totalFee}</span>
                          <span className="text-base font-black text-cyan-400 font-mono">₹{activeTotalFee}</span>
                        </div>
                      </div>

                      {/* AIRAVAT Automatic Razorpay Payment Gateway */}
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 text-center">
                        {isDemoForm && activeTotalFee <= 0 ? (
                          <div className="text-xs font-bold text-emerald-400">
                            {(language || lang) === 'en'
  ? 'Zero-Fee Submission (₹0) — Continue without Razorpay'
  : (language || lang) === 'hi'
  ? 'जीरो-फी सबमिशन (₹0) — Razorpay के बिना आगे बढ़ें'
  : 'झिरो-फी सबमिशन (₹0) — Razorpay शिवाय पुढे जा'}
                          </div>
                        ) : (
                          <div className="text-xs font-semibold text-slate-300">
                            {(language || lang) === 'en'
                              ? 'Pay securely via UPI, GPay, PhonePe, Paytm, Card or Net Banking:'
                              : (language || lang) === 'hi'
                              ? 'UPI, GPay, PhonePe, Paytm, कार्ड या नेट बैंकिंग से सुरक्षित भुगतान करें:'
                              : 'UPI, GPay, PhonePe, Paytm, कार्ड किंवा नेट बँकिंगने सुरक्षित पेमेंट करा:'}
                          </div>
                        )}

        {Boolean(isDemoForm && Number(activeTotalFee ?? 0) <= 0) ? (
  <button
    type="button"
    disabled={paymentState === 'VERIFYING'}
    onClick={() => {
      setRzpPaymentId(`DEMO-${Date.now()}`);
      setRzpStatus('PAID');
    }}
    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer disabled:opacity-60"
  >
    {Boolean(rzpPaymentId)
      ? (language || lang) === 'en'
        ? '✅ Ready (₹0) — Click Submit Below'
        : (language || lang) === 'hi'
        ? '✅ तैयार (₹0) — नीचे Submit दबाएं'
        : '✅ तयार (₹0) — खालील Submit दाबा'
      : (language || lang) === 'en'
      ? '⚡ Unlock Submit (₹0)'
      : (language || lang) === 'hi'
      ? '⚡ सबमिट अनलॉक (₹0)'
      : '⚡ सबमिट अनलॉक (₹0)'}
  </button>
) : !isPaymentVerified ? (
  <button
    type="button"
    disabled={isRzpPaying}
    onClick={handleStartRazorpayPayment}
    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/25 transition-all cursor-pointer disabled:opacity-60"
  >
    {isRzpPaying
      ? (lang === 'en' ? '⏳ Processing Payment...' : lang === 'hi' ? '⏳ भुगतान प्रक्रिया जारी...' : '⏳ पेमेंट प्रक्रिया सुरू आहे...')
      : `💳 Pay ₹${activeTotalFee} Securely →`}
  </button>
) : (
  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-bold space-y-1">
    <div>
      {lang === 'en' ? '✅ Payment Successful!' : lang === 'hi' ? '✅ भुगतान सफल!' : '✅ पेमेंट यशस्वी!'}
    </div>
    <div className="text-[11px] font-mono text-emerald-200/90">
      Payment ID: {rzpPaymentId}
    </div>
  </div>
)}

                        {rzpStatus === 'FAILED' && (
                          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-700/70 text-rose-300 text-xs font-semibold">
                            {lang === 'en' ? '❌ Payment Failed. Try again.' : lang === 'hi' ? '❌ भुगतान विफल।' : '❌ पेमेंट अयशस्वी झाले.'}
                          </div>
                        )}
                      </div>

                      {paymentState === 'VERIFYING' && (
                        <div className="p-3 bg-cyan-950/40 border border-cyan-800/50 rounded-xl flex items-center gap-2.5 text-xs text-cyan-300">
                          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                          <span>
                            {lang === 'en'
                              ? 'Verifying payment & submitting application...'
                              : lang === 'hi'
                              ? 'भुगतान सत्यापित कर आवेदन जमा किया जा रहा है...'
                              : 'पेमेंट व्हेरिफाय करून अर्ज सबमिट केला जात आहे...'}
                          </span>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2 mb-16">
                        <button
                          type="button"
                          onClick={() => setFormStep(3)}
                          disabled={paymentState === 'VERIFYING'}
                          className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-semibold cursor-pointer"
                        >
                          {fLang.backBtn}
                        </button>
                       <button
  type="button"
  onClick={async () => {
    if (!isPaymentVerified || !rzpPaymentId) {
      return alert(
        language === 'en'
          ? 'Please complete the payment first!'
          : 'कृपया आधी पेमेंट पूर्ण करा!'
      );
    }

    setPaymentState('VERIFYING');

    const withLimit = async <T,>(task: Promise<T>, label: string): Promise<T> =>
      await Promise.race([
        task,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error(`${label} timeout (12s)`)), 12000)
        ),
      ]);

    try {
      const reqId = `ARV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date().toLocaleString('en-IN');

      
const rawDocs =
  Array.isArray(selectedDocs) && selectedDocs.length > 0
    ? selectedDocs
    : Array.isArray(attachedFilesList) && attachedFilesList.length > 0
    ? attachedFilesList
    : [];

if (rawDocs.length > 20) {
  alert('कमाल २० documents पाठवता येतील.');
  setPaymentState('IDLE');
  return;
}

const getDocUrl = (doc: any) =>
  !doc
    ? ''
    : typeof doc === 'string'
    ? doc
    : doc.url ||
      doc.data_url ||
      doc.file_url ||
      doc.public_url ||
      doc.secure_url ||
      '';

const finalDocsForDb: any[] = [];

for (let i = 0; i < rawDocs.length; i++) {
  const doc = rawDocs[i];

  const docName =
    typeof doc === 'string'
      ? `Document_${i + 1}`
      : doc?.name ||
        doc?.fileName ||
        doc?.file_name ||
        `Document_${i + 1}`;

  const fileSource = getDocUrl(doc);

  let finalUrl = fileSource;

  if (!finalUrl || !String(finalUrl).startsWith('http')) {
    if (!fileSource) {
      alert(`Document "${docName}" ची file उपलब्ध नाही.`);
      setPaymentState('IDLE');
      return;
    }

    const cloudUrl = await uploadToSupabaseStorage(
      fileSource,
      'documents',
      'airavat_docs'
    );

    if (!cloudUrl || !String(cloudUrl).startsWith('http')) {
      alert(`Document "${docName}" upload झाले नाही. अर्ज पुन्हा submit करू नका. आधी upload तपासा.`);
      setPaymentState('IDLE');
      return;
    }

    finalUrl = String(cloudUrl);
  }

  finalDocsForDb.push({
    ...(typeof doc === 'object' && doc !== null ? doc : {}),
    name: docName,
    url: String(finalUrl),
    data_url: String(finalUrl),
    source: doc?.source === 'gallery' ? 'gallery' : 'vault'
  });
}

const normalizedDocs = finalDocsForDb;

        const applicantName =
  custName?.trim() ||
  customUserName ||
  sessionUser?.email?.split('@')[0] ||
  'Citizen';

const srvKey = String(selectedServicePreview?.id || 'default');
const serviceTitle =
  selectedServicePreview?.[lang]?.name ||
  selectedServicePreview?.title?.[lang] ||
  selectedServicePreview?.name ||
  'Service';

      const finalApp = {
        id: reqId,
        applicantName,
        mobile: custMobile || 'उपलब्ध नाही',
        serviceName: serviceTitle,
        gender: selectedGender || 'Male',
        category: selectedCategoryKey || 'General',
        govtFee: typeof getDynamicGovtFee === 'function' ? getDynamicGovtFee() : 0,
        serviceFee: activeAiravatFee || 50,
        totalFee: activeTotalFee,
        utr: rzpPaymentId,
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        paymentstatus: 'Pending',
               paymentProof: finalDocsForDb[0]?.url || '',
        documents: finalDocsForDb,
        docs: normalizedDocs,
        additionalDocs: [],
        status: 'Pending',
        createdAt: now,
      };

      const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('airavat_user_email') : null;
      const userEmail = sessionUser?.email?.trim().toLowerCase() || storedEmail || 'sarthaknikam039@gmail.com';

      const appRecord = {
        req_code: String(finalApp.id),
        applicant_name: finalApp.applicantName,
        applicant_email: userEmail,
        user_email: userEmail,
        service_name: finalApp.serviceName,
        mobile: finalApp.mobile,
        total_fee: String(activeTotalFee ?? 0),
        fee: Number(activeTotalFee ?? 0),
        utr: rzpPaymentId,
        utr_number: rzpPaymentId,
        status: 'Pending',
        progress_percent: 25,
        admin_notes: 'Automatic Razorpay payment verified & pending admin review',
        notes: '',
        documents: finalDocsForDb,
        docs: finalDocsForDb,
        uploaded_docs: finalDocsForDb,
        additional_docs: [],
        details: {
          ...finalApp,
          documents: finalDocsForDb,
          docs: finalDocsForDb,
          uploaded_docs: finalDocsForDb,
          additional_docs: [],
        },
created_at: new Date().toISOString(),
      };

      const { data: insertedData, error: insertError } = (await withLimit(
  (supabase as any).from('applications').insert([appRecord]).select(),
  'DB save'
)) as { data: any[] | null; error: any };

      if (insertError) {
        console.error('SUPABASE_INSERT_ERROR:', insertError);
        alert('DB Save Error: ' + insertError.message);
        setPaymentState('IDLE');
        return;
      }

      const savedRecord =
        insertedData && insertedData[0]
          ? insertedData[0]
          : { ...finalApp, ...appRecord, id: Date.now() };

      await sendDocsToAdminRow(
        savedRecord,
        reqId,
        finalDocsForDb
      );

      if (typeof setOrders === 'function') setOrders((prevOrders: any[]) => [savedRecord, ...(prevOrders || [])]);
      
      if (typeof setSelectedOrder === 'function') setSelectedOrder(savedRecord);

      if (typeof window !== 'undefined') {
        try {
          const existing = JSON.parse(localStorage.getItem('airavat_my_orders') || '[]');
          localStorage.setItem('airavat_my_orders', JSON.stringify([savedRecord, ...existing]));
          const all = JSON.parse(localStorage.getItem('AIRAVAT_ALL_APPLICATIONS') || '[]');
          localStorage.setItem('AIRAVAT_ALL_APPLICATIONS', JSON.stringify([finalApp, ...all].slice(0, 10)));
        } catch {}
        localStorage.removeItem(`airavat_paid_id_${srvKey}`);
        localStorage.removeItem(`airavat_paid_order_${srvKey}`);
        localStorage.removeItem('airavat_paid_id');
        localStorage.removeItem(`airavat_selected_docs_${srvKey}`);
        localStorage.removeItem(`airavat_applicant_info_${srvKey}`);
        localStorage.removeItem('airavat_paid_order');
        localStorage.removeItem('airavat_pending_order_id');
        localStorage.removeItem('airavat_pending_service_id');
      }

      try {
        if (typeof loadOrders === 'function') await withLimit(loadOrders(), 'Refresh orders');
      } catch {}

      setReceiptData({
        requestId: reqId,
        txnId: rzpPaymentId,
        date: now,
        amount: activeTotalFee,
        serviceName: serviceTitle,
      });
      setPaymentState('SUCCESS');
      setRzpStatus('PENDING');
      setRzpOrderId('');
      setRzpPaymentId('');
    } catch (err: any) {
      console.error('SUBMIT_FLOW_ERROR:', err);
      alert('Submit Error: ' + (err?.message || 'Unknown error'));
      setPaymentState('IDLE');
    }
  }}
  disabled={!isPaymentVerified || paymentState === 'VERIFYING'}
  className={`flex-2 py-2.5 text-xs font-bold rounded-xl transition-all duration-300 ${
    !isPaymentVerified || paymentState === 'VERIFYING'
      ? 'bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25 cursor-pointer'
  }`}
>
  {paymentState === 'VERIFYING'
    ? (lang === 'en' ? 'Submitting...' : lang === 'hi' ? 'सबमिट हो रहा है...' : 'सबमिट होत आहे...')
    : !isPaymentVerified
    ? (lang === 'en' ? '🔒 Pay First to Submit' : lang === 'hi' ? '🔒 पहले भुगतान करें' : '🔒 आधी पेमेंट करा')
    : (lang === 'en' ? 'Submit Application ✓' : lang === 'hi' ? 'आवेदन सबमिट करें ✓' : 'अर्ज सबमिट करा ✓')}
</button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      {/* Payment Receipt Fullscreen Preview Modal */}
      {previewPaymentProof && paymentProofImage && (
        <div
          onClick={() => setPreviewPaymentProof(false)}
          className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-4 shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">
                {(language || lang) === 'en'
                  ? 'Payment Receipt Preview'
                  : (language || lang) === 'hi'
                  ? 'पेमेंट रसीद प्रीव्यू'
                  : 'पेमेंट पावती पूर्वावलोकन'}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewPaymentProof(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center items-center bg-slate-950 rounded-xl p-2 min-h-[250px] max-h-[65vh] overflow-auto border border-slate-800 mb-3">
              <img
                src={paymentProofImage}
                alt="Full Payment Proof"
                className="max-h-[60vh] max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewPaymentProof(false)}
                className="py-1.5 px-5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-xl cursor-pointer"
              >
                {(language || lang) === 'en' ? 'Close' : (language || lang) === 'hi' ? 'बंद करें' : 'बंद करा'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Full-Screen Payment Verification / Success / Failed Animation */}
      {payAnim !== 'NONE' && (
        <div className="fixed inset-0 z-[250] bg-slate-950 flex flex-col items-center justify-center p-6 text-center transition-all duration-300">
          {payAnim === 'VERIFYING' && (
            <>
              <div className="w-16 h-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin mb-5" />
              <h2 className="text-xl font-bold text-white tracking-wide">
                {(language || lang) === 'en' ? 'Verifying Payment...' : (language || lang) === 'hi' ? 'पेमेंट की पुष्टि हो रही है...' : 'पेमेंटची पडताळणी सुरू आहे...'}
              </h2>
              <p className="text-xs text-slate-400 mt-2">
                {(language || lang) === 'en' ? 'Please wait, do not close this screen.' : (language || lang) === 'hi' ? 'कृपया प्रतीक्षा करें, स्क्रीन बंद न करें।' : 'कृपया थांबा, स्क्रीन बंद करू नका.'}
              </p>
            </>
          )}

          {payAnim === 'SUCCESS' && (
            <div className="flex flex-col items-center animate-bounce">
              <div className="w-24 h-24 rounded-full bg-emerald-500/20 border-4 border-emerald-400 flex items-center justify-center shadow-2xl shadow-emerald-500/40 mb-5">
                <svg className="w-12 h-12 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="3.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-emerald-400">
                {(language || lang) === 'en' ? 'Payment Successful!' : (language || lang) === 'hi' ? 'पेमेंट सफल हुआ!' : 'पेमेंट यशस्वी झाले!'}
              </h2>
              <p className="text-xs text-slate-300 mt-2">
                {(language || lang) === 'en' ? 'Opening your application form...' : (language || lang) === 'hi' ? 'आपका आवेदन फॉर्म खुल रहा है...' : 'तुमचा अर्ज फॉर्म उघडत आहे...'}
              </p>
            </div>
          )}

          {payAnim === 'FAILED' && (
            <div className="flex flex-col items-center animate-pulse">
              <div className="w-24 h-24 rounded-full bg-rose-500/20 border-4 border-rose-500 flex items-center justify-center shadow-2xl shadow-rose-500/40 mb-5">
                <svg className="w-12 h-12 text-rose-500" fill="none" stroke="currentColor" strokeWidth="3.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-rose-400">
                {(language || lang) === 'en' ? 'Payment Failed' : (language || lang) === 'hi' ? 'पेमेंट विफल रहा' : 'पेमेंट अयशस्वी झाले'}
              </h2>
              <p className="text-xs text-slate-300 mt-2">
                {(language || lang) === 'en' ? 'Please try again from the form.' : (language || lang) === 'hi' ? 'कृपया फॉर्म से दोबारा प्रयास करें।' : 'कृपया फॉर्ममधून पुन्हा प्रयत्न करा.'}
              </p>
            </div>
          )}
        </div>
      )}
{/* Logout Confirmation Popup Modal (MR / HI / EN) */}
      {showLogoutConfirm && (
        <div
          onClick={() => setShowLogoutConfirm(false)}
          className="fixed inset-0 z-[220] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-sm w-full p-6 text-center shadow-[0_0_35px_rgba(244,63,94,0.25)] space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-2xl">
              🚪
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-black text-white">
                {language === 'en'
                  ? 'Confirm Logout?'
                  : language === 'hi'
                  ? 'क्या आप लॉगआउट करना चाहते हैं?'
                  : 'तुम्ही लॉग आउट करू इच्छिता का?'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {language === 'en'
                  ? 'Are you sure you want to logout from your AIRAVAT SEVA account?'
                  : language === 'hi'
                  ? 'क्या आप वाकई अपने AIRAVAT SEVA अकाउंट से लॉगआउट करना चाहते हैं?'
                  : 'तुम्हाला नक्की तुमच्या AIRAVAT SEVA अकाउंटमधून लॉग आउट करायचे आहे का?'}
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                {language === 'en' ? 'Cancel' : language === 'hi' ? 'रद्द करें' : 'रद्द करा'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  setIsLoggingOut(true);
                  sessionStorage.clear();
                  localStorage.removeItem('airavat_session_unlocked');
                  localStorage.removeItem('airavat_user_token');
                  localStorage.removeItem('airavat_user_email');
                  localStorage.removeItem('airavat_theme');
document.documentElement.setAttribute('data-theme', 'default');
updateStatusBarColor('default');
                  setTimeout(() => {
                    window.location.reload();
                  }, 1200);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/25 transition-all cursor-pointer"
              >
                {language === 'en' ? 'Yes, Logout' : language === 'hi' ? 'हाँ, लॉगआउट' : 'हो, लॉग आउट'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* AIRAVAT Logout Animation Screen */}
      {isLoggingOut && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center transition-all duration-500">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-3xl mb-4 shadow-[0_0_30px_rgba(244,63,94,0.3)] animate-pulse">
            🔒
          </div>
          <h2 className="text-2xl font-black text-white tracking-wider">
            Logging Out of <div className="flex items-center gap-3">
            <img 
              src="/airavat-brand-logo.png" 
              alt="Airavat Seva Logo" 
              className="w-10 h-10 object-contain rounded-xl border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.25)]" 
            />
            <div className="flex flex-col">
              <span className="font-extrabold text-xl text-white tracking-wide leading-none">AIRAVAT SEVA</span>
              <span className="text-[10px] text-cyan-400 font-mono tracking-wider mt-0.5">DIGITAL SERVICES</span>
            </div>
          </div>
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-mono tracking-widest uppercase">
            Securing your session & signing out safely...
          </p>
        </div>
      )}

      {/* Vault Preview Modal */}
      {previewingVaultDoc && (
        <div
          onClick={() => setPreviewingVaultDoc(null)}
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-5 shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">{previewingVaultDoc.name || previewingVaultDoc.type}</h3>
                <span className="text-[10px] text-cyan-400 font-mono">{previewingVaultDoc.size || 'Saved Photo'}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingVaultDoc(null)}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center items-center bg-slate-950 rounded-2xl p-2 min-h-[240px] max-h-[55vh] overflow-auto border border-slate-800/80 mb-4">
              {previewingVaultDoc.data_url ? (
                <img
                  src={previewingVaultDoc.data_url}
                  alt="Vault Preview"
                  className="max-h-[50vh] max-w-full rounded-xl object-contain shadow-lg"
                />
              ) : (
                <p className="text-xs text-rose-400">फोटो लोड करता आला नाही.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const dName = previewingVaultDoc.name || previewingVaultDoc.type;
                  const docUrl = previewingVaultDoc?.data_url || previewingVaultDoc?.url || '';
                  const current = Array.isArray(selectedDocs) ? selectedDocs : [];
                  if (current.length < 20) {
                    const exists = current.some((item: any) => (typeof item === 'string' ? item : item.name) === dName);
                    if (!exists) {
                      setSelectedDocs([
                        ...current,
                        {
                          name: dName,
                          url: docUrl,
                          data_url: docUrl,
                          type: previewingVaultDoc?.type || 'vault',
                          source: 'vault',
                        },
                      ]);
                    }
                  }
                  setAttachedFilesList((prev) => {
                    const already = prev.some((item) => item.name === dName);
                    if (already) return prev;
                    return [...prev, { name: dName, url: docUrl, source: 'vault' }];
                  });
                  setPreviewingVaultDoc(null);
                  setShowVaultPicker(false);
                }}
                className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer"
              >
                <span>✓</span>
                <span>
                  {lang === 'en' ? 'Attach / Select this Document' : lang === 'hi' ? 'यह दस्तावेज़ चुनें और जोड़ें' : 'हे कागदपत्र निवडा व जोडा'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewingVaultDoc(null)}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                {lang === 'en' ? 'Close' : lang === 'hi' ? 'बंद करें' : 'बंद करा'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Menu Drawer */}
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm transition-opacity"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed top-0 left-0 bottom-0 w-80 bg-slate-950 border-r border-slate-800/90 p-6 flex flex-col justify-between shadow-2xl animate-fade-in"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-slate-800/80 mb-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                    title="Open Citizen Profile"
                    className="w-10 h-10 rounded-full overflow-hidden border border-cyan-500/60 bg-slate-900 flex items-center justify-center text-white font-bold cursor-pointer hover:ring-2 hover:ring-cyan-400 transition-all shrink-0"
                  >
                    {typeof window !== 'undefined' &&
                    (localStorage.getItem(
                      `airavat_avatar_url_${(sessionUser?.email || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase()}`
                    ) ||
                      localStorage.getItem(`airavat_avatar_${sessionUser?.email}`)) ? (
                      <img
                        src={
                          localStorage.getItem(
                            `airavat_avatar_url_${(sessionUser?.email || localStorage.getItem('airavat_user_email') || '').trim().toLowerCase()}`
                          ) ||
                          localStorage.getItem(`airavat_avatar_${sessionUser?.email}`) ||
                          ''
                        }
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>A</span>
                    )}
                  </button>
                  <div>
                    {isEditingName ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={tempNameInput}
                          onChange={(e) => setTempNameInput(e.target.value)}
                          className="bg-slate-900 border border-cyan-500 rounded px-1.5 py-0.5 text-xs text-white w-28 outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveProfileName}
                          className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold cursor-pointer"
                        >
                          ✓
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-sm font-bold text-white tracking-wide">{customUserName}</h2>
                        <button
                          type="button"
                          onClick={() => {
                            setTempNameInput(customUserName);
                            setIsEditingName(true);
                          }}
                          className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
                          title="Edit Name"
                        >
                          ✎
                        </button>
                      </div>
                    )}
                    <p className="text-[10px] text-cyan-400 font-mono truncate max-w-[150px]">
                      {localStorage.getItem('airavat_user_email') || 'airavat.user@example.com'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <nav className="space-y-2">
                <a
                  href="/vault"
                  className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/40 text-slate-200 text-sm font-semibold transition-all group"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">📁</span>
                  <span>{language === 'en' ? 'Document Vault' : language === 'hi' ? 'दस्तावेज़ वॉल्ट' : 'डॉक्युमेंट व्हॉल्ट'}</span>
                </a>

                

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    
                    setIsSettingsOpen(true);
                  }}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/40 text-slate-200 text-sm font-semibold transition-all group cursor-pointer text-left"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">⚙️</span>
                  <span>{language === 'en' ? 'Settings' : language === 'hi' ? 'सेटिंग्स' : 'सेटिंग्ज'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsAdminHelpOpen(true);
                  }}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/40 text-cyan-300 text-sm font-semibold transition-all group cursor-pointer text-left"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">💬</span>
                  <span>{language === 'en' ? 'Help / Connect to Admin' : language === 'hi' ? 'सहायता / एडमिन से संपर्क' : 'मदत / ॲडमिनशी थेट संपर्क'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsGeneralRulesOpen(true);
                  }}
                  className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-cyan-500/40 text-amber-300 text-sm font-semibold transition-all group cursor-pointer text-left"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">📜</span>
                  <span>{language === 'en' ? 'General Instructions' : language === 'hi' ? 'सामान्य निर्देश' : 'सर्वसामान्य महत्त्वाच्या सूचना'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsLiveUpdatesOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-950/70 to-slate-900/80 hover:from-cyan-900/60 hover:to-slate-800/90 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 text-sm font-bold transition-all group cursor-pointer text-left shadow-[0_0_15px_rgba(6,182,212,0.12)]"
                >
                  <span className="flex items-center gap-3.5">
                    <span className="text-lg group-hover:scale-110 transition-transform">📢</span>
                    <span>{language === 'en' ? 'Live Form Updates' : language === 'hi' ? 'लाइव फॉर्म अपडेट्स' : 'लाईव्ह फॉर्म अपडेट्स'}</span>
                  </span>
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[9px] font-mono text-emerald-400 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    LIVE
                  </span>
                </button>
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-sm font-bold transition-all cursor-pointer shadow-sm"
              >
                <span>🚪</span>
                <span>{language === 'en' ? 'Logout' : language === 'hi' ? 'लॉगआउट' : 'लॉग आउट'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div
          onClick={() => { setIsSettingsOpen(false); setIsMenuOpen(true); }}
          className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>⚙️</span>
                <span>{language === 'en' ? 'Portal Settings' : language === 'hi' ? 'पोर्टल सेटिंग्स' : 'पोर्टल सेटिंग्ज'}</span>
              </h3>
              <button
                type="button"
                onClick={() => { setIsSettingsOpen(false); setIsMenuOpen(true); }}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl transition font-semibold cursor-pointer"
              >
                {language === 'mr' ? '← मागे' : language === 'hi' ? '← वापस' : '← Back'}
              </button>
            </div>

            <div className="mb-5">
              <label className="text-xs font-bold text-slate-300 block mb-2 uppercase tracking-wider">
                🎨 {language === 'en' ? 'Dashboard Theme Color:' : language === 'hi' ? 'डैशबोर्ड रंग चुनें:' : 'डॅशबोर्डचा रंग निवडा:'}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { key: 'default', label: language === 'en' ? 'Original Blue' : language === 'hi' ? 'ओरिजिनल ब्लू' : 'ओरिजिनल निळा', bg: 'border-cyan-400 text-cyan-300' },
                  { key: 'black', label: language === 'en' ? 'Pure Black' : language === 'hi' ? 'ब्लैक थीम' : 'काळा (Black)', bg: 'border-slate-400 text-white' },
                  { key: 'white', label: language === 'en' ? 'Pure White' : language === 'hi' ? 'वाइट थीम' : 'पांढरा (White)', bg: 'border-sky-500 text-sky-400' }
                ].map((th) => (
                  <button
                    key={th.key}
                    type="button"
                    onClick={() => changeTheme(th.key as any)}
                    className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-all ${
                      dashboardTheme === th.key ? 'bg-slate-800 shadow-md ring-1 ring-cyan-400 ' + th.bg : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{th.label}</span>
                    {dashboardTheme === th.key && <span>✓</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-2 mb-4">
              <div className="flex justify-between items-center text-xs text-slate-300">
                <span>{language === 'en' ? 'Auto-save Applications' : 'अर्जांची स्वयंचलित बचत'}</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Active</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-300">
                <span>{language === 'en' ? 'Secure 256-bit Encryption' : 'सुरक्षित डेटा एन्क्रिप्शन'}</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">Enabled</span>
              </div>
            </div>

            {/* Privacy Policy & Delete Account Links */}
            <div className="space-y-2 mb-5">
              <a
                href="/privacy-policy"
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 text-xs font-bold transition-all"
              >
                <span className="flex items-center gap-2">
                  <span>🛡️</span>
                  <span>{language === 'en' ? 'Privacy Policy' : language === 'hi' ? 'गोपनीयता नीति (Privacy Policy)' : 'गोपनीयता धोरण (Privacy Policy)'}</span>
                </span>
                <span>↗</span>
              </a>

              <a
                href={`/delete-account?lang=${language || 'mr'}`}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold transition-all"
              >
                <span className="flex items-center gap-2">
                  <span>🗑️</span>
                  <span>{language === 'en' ? 'Delete Account' : language === 'hi' ? 'अकाउंट हटाएं (Delete Account)' : 'अकाउंट कायमचे डिलीट करा'}</span>
                </span>
                <span>↗</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => { setIsSettingsOpen(false); setIsMenuOpen(true); }}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              {language === 'en' ? '← Save & Back' : language === 'hi' ? '← सेव करें व वापस जाएं' : '← सेव्ह करा व मागे जा'}
            </button>
          </div>
        </div>
      )}

     
      {/* Gallery Image Preview Modal */}
      {galleryPreviewModal && (
        <div
          onClick={() => setGalleryPreviewModal(null)}
          className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-5 shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white truncate max-w-[280px]">
                📷 {galleryPreviewModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setGalleryPreviewModal(null)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex justify-center items-center bg-slate-950 rounded-2xl p-2 min-h-[220px] max-h-[50vh] overflow-auto border border-slate-800/80 mb-3">
              <img
                src={galleryPreviewModal.url}
                alt="Gallery Preview"
                className="max-h-[45vh] max-w-full rounded-xl object-contain shadow-lg"
              />
            </div>
            <button
              type="button"
              onClick={() => setGalleryPreviewModal(null)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
            >
              {language === 'en' ? 'Close Preview' : 'प्रिव्ह्यू बंद करा'}
            </button>
          </div>
        </div>
      )}

      {/* Admin Help / Live Chat Modal */}
        {isAdminHelpOpen && (
          <div 
            onClick={() => { setIsAdminHelpOpen(false); setIsMenuOpen(true); }}
            className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full flex flex-col h-[520px] shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex justify-between items-center px-5 py-4 border-b border-slate-800 bg-slate-950/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <div>
                    <h3 className="text-sm font-bold text-white leading-none">AIRAVAT Admin Support</h3>
                    <p className="text-[10px] text-emerald-400 mt-1">Admin is Online</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setIsAdminHelpOpen(false); setIsMenuOpen(true); }}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl transition font-semibold cursor-pointer"
                >
                  {(language || lang) === 'mr' ? '← मागे' : (language || lang) === 'hi' ? '← वापस' : '← Back'}
                </button>
              </div>

              {/* Chat Messages */}
          {/* AIRAVAT_SUPPORT_CHATS_SYNC */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs px-6">
                    <p>
                      {(language || lang) === 'en'
                        ? 'Type a message below for help.'
                        : (language || lang) === 'hi'
                        ? 'मदद के लिए नीचे संदेश भेजें।'
                        : 'अडचण असल्यास खाली मेसेज पाठवा.'}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {(language || lang) === 'en'
                        ? 'Only you and Admin can see this chat.'
                        : (language || lang) === 'hi'
                        ? 'केवल आप और एडमिन यह चैट देख सकते हैं।'
                        : 'फक्त तुमची आणि ॲडमिनची चॅट इथे दिसेल.'}
                    </p>
                  </div>
                ) : (
                  chatMessages.map((msg: any) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender_role === 'customer' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 text-xs leading-relaxed ${
                          msg.sender_role === 'customer'
                            ? 'bg-cyan-600 text-white rounded-br-none shadow-md'
                            : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none shadow-md'
                        }`}
                      >
                        {msg.message}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-1 px-1">
                        {msg.sender_role === 'customer' ? 'You' : 'Admin'} • {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Input Box */}
              <div className="p-3 border-t border-slate-800 bg-slate-950/50">
                {isUserBlocked ? (
                  <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-center text-xs text-rose-400 font-semibold">
                    🚫 Admin ने चॅट तात्पुरती मर्यादित केली आहे. फक्त ॲडमिनचे मेसेज दिसतील.
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={inputChatMessage}
                      onChange={(e) => setInputChatMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendCustomerMessage()}
                      placeholder="Type your message here..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={handleSendCustomerMessage}
                      className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95"
                    >
                      Send
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
{/* Live Form Updates Modal (Data directly loads from lib/liveUpdatesData.ts) */}
      {isLiveUpdatesOpen && (
        <div
          onClick={() => { setIsLiveUpdatesOpen(false); setIsMenuOpen(true); }}
          className="fixed inset-0 z-[135] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`border rounded-3xl max-w-2xl w-full p-5 sm:p-6 relative max-h-[88vh] flex flex-col ${
              dashboardTheme === 'white'
                ? 'bg-white border-slate-200 shadow-2xl'
                : dashboardTheme === 'black'
                ? 'bg-black border-zinc-800 shadow-2xl'
                : 'bg-slate-900 border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.2)]'
            }`}
          >
            {/* Special Glow Header */}
            <div
              className={`flex justify-between items-start pb-4 border-b mb-4 shrink-0 ${
                dashboardTheme === 'white' ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-2xl shadow-inner shrink-0 ${
                    dashboardTheme === 'white'
                      ? 'bg-sky-50 border-sky-200'
                      : 'bg-cyan-500/15 border-cyan-500/40'
                  }`}
                >
                  📢
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3
                      className={`text-base sm:text-lg font-black tracking-wide ${
                        dashboardTheme === 'white' ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {language === 'en'
                        ? 'AIRAVAT SEVA – Live Form Updates'
                        : language === 'hi'
                        ? 'AIRAVAT SEVA – लाइव फॉर्म अपडेट्स'
                        : 'AIRAVAT SEVA – लाईव्ह फॉर्म अपडेट्स'}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${
                        dashboardTheme === 'white'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      {language === 'en' ? 'LIVE' : language === 'hi' ? 'लाइव' : 'लाईव्ह'}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      dashboardTheme === 'white' ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {language === 'en'
                      ? 'Latest government exams, scholarships & active application notices'
                      : language === 'hi'
                      ? 'नवीनतम सरकारी परीक्षा, छात्रवृत्ति एवं सक्रिय आवेदन सूचनाएं'
                      : 'सध्या सुरू असलेले सरकारी फॉर्म, शिष्यवृत्ती व महत्त्वाच्या सूचना'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setIsLiveUpdatesOpen(false); setIsMenuOpen(true); }}
                className={`text-xs border px-3 py-1.5 rounded-xl transition font-semibold cursor-pointer shrink-0 ${
                  dashboardTheme === 'white'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                {language === 'mr' ? '← मागे' : language === 'hi' ? '← वापस' : '← Back'}
              </button>
            </div>

            {/* Scrollable Update Cards */}
            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {LIVE_FORM_UPDATES.map((item) => {
                const badgeClass =
                  item.badgeColor === 'emerald'
                    ? dashboardTheme === 'white'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : item.badgeColor === 'amber'
                    ? dashboardTheme === 'white'
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    : item.badgeColor === 'rose'
                    ? dashboardTheme === 'white'
                      ? 'bg-rose-50 text-rose-700 border-rose-300'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                    : dashboardTheme === 'white'
                    ? 'bg-sky-50 text-sky-700 border-sky-300'
                    : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40';

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border transition-all space-y-2 shadow-sm ${
                      dashboardTheme === 'white'
                        ? 'bg-slate-50 border-slate-200 hover:border-sky-400'
                        : dashboardTheme === 'black'
                        ? 'bg-zinc-950 border-zinc-800 hover:border-zinc-600'
                        : 'bg-slate-800 border-slate-700 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border font-mono ${badgeClass}`}>
                        {item.badge[language] || item.badge.en}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2.5 py-0.5 rounded-lg border ${
                          dashboardTheme === 'white'
                            ? 'text-slate-700 bg-white border-slate-300'
                            : 'text-slate-400 bg-slate-900 border-slate-800'
                        }`}
                      >
                        {item.category}
                      </span>
                    </div>

                    <h4
                      className={`text-sm sm:text-base font-bold leading-snug ${
                        dashboardTheme === 'white' ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {item.title[language] || item.title.en}
                    </h4>

                    <p
                      className={`text-xs leading-relaxed ${
                        dashboardTheme === 'white' ? 'text-slate-600' : 'text-slate-300'
                      }`}
                    >
                      {item.desc[language] || item.desc.en}
                    </p>

                    <div
                      className={`pt-2 border-t flex items-center justify-between gap-2 flex-wrap ${
                        dashboardTheme === 'white' ? 'border-slate-200' : 'border-slate-700/80'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-semibold ${
                          dashboardTheme === 'white' ? 'text-amber-700' : 'text-amber-300'
                        }`}
                      >
                        ⏳ {item.lastDate[language] || item.lastDate.en}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLiveUpdatesOpen(false);
                          setActiveTab('services');
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          dashboardTheme === 'white'
                            ? 'bg-sky-600 hover:bg-sky-700 text-white border-sky-600'
                            : 'bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border-cyan-500/40'
                        }`}
                      >
                        {language === 'en' ? 'Apply Now →' : language === 'hi' ? 'आवेदन करें →' : 'अर्ज करा →'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Close Button */}
            <div
              className={`pt-4 border-t mt-4 shrink-0 ${
                dashboardTheme === 'white' ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <button
                type="button"
                onClick={() => { setIsLiveUpdatesOpen(false); setIsMenuOpen(true); }}
                className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  dashboardTheme === 'white'
                    ? 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                    : 'bg-slate-800 hover:bg-slate-700 text-white'
                }`}
              >
                {language === 'en' ? '← Back' : language === 'hi' ? '← वापस' : '← मागे'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* General Common Instructions Modal */}
      {isGeneralRulesOpen && (
        <div
          onClick={() => { setIsGeneralRulesOpen(false); setIsMenuOpen(true); }}
          className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative max-h-[85vh] flex flex-col"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4 shrink-0">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>📜</span>
                <span>
                  {language === 'en'
                    ? 'AIRAVAT – Common Form Guidelines'
                    : language === 'hi'
                    ? 'AIRAVAT – सभी फॉर्म्स के सामान्य निर्देश'
                    : 'AIRAVAT – सर्व फॉर्मसाठी सामान्य व महत्त्वाच्या सूचना'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => { setIsGeneralRulesOpen(false); setIsMenuOpen(true); }}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl transition font-semibold cursor-pointer shrink-0"
              >
                {language === 'mr' ? '← मागे' : language === 'hi' ? '← वापस' : '← Back'}
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1 text-xs text-slate-300 leading-relaxed">
              {[
                {
                  mr: '१. अर्जदाराने स्वतःचा चालू आणि सक्रिय मोबाईल नंबर द्यावा.',
                  hi: '1. आवेदक अपना चालू और सक्रिय मोबाइल नंबर ही दर्ज करें.',
                  en: '1. Applicant must provide an active personal mobile number.'
                },
                {
                  mr: '२. अर्ज प्रक्रियेदरम्यान मोबाईल फोन जवळ ठेवावा; OTP पडताळणीसाठी संपर्क केला जाऊ शकतो.',
                  hi: '2. आवेदन प्रक्रिया के दौरान फोन पास रखें; OTP सत्यापन के लिए संपर्क किया जा सकता है.',
                  en: '2. Keep your phone nearby during form processing for OTP verification.'
                },
                {
                  mr: '३. कोणत्याही परिस्थितीत बँकिंग पासवर्ड, नेटबँकिंग, किंवा UPI पिन कोणालाही सांगू नये.',
                  hi: '3. किसी भी स्थिति में बैंकिंग पासवर्ड, UPI पिन किसी को न बताएं.',
                  en: '3. Never share your banking password, net-banking or UPI PIN with anyone.'
                },
                {
                  mr: '४. सर्व कागदपत्रे, फोटो आणि स्वाक्षरी स्पष्ट, वाचता येण्याजोगी व व्यवस्थित क्रॉप केलेली असावी.',
                  hi: '4. सभी दस्तावेज़, फोटो और हस्ताक्षर स्पष्ट और क्रॉप किए हुए होने चाहिए.',
                  en: '4. All documents, photos and signatures must be clearly scanned and cropped.'
                },
                {
                  mr: '५. बनावट किंवा चुकीची माहिती/कागदपत्रे दिल्यास अर्ज शासकीय पातळीवर फेटाळला जाऊ शकतो.',
                  hi: '5. गलत दस्तावेज़ अपलोड करने पर सरकारी स्तर पर आवेदन रद्द हो सकता है.',
                  en: '5. Submitting incorrect documents may lead to official rejection.'
                },
                {
                  mr: '६. अर्ज यशस्वीरीत्या सबमिट झाल्यानंतर पावती आणि ॲप्लिकेशन नंबर सुरक्षित सेव्ह करून ठेवावा.',
                  hi: '6. आवेदन जमा होने के बाद पावती और ॲप्लिकेशन नंबर सुरक्षित रखें.',
                  en: '6. Always save the confirmation receipt and Application Number after submission.'
                },
                {
                  mr: '७. MahaDBT, PM Kisan आणि PAN कार्डसाठी ओळख पुराव्याला मोबाईल नंबर व बँक खात्यास NPCI DBT सक्रिय असणे आवश्यक आहे.',
                  hi: '7. MahaDBT, PM किसान और PAN के लिए पहचान पत्र से मोबाइल लिंक और बैंक में NPCI DBT होना अनिवार्य है.',
                  en: '7. Active mobile linking and NPCI DBT mapping are mandatory for scholarships and farmer schemes.'
                },
                {
                  mr: '८. अंतिम शासकीय मंजुरीचा कालावधी संबंधित सरकारी कार्यालयावर अवलंबून असतो.',
                  hi: '8. सरकारी मंजूरी की समय सीमा संबंधित विभाग के नियमों पर निर्भर करती है.',
                  en: '8. Official government approval timelines depend on respective departments.'
                }
              ].map((rule, rIdx) => (
                <div key={rIdx} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-start gap-2.5">
                  <span className="text-cyan-400 font-bold shrink-0 mt-0.5">•</span>
                  <span>{rule[language] || rule.mr}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 mt-4 shrink-0">
              <button
                type="button"
                onClick={() => { setIsGeneralRulesOpen(false); setIsMenuOpen(true); }}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                {language === 'en' ? '← Back' : language === 'hi' ? '← वापस' : '← मागे'}
              </button>
            </div>
          </div>
        </div>
      )}
      

      {/* Customer Document Preview Lightbox Modal */}
      {customerDocPreview && (
        <div
          onClick={() => setCustomerDocPreview(null)}
          className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 shadow-2xl relative"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-sm font-bold text-white truncate max-w-[320px] flex items-center gap-2">
                <span>📄</span> <span>{customerDocPreview.name}</span>
              </h3>
              <button
                type="button"
                onClick={() => setCustomerDocPreview(null)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center items-center bg-slate-950 rounded-2xl p-3 min-h-[300px] max-h-[60vh] overflow-auto border border-slate-800/80 mb-3">
              {customerDocPreview.url ? (
                customerDocPreview.url.startsWith('data:application/pdf') ||
                customerDocPreview.url.toLowerCase().includes('.pdf') ||
                String(customerDocPreview.name || '').toLowerCase().endsWith('.pdf') ? (
                  <div className="w-full h-[55vh] flex flex-col gap-2">
                    <iframe
                      src={customerDocPreview.url}
                      className="w-full h-full rounded-xl border border-slate-800 bg-white"
                      title={customerDocPreview.name}
                    />
                    <a
                      href={customerDocPreview.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-cyan-400 underline self-end"
                    >
                      {(lang || language) === 'en'
                        ? 'Open PDF in new tab'
                        : (lang || language) === 'hi'
                        ? 'नए टैब में PDF खोलें'
                        : 'नवीन टॅबमध्ये PDF उघडा'}
                    </a>
                  </div>
                ) : (
                  <img
                    src={customerDocPreview.url}
                    alt={customerDocPreview.name}
                    className="max-h-[55vh] max-w-full rounded-xl object-contain shadow-md"
                  />
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-2xl mb-2">📄</div>
                  <span className="text-xs font-bold text-white mb-1">{customerDocPreview.name}</span>
                  <span className="text-[11px] text-slate-400">
                    {(lang || language) === 'en'
                      ? 'Document preview available'
                      : (lang || language) === 'hi'
                      ? 'दस्तावेज़ का प्रीव्यू उपलब्ध है'
                      : 'या डॉक्युमेंटचा प्रिव्ह्यू उपलब्ध आहे'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCustomerDocPreview(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                {(lang || language) === 'en' ? 'Close' : (lang || language) === 'hi' ? 'बंद करें' : 'बंद करा'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      

      {/* 100% Balanced 3-Item Bottom Navigation Bar (Home, Track, Profile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/80 shadow-[0_-5px_20px_rgba(0,0,0,0.6)]">
        <div className="max-w-md mx-auto grid grid-cols-3 py-2 px-3">
          {/* 1. Home (थेट सर्व्हिसेस इथेच उघडतील) */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'home' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-[11px] tracking-tight">
              {(lang || language) === 'en' ? 'Home' : (lang || language) === 'hi' ? 'होम' : 'मुख्य'}
            </span>
          </button>

          {/* 2. Track Status */}
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'track' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-[11px] tracking-tight">
              {(lang || language) === 'en' ? 'Track' : (lang || language) === 'hi' ? 'ट्रैकिंग' : 'ट्रॅक'}
            </span>
          </button>

          {/* 3. Receipts */}
          <button
            type="button"
            onClick={() => setActiveTab('receipts')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'receipts' ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-[11px] tracking-tight">
              {(lang || language) === 'en' ? 'Receipts' : (lang || language) === 'hi' ? 'रसीदें' : 'पावत्या'}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}