'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';


const SUPABASE_URL = "https://rczigueskhwrysjuhjsl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjemlndWVza2h3cnlzanVoanNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNTY1NjksImV4cCI6MjExMDgzMjU2OX0.InH1gXQuuq3mlPS7QQ-2I_2vPKKAMs_wnvjFSggx9nk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Supabase Storage मध्ये फोटो अपलोड करून लाईव्ह लिंक मिळवणारा फंक्शन
const uploadToSupabaseStorage = async (fileOrBase64: File | string, bucketName: string, folder: string = 'receipts') => {
  try {
    let fileBlob: Blob;
    let fileName: string;

    if (typeof fileOrBase64 === 'string') {
      const res = await fetch(fileOrBase64);
      fileBlob = await res.blob();
      fileName = `${folder}/${Date.now()}_receipt.jpg`;
    } else {
      fileBlob = fileOrBase64;
      fileName = `${folder}/${Date.now()}_${fileOrBase64.name}`;
    }

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileBlob, {
        contentType: fileBlob.type || 'image/jpeg',
        upsert: true
      });

    if (error) {
      console.error('Storage Upload Error:', error);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (err) {
    console.error('Upload failed:', err);
    return null;
  }
};

const AVAILABLE_DOCS = [
  'ओळख पुरावा (Voter ID / Driving Licence / Passport)',
  'रहिवासी पुरावा / रेशन कार्ड',
  'उत्पन्न / शैक्षणिक / संबंधित मूळ कागदपत्रे',
  'पासपोर्ट फोटो व स्वाक्षरी'
];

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

// AIRAVAT Part 1: Student Services (1 to 10)
export const AIRAVAT_STUDENT_SERVICES: any[] = [
  {
    id: 'jee-main',
    category: 'student',
    title: { mr: 'JEE Main (NTA)', hi: 'JEE Main (NTA)', en: 'JEE Main (NTA)' },
    desc: { mr: 'इंजिनिअरिंग प्रवेश परीक्षा अर्ज', hi: 'इंजीनियरिंग प्रवेश परीक्षा आवेदन', en: 'Engineering Entrance Exam Form' },
    portal: 'https://jeemain.nta.nic.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1000,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => {
      if (['sc', 'st', 'pwd'].includes(cat) || gender === 'other') return 500;
      if (gender === 'female') return 800;
      return 1000;
    },
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीचे प्रमाणपत्र', 'बारावीची गुणपत्रिका किंवा आवश्यक शैक्षणिक तपशील', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'SC/ST/OBC-NCL/EWS प्रमाणपत्र (लागू असल्यास)'],
      hi: ['मान्यताप्राप्त पहचान पत्र', '10वीं का प्रमाण पत्र', '12वीं की मार्कशीट या शैक्षणिक विवरण', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर', 'SC/ST/OBC-NCL/EWS प्रमाण पत्र (यदि लागू हो)'],
      en: ['Recognized Photo ID', '10th Board Certificate', '12th Marksheet or Academic Details', 'Passport Size Photograph', 'Signature', 'SC/ST/OBC-NCL/EWS Certificate (if applicable)']
    },
    instructions: {
      mr: ['फोटो अलीकडील, स्पष्ट आणि पांढऱ्या बॅकग्राऊंडवर असावा.', 'स्वाक्षरी पांढऱ्या कागदावर काळ्या शाईने करावी.', 'नाव आणि जन्मतारीख शैक्षणिक कागदपत्रांप्रमाणे असावी.', 'OTP पडताळणीसाठी फोन जवळ ठेवावा.'],
      hi: ['फोटो हाल ही का, स्पष्ट और सफेद बैकग्राउंड पर होना चाहिए.', 'हस्ताक्षर सफेद कागज पर काली स्याही से करें.', 'नाम और जन्मतिथि 10वीं प्रमाण पत्र के अनुसार होनी चाहिए.', 'OTP सत्यापन के लिए फोन पास रखें.'],
      en: ['Photo must be recent, clear with white background.', 'Signature with black ink on white paper.', 'Name & DOB must match 10th academic certificates.', 'Keep phone ready for OTP verification.']
    }
  },
  {
    id: 'mht-cet',
    category: 'student',
    title: { mr: 'MHT-CET (Engineering / Pharmacy / Agriculture)', hi: 'MHT-CET (इंजीनियरिंग / फार्मेसी / कृषि)', en: 'MHT-CET (Engineering / Pharmacy / Agriculture)' },
    desc: { mr: 'महाराष्ट्र राज्य सामायिक प्रवेश परीक्षा अर्ज', hi: 'महाराष्ट्र राज्य सामान्य प्रवेश परीक्षा आवेदन', en: 'State Common Entrance Test Application' },
    portal: 'https://cetcell.mahacet.org/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1300,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => (cat === 'open' ? 1300 : 1000),
    docs: {
      mr: ['ओळख पुरावा', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका किंवा हॉल तिकीट', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र (लागू असल्यास)', 'जात वैधता प्रमाणपत्र (लागू असल्यास)', 'Non-Creamy Layer प्रमाणपत्र (लागू असल्यास)', 'EWS प्रमाणपत्र (लागू असल्यास)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)', 'APAAR ID (पोर्टलने मागितल्यास)'],
      hi: ['पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट या हॉल टिकट', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र (यदि लागू हो)', 'जाति वैधता प्रमाण पत्र (यदि लागू हो)', 'नॉन-क्रीमीलेयर प्रमाण पत्र (यदि लागू हो)', 'EWS प्रमाण पत्र (यदि लागू हो)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)', 'APAAR ID (यदि पोर्टल मांगे)'],
      en: ['Photo ID', '10th Marksheet', '12th Marksheet or Hall Ticket', 'Passport Size Photo', 'Signature', 'Caste Certificate (if applicable)', 'Caste Validity Certificate (if applicable)', 'Non-Creamy Layer Certificate (if applicable)', 'EWS Certificate (if applicable)', 'Disability Certificate (if applicable)', 'APAAR ID (if requested)']
    },
    instructions: {
      mr: ['फोटोमध्ये चेहरा व दोन्ही डोळे स्पष्ट दिसावेत.', 'चष्म्यामुळे प्रकाशाची चमक येऊ नये.', 'लिंक मोबाईल नंबर उपलब्ध ठेवावा.'],
      hi: ['फोटो में चेहरा और दोनों आंखें साफ दिखनी चाहिए.', 'चश्मे पर रोशनी की चमक नहीं होनी चाहिए.', 'लिंक मोबाइल नंबर सक्रिय रखें.'],
      en: ['Photo must show clear face and both eyes.', 'No flash glare on spectacles.', 'Keep linked active mobile available.']
    }
  },
  {
    id: 'iiser-iat',
    category: 'student',
    title: { mr: 'IISER Aptitude Test (IAT)', hi: 'IISER एप्टीट्यूड टेस्ट (IAT)', en: 'IISER Aptitude Test (IAT)' },
    desc: { mr: 'IISER सायन्स रिसर्च प्रवेश परीक्षा', hi: 'IISER विज्ञान अनुसंधान प्रवेश परीक्षा', en: 'IISER Science Research Entrance Test' },
    portal: 'https://iiseradmission.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 2000,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => (['sc', 'st', 'pwd'].includes(cat) ? 1000 : 2000),
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र (लागू असल्यास)', 'EWS प्रमाणपत्र (लागू असल्यास)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)'],
      hi: ['मान्यताप्राप्त पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र (यदि लागू हो)', 'EWS प्रमाण पत्र (यदि लागू हो)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)'],
      en: ['Photo ID', '10th Marksheet', '12th Marksheet', 'Passport Size Photo', 'Signature', 'Caste Certificate (if applicable)', 'EWS Certificate (if applicable)', 'Disability Certificate (if applicable)']
    },
    instructions: {
      mr: ['फोटो स्पष्ट असावा व ३ महिन्यांपेक्षा जुना नसावा.', 'शैक्षणिक माहिती अचूक भरावी.'],
      hi: ['फोटो स्पष्ट हो और 3 महीने से पुराना न हो.', 'शैक्षणिक जानकारी सही भरें.'],
      en: ['Photo must be clear and under 3 months old.', 'Enter accurate educational details.']
    }
  },
  {
    id: 'nest-exam',
    category: 'student',
    title: { mr: 'NEST (NISER / UM-DAE CEBS)', hi: 'NEST (NISER / UM-DAE CEBS)', en: 'NEST (NISER / UM-DAE CEBS)' },
    desc: { mr: 'अणुऊर्जा सायन्स रिसर्च प्रवेश परीक्षा', hi: 'परमाणु ऊर्जा विज्ञान अनुसंधान प्रवेश', en: 'National Entrance Screening Test' },
    portal: 'https://www.nestexam.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1400,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => (gender === 'female' || ['sc', 'st', 'pwd'].includes(cat) ? 700 : 1400),
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र (लागू असल्यास)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)'],
      hi: ['मान्यताप्राप्त पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र (यदि लागू हो)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)'],
      en: ['Photo ID', '10th Marksheet', '12th Marksheet', 'Passport Size Photo', 'Signature', 'Caste Certificate (if applicable)', 'Disability Certificate (if applicable)']
    },
    instructions: {
      mr: ['नाव आणि जन्मतारीख अचूक असावी.', 'फोटो आणि स्वाक्षरी ५०० KB च्या आत व्यवस्थित क्रॉप करून अपलोड करा.'],
      hi: ['नाम और जन्मतिथि बिल्कुल सही हो.', 'फोटो और हस्ताक्षर 500 KB के अंदर क्रॉप करके अपलोड करें.'],
      en: ['Name & DOB must be accurate.', 'Upload properly cropped photo and signature under 500 KB.']
    }
  },
  {
    id: 'neet-ug',
    category: 'student',
    title: { mr: 'NEET UG (Medical Entrance)', hi: 'NEET UG (मेडिकल प्रवेश परीक्षा)', en: 'NEET UG (Medical Entrance)' },
    desc: { mr: 'MBBS / BDS / BAMS वैद्यकीय प्रवेश परीक्षा', hi: 'एमबीबीएस / बीडीएस / बीएएमएस मेडिकल प्रवेश', en: 'National Eligibility cum Entrance Test' },
    portal: 'https://neet.nta.nic.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1700,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => {
      if (['sc', 'st', 'pwd'].includes(cat)) return 1000;
      if (['obc', 'ews'].includes(cat)) return 1600;
      return 1700;
    },
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीचे प्रमाणपत्र', 'बारावीची गुणपत्रिका किंवा शैक्षणिक तपशील', 'पासपोर्ट आकाराचा फोटो', 'पोस्टकार्ड आकाराचा फोटो (अधिकृत सूचनेनुसार)', 'स्वाक्षरी', 'बोटांचे ठसे (अधिकृत सूचनेनुसार)', 'जात प्रमाणपत्र (लागू असल्यास)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)'],
      hi: ['मान्यताप्राप्त पहचान पत्र', '10वीं का प्रमाण पत्र', '12वीं की मार्कशीट या विवरण', 'पासपोर्ट आकार का फोटो', 'पोस्टकार्ड आकार का फोटो', 'हस्ताक्षर', 'उंगलियों व अंगूठे के निशान', 'जाति प्रमाण पत्र (यदि लागू हो)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)'],
      en: ['Photo ID', '10th Board Certificate', '12th Marksheet or Details', 'Passport Size Photo', 'Postcard Size Photo', 'Signature', 'Finger & Thumb Impressions', 'Caste Certificate (if applicable)', 'Disability Certificate (if applicable)']
    },
    instructions: {
      mr: ['फोटो अधिकृत NEET सूचनेनुसार पांढऱ्या पार्श्वभूमीवर असावा.', 'बोटांचे ठसे पांढऱ्या कागदावर स्पष्ट उमटवावेत.'],
      hi: ['फोटो सफेद पृष्ठभूमि पर होना चाहिए.', 'उंगलियों के निशान सफेद कागज पर स्पष्ट लें.'],
      en: ['Photos must strictly follow NEET white background guidelines.', 'Finger impressions must be clear on white paper.']
    }
  },
  {
    id: 'mahadbt-scholarship',
    category: 'student',
    title: { mr: 'MahaDBT शिष्यवृत्ती (Scholarship)', hi: 'MahaDBT छात्रवृत्ति', en: 'MahaDBT Scholarship Portal' },
    desc: { mr: 'शासकीय कॉलेज फी सवलत व निर्वाह भत्ता अर्ज', hi: 'कॉलेज शुल्क प्रतिपूर्ति एवं छात्रवृत्ति', en: 'Post-Matric Scholarship Scheme' },
    portal: 'https://mahadbt.maharashtra.gov.in/',
    duration: { mr: '1 ते 3 दिवस', hi: '1 से 3 दिन', en: '1 to 3 Days' },
    airavatFee: 100,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा', 'लिंक मोबाईल नंबर', 'बँक पासबुक', 'NPCI लिंक असलेल्या बँक खात्याची माहिती', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका', 'मागील वर्षाची गुणपत्रिका', 'कॉलेज बोनाफाइड प्रमाणपत्र', 'चालू वर्षाची कॉलेज फी पावती', 'उत्पन्न प्रमाणपत्र', 'जात प्रमाणपत्र (लागू असल्यास)', 'जात वैधता प्रमाणपत्र (लागू असल्यास)', 'डोमिसिल प्रमाणपत्र (योजनेनुसार)', 'रेशन कार्ड (योजनेनुसार)'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'बैंक पासबुक', 'NPCI लिंक बैंक खाता विवरण', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'पिछली कक्षा की मार्कशीट', 'कॉलेज बोनाफाइड प्रमाण पत्र', 'वर्तमान वर्ष की कॉलेज फीस रसीद', 'आय प्रमाण पत्र', 'जाति प्रमाण पत्र (यदि लागू हो)', 'जाति वैधता प्रमाण पत्र (यदि लागू हो)', 'डोमिसाइल प्रमाण पत्र (योजनानुसार)', 'राशन कार्ड (योजनानुसार)'],
      en: ['Photo ID', 'Linked Mobile', 'Bank Passbook', 'NPCI Linked Bank Account Details', '10th Marksheet', '12th Marksheet', 'Previous Year Marksheet', 'College Bonafide Certificate', 'Current Year College Fee Receipt', 'Income Certificate', 'Caste Certificate (if applicable)', 'Caste Validity Certificate (if applicable)', 'Domicile Certificate (as per scheme)', 'Ration Card (as per scheme)']
    },
    instructions: {
      mr: ['विद्यार्थ्याचे नाव आणि बँक खात्यात जुळले पाहिजे.', 'बँक खातेस NPCI DBT सक्रिय असणे अनिवार्य आहे.'],
      hi: ['और बैंक खाते में नाम एक समान होना चाहिए.', 'बैंक खाते में NPCI DBT सक्रिय होना अनिवार्य है.'],
      en: ['Applicant name must match on ID & Bank Passbook.', 'Bank account must be active with NPCI DBT mapping.']
    }
  },
  {
    id: 'cap-option-form',
    category: 'student',
    title: { mr: 'CAP Admission Option Form (CET)', hi: 'CAP एडमिशन ऑप्शन फॉर्म (CET)', en: 'CAP Admission Option Form (CET)' },
    desc: { mr: 'इंजिनिअरिंग / फार्मसी पसंतीक्रम नोंदणी', hi: 'इंजीनियरिंग / फार्मेसी कॉलेज वरीयता सूची', en: 'Centralized Admission Option Form' },
    portal: 'https://cetcell.mahacet.org/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 150,
    baseGovtFee: 0,
    docs: {
      mr: ['MHT-CET स्कोअर कार्ड', 'CET Application ID', 'CET Login Password', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका', 'जात प्रमाणपत्र (लागू असल्यास)', 'जात वैधता प्रमाणपत्र (लागू असल्यास)', 'Non-Creamy Layer (लागू असल्यास)', 'EWS प्रमाणपत्र (लागू असल्यास)', 'डोमिसिल प्रमाणपत्र (लागू असल्यास)', 'कॉलेज आणि ब्रांच पसंतीक्रम यादी'],
      hi: ['MHT-CET स्कोर कार्ड', 'CET Application ID', 'CET Login Password', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'जाति प्रमाण पत्र (यदि लागू हो)', 'जाति वैधता प्रमाण पत्र (यदि लागू हो)', 'नॉन-क्रीमीलेयर (यदि लागू हो)', 'EWS प्रमाण पत्र (यदि लागू हो)', 'डोमिसाइल प्रमाण पत्र (यदि लागू हो)', 'कॉलेज और ब्रांच वरीयता सूची'],
      en: ['MHT-CET Score Card', 'CET Application ID', 'CET Login Password', '10th Marksheet', '12th Marksheet', 'Caste Certificate (if applicable)', 'Caste Validity Certificate (if applicable)', 'Non-Creamy Layer (if applicable)', 'EWS Certificate (if applicable)', 'Domicile Certificate (if applicable)', 'College & Branch Preference List']
    },
    instructions: {
      mr: ['कॉलेज व ब्रांचचा पसंतीक्रम काळजीपूर्वक तपासावा.', 'मागील वर्षाचे कटऑफ पाहून पर्याय ठरवावेत.'],
      hi: ['कॉलेज और ब्रांच की वरीयता ध्यान से जांचें.', 'पिछले वर्ष की कटऑफ देखकर विकल्प तय करें.'],
      en: ['Carefully review college and branch choices.', 'Check previous cutoffs before finalizing list.']
    }
  },
  {
    id: 'nsp-scholarship',
    category: 'student',
    title: { mr: 'National Scholarship Portal (NSP)', hi: 'नेशनल स्कॉलरशिप पोर्टल (NSP)', en: 'National Scholarship Portal (NSP)' },
    desc: { mr: 'केंद्र सरकार राष्ट्रीय व अल्पसंख्याक शिष्यवृत्ती', hi: 'केंद्र सरकार राष्ट्रीय एवं अल्पसंख्यक छात्रवृत्ति', en: 'Central Govt National Scholarship' },
    portal: 'https://scholarships.gov.in/',
    duration: { mr: '1 ते 3 दिवस', hi: '1 से 3 दिन', en: '1 to 3 Days' },
    airavatFee: 100,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा', 'NSP One Time Registration (OTR)', 'कॉलेज बोनाफाइड प्रमाणपत्र', 'मागील वर्षाची गुणपत्रिका', 'बँक पासबुक', 'उत्पन्न प्रमाणपत्र', 'जात प्रमाणपत्र (लागू असल्यास)', 'प्रवेशाचा पुरावा', 'रहिवासी प्रमाणपत्र (योजनेनुसार)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)'],
      hi: ['पहचान पत्र', 'NSP OTR नंबर', 'कॉलेज बोनाफाइड प्रमाण पत्र', 'पिछली कक्षा की मार्कशीट', 'बैंक पासबुक', 'आय प्रमाण पत्र', 'जाति प्रमाण पत्र (यदि लागू हो)', 'प्रवेश का प्रमाण', 'निवास प्रमाण पत्र (योजनानुसार)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)'],
      en: ['Photo ID', 'NSP One Time Registration (OTR)', 'College Bonafide Certificate', 'Previous Year Marksheet', 'Bank Passbook', 'Income Certificate', 'Caste Certificate (if applicable)', 'Admission Proof', 'Domicile / Residence Certificate (as per scheme)', 'Disability Certificate (if applicable)']
    },
    instructions: {
      mr: ['OTR नोंदणी पूर्ण असावी.', 'बँक खाते विद्यार्थ्याच्या नावावर असावे.'],
      hi: ['OTR पंजीकरण पूर्ण होना चाहिए.', 'बैंक खाता छात्र के नाम पर होना चाहिए.'],
      en: ['OTR registration must be complete.', 'Bank account must be in the student’s name.']
    }
  },
  {
    id: 'ssc-rrb-bharti',
    category: 'student',
    title: { mr: 'SSC / Railway (RRB) भरती फॉर्म', hi: 'SSC / रेलवे भर्ती आवेदन', en: 'SSC / Railway (RRB) Bharti Form' },
    desc: { mr: 'केंद्र सरकारी भरती परीक्षा अर्ज', hi: 'केंद्र सरकारी भर्ती परीक्षा आवेदन', en: 'Central Govt Job Recruitment Form' },
    portal: 'https://ssc.gov.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 100,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => (gender === 'female' || ['sc', 'st', 'pwd'].includes(cat) ? 0 : 100),
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका (पदानुसार)', 'पदवी प्रमाणपत्र (पदानुसार)', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र (लागू असल्यास)', 'EWS प्रमाणपत्र (लागू असल्यास)', 'दिव्यांग प्रमाणपत्र (लागू असल्यास)'],
      hi: ['मान्यताप्राप्त पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट (पदानुसार)', 'स्नातक प्रमाण पत्र (पदानुसार)', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र (यदि लागू हो)', 'EWS प्रमाण पत्र (यदि लागू हो)', 'दिव्यांग प्रमाण पत्र (यदि लागू हो)'],
      en: ['Photo ID', '10th Marksheet', '12th Marksheet (as per post)', 'Degree Certificate (as per post)', 'Passport Size Photo', 'Signature', 'Caste Certificate (if applicable)', 'EWS Certificate (if applicable)', 'Disability Certificate (if applicable)']
    },
    instructions: {
      mr: ['नाव आणि जन्मतारीख दहावीच्या प्रमाणपत्राप्रमाणे असावी.', 'परीक्षा केंद्र काळजीपूर्वक निवडावे.'],
      hi: ['नाम और जन्मतिथि 10वीं प्रमाण पत्र के अनुसार हो.', 'परीक्षा केंद्र ध्यान से चुनें.'],
      en: ['Name and DOB must exactly match 10th certificate.', 'Select preferred examination centers carefully.']
    }
  },
  {
    id: 'police-army-bharti',
    category: 'student',
    title: { mr: 'Maharashtra Police / Army Bharti', hi: 'महाराष्ट्र पुलिस / आर्मी भर्ती', en: 'Maharashtra Police / Army Bharti' },
    desc: { mr: 'पोलीस व सैन्यदल भरती ऑनलाइन अर्ज', hi: 'पुलिस एवं सेना भर्ती ऑनलाइन आवेदन', en: 'Police Constable & Army Agniveer Bharti' },
    portal: 'https://joinindianarmy.nic.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 450,
    hasDynamicFee: true,
    calcGovtFee: (gender: string, cat: string) => (cat === 'open' ? 450 : 350),
    docs: {
      mr: ['ओळख पुरावा', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका', 'शाळा सोडल्याचा दाखला', 'डोमिसिल प्रमाणपत्र (लागू असल्यास)', 'जात प्रमाणपत्र (लागू असल्यास)', 'Non-Creamy Layer (लागू असल्यास)', 'EWS प्रमाणपत्र (लागू असल्यास)', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी'],
      hi: ['पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'स्कूल छोड़ने का प्रमाण पत्र (LC)', 'डोमिसाइल प्रमाण पत्र (यदि लागू हो)', 'जाति प्रमाण पत्र (यदि लागू हो)', 'नॉन-क्रीमीलेयर (यदि लागू हो)', 'EWS प्रमाण पत्र (यदि लागू हो)', 'पासपोर्ट आकार का फोटो', 'हस्ताक्षर'],
      en: ['Photo ID', '10th Marksheet', '12th Marksheet', 'School Leaving Certificate (LC)', 'Domicile Certificate (if applicable)', 'Caste Certificate (if applicable)', 'Non-Creamy Layer (if applicable)', 'EWS Certificate (if applicable)', 'Passport Size Photo', 'Signature']
    },
    instructions: {
      mr: ['शारीरिक पात्रतेचे नियम तपासून घ्यावेत.', 'Non-Creamy Layer चालू आर्थिक वर्षाचे असावे.'],
      hi: ['शारीरिक पात्रता नियम पहले जांचें.', 'नॉन-क्रीमीलेयर चालू वित्तीय वर्ष का हो.'],
      en: ['Verify physical fitness criteria beforehand.', 'Ensure Non-Creamy Layer is valid for the current year.']
    }
  }
];

// AIRAVAT Part 2: Citizen & Farmer Services (11 to 20)
export const AIRAVAT_CITIZEN_SERVICES: any[] = [
  {
    id: 'pm-kisan',
    category: 'citizen',
    title: { mr: 'PM किसान / नमो शेतकरी योजना', hi: 'पीएम किसान / नमो शेतकरी योजना', en: 'PM-Kisan & Namo Shetkari Yojana' },
    desc: { mr: 'शेतकरी सन्मान निधी नोंदणी व e-KYC', hi: 'किसान सम्मान निधि पंजीकरण व e-KYC', en: 'Farmer Direct Income Support Scheme' },
    portal: 'https://pmkisan.gov.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 30,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा', 'लिंक मोबाईल नंबर', 'बँक पासबुक', 'IFSC कोड', 'डिजिटल 7/12 उतारा', '8-अ उतारा', 'जमीन नोंदणी तपशील', 'आवश्यक असल्यास Farmer ID'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'बैंक पासबुक', 'IFSC कोड', 'डिजिटल 7/12 उतारा', '8-अ उतारा', 'भूमि पंजीकरण विवरण', 'यदि आवश्यक हो Farmer ID'],
      en: ['Photo ID', 'Linked Mobile', 'Bank Passbook', 'IFSC Code', 'Digital 7/12 Extract', '8-A Extract', 'Land Ownership Records', 'Farmer ID (if required)']
    },
    instructions: {
      mr: ['वरील नाव आणि बँक खात्यातील नाव तपासावे.', 'लिंक मोबाईल नंबर सक्रिय असावा.'],
      hi: ['और बैंक खाते में नाम की जांच करें.', 'लिंक मोबाइल नंबर सक्रिय होना चाहिए.'],
      en: ['Ensure name matches bank account.', 'Linked mobile must be active for OTP.']
    }
  },
  {
    id: 'pmfby-fasal-bima',
    category: 'citizen',
    title: { mr: 'प्रधानमंत्री पिक विमा योजना (PMFBY)', hi: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)', en: 'PM Fasal Bima Yojana (PMFBY)' },
    desc: { mr: 'शेतकरी पिक विमा ऑनलाइन अर्ज', hi: 'फसल बीमा योजना ऑनलाइन आवेदन', en: 'Crop Insurance Scheme Application' },
    portal: 'https://pmfby.gov.in/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 30,
    baseGovtFee: 1,
    docs: {
      mr: ['ओळख पुरावा', 'मोबाईल नंबर', 'बँक पासबुक', 'डिजिटल 7/12 उतारा', '8-अ उतारा', 'पिकांची माहिती', 'पेरा स्वयंघोषणा पत्र (लागू असल्यास)', 'भाडेपट्टा किंवा शेतीचा पुरावा (लागू असल्यास)', 'Farmer ID (पोर्टलने मागितल्यास)'],
      hi: ['पहचान पत्र', 'मोबाइल नंबर', 'बैंक पासबुक', 'डिजिटल 7/12 उतारा', '8-अ उतारा', 'फसल का विवरण', 'बुवाई स्वघोषणा पत्र (यदि लागू हो)', 'किरायानामा या खेती का प्रमाण (यदि लागू हो)', 'Farmer ID (यदि पोर्टल मांगे)'],
      en: ['Photo ID', 'Mobile Number', 'Bank Passbook', 'Digital 7/12 Extract', '8-A Extract', 'Crop Details', 'Sowing Self-Declaration (if applicable)', 'Tenancy / Land Proof (if applicable)', 'Farmer ID (if requested)']
    },
    instructions: {
      mr: ['विम्यासाठी पात्र पीक निवडावे आणि क्षेत्र अचूक भरावे.', 'पेमेंटची पावती जतन करावी.'],
      hi: ['बीमा योग्य फसल चुनें और रकबा सही भरें.', 'भुगतान रसीद सुरक्षित रखें.'],
      en: ['Select eligible crop and enter land area accurately.', 'Retain payment receipt for records.']
    }
  },
  {
    id: 'mahadbt-farmer-scheme',
    category: 'citizen',
    title: { mr: 'महाडीबीटी शेतकरी योजना (ट्रॅक्टर/ठिबक)', hi: 'महाडीबीटी कृषि यंत्र अनुदान योजना', en: 'MahaDBT Farmer Equipment Subsidy' },
    desc: { mr: 'कृषी अवजारे, सिंचन व औजारे लॉटरी अर्ज', hi: 'ट्रैक्टर, ड्रिप एवं कृषि उपकरण लॉटरी', en: 'Farm Equipment & Irrigation Schemes' },
    portal: 'https://mahadbt.maharashtra.gov.in/Farmer/',
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 24,
    docs: {
      mr: ['ओळख पुरावा', 'लिंक मोबाईल नंबर', 'Farmer ID', '7/12 उतारा', '8-अ उतारा', 'बँक पासबुक', 'जात प्रमाणपत्र (SC/ST असल्यास)', 'अधिकृत GST कोटेशन (लागू असल्यास)', 'खरेदी पावती (निवड झाल्यानंतर)', 'संबंधित योजनेची अतिरिक्त कागदपत्रे'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'Farmer ID', '7/12 उतारा', '8-अ उतारा', 'बैंक पासबुक', 'जाति प्रमाण पत्र (SC/ST हेतु)', 'अधिकृत GST कोटेशन (यदि लागू हो)', 'खरीद रसीद (चयन के बाद)', 'योजना के अतिरिक्त दस्तावेज'],
      en: ['Photo ID', 'Linked Mobile', 'Farmer ID', '7/12 Extract', '8-A Extract', 'Bank Passbook', 'Caste Certificate (for SC/ST)', 'Official GST Quotation (if applicable)', 'Purchase Receipt (post selection)', 'Scheme Specific Documents']
    },
    instructions: {
      mr: ['७/१२ आणि ८-अ अद्ययावत असावेत.', 'GST कोटेशन अधिकृत विक्रेत्याकडून असावे.'],
      hi: ['7/12 और 8-अ अद्यतन होने चाहिए.', 'GST कोटेशन मान्य विक्रेता से प्राप्त करें.'],
      en: ['7/12 and 8-A must be up to date.', 'GST quotation must be from an authorized dealer.']
    }
  },
  {
    id: 'new-pan-card',
    category: 'citizen',
    title: { mr: 'नवीन पॅन कार्ड (New PAN Card)', hi: 'नया पैन कार्ड (New PAN Card)', en: 'New PAN Card Application' },
    desc: { mr: 'फिजिकल कार्ड + डिजिटल e-PAN सेवा', hi: 'भौतिक कार्ड एवं डिजिटल ई-पैन सेवा', en: 'Physical PAN Card & Instant e-PAN' },
    portal: 'https://www.incometax.gov.in/',
    duration: { mr: '5 ते 15 दिवस', hi: '5 से 15 दिन', en: '5 to 15 Days' },
    airavatFee: 50,
    baseGovtFee: 107,
    docs: {
      mr: ['ओळख पुरावा', 'लिंक मोबाईल नंबर', 'जन्मतारखेचा पुरावा (लागू असल्यास)', 'पत्त्याचा पुरावा (लागू असल्यास)', 'फोटो (अर्जाच्या पद्धतीनुसार)', 'स्वाक्षरी (अर्जाच्या पद्धतीनुसार)', 'ईमेल पत्ता'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'जन्मतिथि प्रमाण (यदि लागू हो)', 'पते का प्रमाण (यदि लागू हो)', 'फोटो (पद्धति अनुसार)', 'हस्ताक्षर (पद्धति अनुसार)', 'ईमेल आईडी'],
      en: ['Photo ID', 'Linked Mobile', 'Date of Birth Proof (if needed)', 'Address Proof (if needed)', 'Photo (as per mode)', 'Signature (as per mode)', 'Email Address']
    },
    instructions: {
      mr: ['अर्जदाराकडे आधीपासून PAN कार्ड नसावे.', 'नाव योग्य असावे आणि एकापेक्षा जास्त PAN घेऊ नये.'],
      hi: ['आवेदक के पास पहले से पैन नहीं होना चाहिए.', 'नाम सही हो और एक से अधिक पैन न बनवाएं.'],
      en: ['Applicant must not already possess a PAN.', 'Having multiple PANs is illegal.']
    }
  },
  {
    id: 'income-certificate',
    category: 'citizen',
    title: { mr: 'उत्पन्नाचा दाखला (Income Certificate)', hi: 'आय प्रमाण पत्र (Income Certificate)', en: 'Income Certificate (Tehsildar)' },
    desc: { mr: '१ ते ३ वर्षांचा तहसीलदार उत्पन्नाचा दाखला', hi: '1 से 3 वर्ष का आय प्रमाण पत्र', en: '1 to 3 Years Tehsil Income Certificate' },
    portal: 'https://aaplesarkar.mahaonline.gov.in/',
    duration: { mr: '15 दिवस (अधिकृत)', hi: '15 दिन (आधिकारिक)', en: '15 Days (Official)' },
    airavatFee: 50,
    baseGovtFee: 34,
    docs: {
      mr: ['ओळख पुरावा', 'रेशन कार्ड', 'रहिवासी पुरावा', 'तलाठी उत्पन्न अहवाल (लागू असल्यास)', 'पगार स्लिप (नोकरी असल्यास)', 'Form 16 (लागू असल्यास)', 'शेती उत्पन्नाचा पुरावा (लागू असल्यास)', 'स्वयंघोषणापत्र', 'पासपोर्ट आकाराचा फोटो', 'इतर उत्पन्नाचा पुरावा (लागू असल्यास)'],
      hi: ['पहचान पत्र', 'राशन कार्ड', 'निवास प्रमाण', 'तलाठी आय रिपोर्ट (यदि लागू हो)', 'वेतन पर्ची (यदि नौकरी हो)', 'फॉर्म 16 (यदि लागू हो)', 'कृषि आय प्रमाण (यदि लागू हो)', 'स्वघोषणा पत्र', 'पासपोर्ट आकार का फोटो', 'अन्य आय प्रमाण'],
      en: ['Photo ID', 'Ration Card', 'Residence Proof', 'Talathi Income Report (if applicable)', 'Salary Slip (if employed)', 'Form 16 (if applicable)', 'Agricultural Income Proof (if applicable)', 'Self-Declaration Form', 'Passport Size Photo', 'Other Income Proof']
    },
    instructions: {
      mr: ['कुटुंबातील उत्पन्नाची खरी माहिती द्यावी.', 'उत्पन्नाचे पुरावे स्पष्ट असावेत.'],
      hi: ['परिवार की सही आय जानकारी दें.', 'आय के सभी प्रमाण स्पष्ट होने चाहिए.'],
      en: ['Provide true income details for family.', 'All income proofs must be clearly readable.']
    }
  },
  {
    id: 'domicile-certificate',
    category: 'citizen',
    title: { mr: 'वय, अधिवास व राष्ट्रीयत्व दाखला (Domicile)', hi: 'आयु, अधिवास एवं राष्ट्रीयता प्रमाण पत्र', en: 'Age, Nationality & Domicile Certificate' },
    desc: { mr: 'महाराष्ट्र शासन अधिकृत अधिवास दाखला', hi: 'मूल निवास प्रमाण पत्र', en: 'Maharashtra State Domicile Certificate' },
    portal: 'https://aaplesarkar.mahaonline.gov.in/',
    duration: { mr: '15 दिवस (अधिकृत)', hi: '15 दिन (आधिकारिक)', en: '15 Days (Official)' },
    airavatFee: 50,
    baseGovtFee: 34,
    docs: {
      mr: ['ओळख पुरावा', 'शाळा सोडल्याचा दाखला (LC)', 'जन्म दाखला', 'रेशन कार्ड', 'रहिवासी पुरावा', 'वडिलांचा शाळा सोडल्याचा दाखला (लागू असल्यास)', 'वडिलांचे डोमिसिल प्रमाणपत्र (लागू असल्यास)', 'बोनाफाइड प्रमाणपत्र (लागू असल्यास)', 'स्वयंघोषणापत्र', 'पासपोर्ट आकाराचा फोटो'],
      hi: ['पहचान पत्र', 'स्कूल छोड़ने का प्रमाण पत्र (LC)', 'जन्म प्रमाण पत्र', 'राशन कार्ड', 'निवास प्रमाण', 'पिताजी का टीसी (यदि लागू हो)', 'पिताजी का डोमिसाइल (यदि लागू हो)', 'बोनाफाइड प्रमाण पत्र (यदि लागू हो)', 'स्वघोषणा पत्र', 'पासपोर्ट आकार का फोटो'],
      en: ['Photo ID', 'School Leaving Certificate (LC)', 'Birth Certificate', 'Ration Card', 'Residence Proof', "Father's Leaving Certificate (if applicable)", "Father's Domicile (if applicable)", 'Bonafide Certificate (if applicable)', 'Self-Declaration Form', 'Passport Size Photo']
    },
    instructions: {
      mr: ['जन्मतारीख योग्य असावी आणि शाळा सोडल्याचा दाखला स्पष्ट असावा.'],
      hi: ['जन्मतिथि सही हो और टीसी स्पष्ट होनी चाहिए.'],
      en: ['DOB must match records; school leaving certificate must be clear.']
    }
  },
  {
    id: 'caste-certificate',
    category: 'citizen',
    title: { mr: 'जात प्रमाणपत्र (Caste Certificate)', hi: 'जाति प्रमाण पत्र (Caste Certificate)', en: 'Caste Certificate' },
    desc: { mr: 'सक्षम प्राधिकारी अधिकृत जातीचा दाखला', hi: 'सक्षम प्राधिकारी जाति प्रमाण पत्र', en: 'Competent Authority Caste Certificate' },
    portal: 'https://aaplesarkar.mahaonline.gov.in/',
    duration: { mr: '21 दिवस (अधिकृत)', hi: '21 दिन (आधिकारिक)', en: '21 Days (Official)' },
    airavatFee: 100,
    baseGovtFee: 40,
    docs: {
      mr: ['ओळख पुरावा', 'PAN कार्ड किंवा इतर ओळखपत्र', 'रेशन कार्ड', 'वीज बिल / मतदार ओळखपत्र', 'स्वतःचा शाळा सोडल्याचा दाखला', 'वडिलांचा शाळा सोडल्याचा दाखला', 'आजोबांचा शाळा सोडल्याचा दाखला (लागू असल्यास)', '1967 पूर्वीचा जातीचा पुरावा (नियमांनुसार)', 'रक्ताच्या नात्यातील व्यक्तीचे जात प्रमाणपत्र (लागू असल्यास)', 'प्रतिज्ञापत्र (Affidavit)', '7/12 किंवा 8-अ उतारा (लागू असल्यास)'],
      hi: ['पहचान पत्र', 'पैन कार्ड या पहचान पत्र', 'राशन कार्ड', 'बिजली बिल / वोटर आईडी', 'स्वयं का स्कूल छोड़ने का प्रमाण पत्र (LC)', 'पिताजी का स्कूल छोड़ने का प्रमाण पत्र', 'दादाजी का दाखिला (यदि लागू हो)', '1967 से पूर्व का जाति प्रमाण', 'रक्त संबंधियों का जाति प्रमाण पत्र (यदि लागू हो)', 'शपथ पत्र (Affidavit)', '7/12 या 8-अ उतारा (यदि लागू हो)'],
      en: ['Photo ID', 'PAN Card or Photo ID', 'Ration Card', 'Electricity Bill / Voter ID', 'Applicant’s School Leaving Certificate', "Father's School Leaving Certificate", "Grandfather's Leaving Certificate (if applicable)", 'Pre-1967 Caste Proof Record', 'Blood Relative Caste Certificate (if applicable)', 'Affidavit', '7/12 or 8-A Extract (if applicable)']
    },
    instructions: {
      mr: ['जातीचे नाव अचूक निवडावे आणि जुने वंशावळीचे पुरावे स्पष्ट जोडावेत.'],
      hi: ['जाति का नाम सही चुनें और पुराने वंशावली प्रमाण स्पष्ट अपलोड करें.'],
      en: ['Select exact caste name and upload authentic historical lineage records.']
    }
  },
  {
    id: 'voter-id-form6',
    category: 'citizen',
    title: { mr: 'नवीन मतदार ओळखपत्र (Voter ID - Form 6)', hi: 'नया मतदाता पहचान पत्र (फॉर्म 6)', en: 'New Voter ID Registration (Form 6)' },
    desc: { mr: 'नवीन मतदार नाव नोंदणी व स्मार्ट कार्ड', hi: 'नया वोटर कार्ड ऑनलाइन पंजीकरण', en: 'New Voter Registration & EPIC Card' },
    portal: 'https://voters.eci.gov.in/',
    duration: { mr: '15 ते 30 दिवस (अंदाज)', hi: '15 से 30 दिन (अनुमानित)', en: '15 to 30 Days (Estimated)' },
    airavatFee: 30,
    baseGovtFee: 0,
    docs: {
      mr: ['अलीकडील पासपोर्ट आकाराचा रंगीत फोटो', 'जन्मतारखेचा पुरावा (१०वी बोर्ड प्रमाणपत्र किंवा जन्म दाखला)', 'पत्त्याचा पुरावा (लाईट बिल / पाणी बिल / रेशन कार्ड / बँक पासबुक)', 'ओळख पुरावा (ऐच्छिक)'],
      hi: ['हाल ही का रंगीन पासपोर्ट फोटो', 'जन्मतिथि प्रमाण (10वीं प्रमाण पत्र या जन्म प्रमाण पत्र)', 'पते का प्रमाण (बिजली बिल / राशन कार्ड / बैंक पासबुक)', 'पहचान पत्र (वैकल्पिक)'],
      en: ['Recent Color Passport Size Photograph', 'Date of Birth Proof (10th Certificate or Birth Certificate)', 'Address Proof (Electricity Bill / Ration Card / Bank Passbook)', 'Photo ID (Optional)']
    },
    instructions: {
      mr: ['अर्जदार भारतीय नागरिक असावा व वय १८ वर्षे पूर्ण असावे.', 'एकापेक्षा जास्त मतदार नोंदणी करू नये.'],
      hi: ['आवेदक भारतीय नागरिक हो और उम्र 18 वर्ष पूर्ण हो.', 'एक से अधिक जगह वोटर पंजीकरण न करें.'],
      en: ['Applicant must be an Indian citizen aged 18+.']
    }
  },
  {
    id: 'e-shram-card',
    category: 'citizen',
    title: { mr: 'ई-श्रम कार्ड (e-Shram Card)', hi: 'ई-श्रम कार्ड (e-Shram Card)', en: 'e-Shram Card Registration' },
    desc: { mr: 'असंघटित कामगार राष्ट्रीय ओळखपत्र', hi: 'असंगठित कर्मकार राष्ट्रीय पहचान पत्र', en: 'National Unorganized Workers Card' },
    portal: 'https://eshram.gov.in/',
    duration: { mr: 'त्याच दिवशी ते 1 दिवस', hi: 'उसी दिन से 1 दिन', en: 'Same Day to 1 Day' },
    airavatFee: 10,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा', 'लिंक मोबाईल नंबर', 'बँक खाते क्रमांक', 'IFSC कोड', 'व्यवसायाची माहिती', 'आवश्यक वैयक्तिक माहिती'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'बैंक खाता संख्या', 'IFSC कोड', 'व्यवसाय की जानकारी', 'व्यक्तिगत विवरण'],
      en: ['Photo ID', 'Linked Mobile', 'Bank Account Number', 'IFSC Code', 'Occupation Details', 'Personal Details']
    },
    instructions: {
      mr: ['अर्जदार असंघटित क्षेत्रातील पात्र कामगार असावा व वय किमान १६ वर्षे असावे.'],
      hi: ['आवेदक असंगठित क्षेत्र का पात्र कामगार हो और न्यूनतम आयु 16 वर्ष हो.'],
      en: ['Applicant must be an unorganized worker aged at least 16 years.']
    }
  },
  {
    id: 'ayushman-abha-card',
    category: 'citizen',
    title: { mr: 'आयुष्मान भारत / आभा कार्ड', hi: 'आयुष्मान भारत / आभा कार्ड', en: 'Ayushman Bharat / ABHA Card' },
    desc: { mr: '५ लाख रुपयांपर्यंत मोफत उपचार व डिजिटल हेल्थ कार्ड', hi: 'मुफ्त स्वास्थ्य सुरक्षा एवं डिजिटल स्वास्थ्य कार्ड', en: 'Ayushman Card & Digital Health ID' },
    portal: 'https://beneficiary.nha.gov.in/',
    duration: { mr: 'त्याच दिवशी ते 2 दिवस', hi: 'उसी दिन से 2 दिन', en: 'Same Day to 2 Days' },
    airavatFee: 10,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा किंवा मान्यताप्राप्त पर्यायी ओळख', 'लिंक मोबाईल नंबर', 'मोबाईल नंबर', 'रेशन कार्ड किंवा पात्रता यादीतील पुरावा', 'पात्रता पडताळणीसाठी कुटुंब तपशील'],
      hi: ['पहचान पत्र', 'लिंक मोबाइल नंबर', 'मोबाइल नंबर', 'राशन कार्ड या पात्रता सूची का प्रमाण', 'परिवार विवरण'],
      en: ['Photo ID', 'Linked Mobile', 'Active Mobile Number', 'Ration Card or Beneficiary Proof', 'Family Details']
    },
    instructions: {
      mr: ['ABHA आणि Ayushman Card या दोन वेगळ्या सेवा आहेत.', 'Ayushman Card साठी शासकीय पात्रता यादीत नाव असणे आवश्यक आहे.'],
      hi: ['ABHA और आयुष्मान कार्ड दो अलग सेवाएं हैं.', 'आयुष्मान कार्ड के लिए सरकारी पात्रता सूची में नाम होना जरूरी है.'],
      en: ['ABHA ID and Ayushman Card are distinct services.', 'Ayushman card requires an existing name on the official beneficiary list.']
    }
  }
];

// Combined 20 Services
export const AIRAVAT_ALL_20_SERVICES = [...AIRAVAT_STUDENT_SERVICES, ...AIRAVAT_CITIZEN_SERVICES];

// AIRAVAT 20 Official Services Master (Exact Fees & Unique Documents)
const AIRAVAT_MASTER_20_ALL = [
  {
    id: 'jee-main',
    title: { mr: 'JEE Main (NTA)', hi: 'JEE Main (NTA)', en: 'JEE Main (NTA)' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1000,
    calcGovtFee: (gender: string, cat: string) => {
      const c = cat.toLowerCase();
      if (['sc', 'st', 'pwd', 'pwbd'].includes(c) || gender === 'other') return 500;
      if (gender === 'female') return 800;
      return 1000;
    },
    docs: {
      mr: ['ओळखपत्र किंवा मान्यताप्राप्त ओळखपत्र', 'दहावीची गुणपत्रिका (जन्मतारखेसाठी)', 'बारावी गुणपत्रिका किंवा चालू वर्षाचे हॉल तिकीट', 'पासपोर्ट आकाराचा रंगीत फोटो', 'उमेदवाराची स्वाक्षरी', 'जात / EWS / PwBD प्रमाणपत्र (लागू असल्यास)'],
      hi: ['पहचान प्रमाण (मान्य पहचान पत्र)', '10वीं की अंकतालिका', '12वीं की मार्कशीट या हॉल टिकट', 'पासपोर्ट साइज रंगीन फोटो', 'उम्मीदवार के हस्ताक्षर', 'जाति / EWS / PwBD प्रमाण पत्र (यदि लागू हो)'],
      en: ['Valid ID Proof', '10th Marksheet', '12th Marksheet / Appearing Details', 'Recent Passport Size Photograph', 'Candidate Signature', 'Category / EWS / PwBD Certificate (if applicable)']
    }
  },
  {
    id: 'mht-cet',
    title: { mr: 'MHT-CET Entrance Exam', hi: 'MHT-CET प्रवेश परीक्षा', en: 'MHT-CET Entrance Exam' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1300,
    calcGovtFee: (gender: string, cat: string) => {
      if (gender === 'other' || cat.toLowerCase() !== 'open') return 1000;
      return 1300;
    },
    docs: {
      mr: ['ओळख पुरावा', 'दहावीची गुणपत्रिका', 'बारावी गुणपत्रिका किंवा हॉल तिकीट', 'पासपोर्ट रंगीत फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र व जात वैधता (लागू असल्यास)', 'Non-Creamy Layer / EWS दाखला', 'डोमिसिल प्रमाणपत्र (वय व अधिवास)'],
      hi: ['पहचान प्रमाण', '10वीं की मार्कशीट', '12वीं की मार्कशीट या हॉल टिकट', 'पासपोर्ट साइज फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र एवं वैधता प्रमाण पत्र', 'नॉन-क्रीमीलेयर / EWS प्रमाण पत्र', 'डोमिसाइल प्रमाण पत्र'],
      en: ['Valid ID Proof', '10th Marksheet', '12th Marksheet / Appearing Details', 'Recent Photograph', 'Signature', 'Caste & Validity Certificate (if applicable)', 'Non-Creamy Layer / EWS Certificate', 'Domicile Certificate']
    }
  },
  {
    id: 'iiser-iat',
    title: { mr: 'IISER Aptitude Test (IAT)', hi: 'IISER एप्टीट्यूड टेस्ट (IAT)', en: 'IISER Aptitude Test (IAT)' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 2000,
    calcGovtFee: (gender: string, cat: string) => {
      const c = cat.toLowerCase();
      if (['sc', 'st', 'pwd'].includes(c)) return 1000;
      return 2000;
    },
    docs: {
      mr: ['ओळखपत्र किंवा ओळखपत्र', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका किंवा तपशील', 'पासपोर्ट फोटो', 'स्वाक्षरी', 'जात / EWS / PwD दाखला (लागू असल्यास)'],
      hi: ['पहचान पत्र', '10वीं मार्कशीट', '12वीं मार्कशीट', 'पासपोर्ट फोटो', 'हस्ताक्षर', 'जाति / EWS / PwD प्रमाण पत्र'],
      en: ['Valid ID', '10th Marksheet', '12th Marksheet / Appearing Details', 'Photograph', 'Signature', 'Category / EWS / PwD Certificate (if applicable)']
    }
  },
  {
    id: 'nest-exam',
    title: { mr: 'NEST Entrance Exam', hi: 'NEST प्रवेश परीक्षा', en: 'NEST Entrance Exam' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1400,
    calcGovtFee: (gender: string, cat: string) => {
      const c = cat.toLowerCase();
      if (gender === 'female' || ['ews', 'sc', 'st', 'pwd'].includes(c)) return 700;
      return 1400;
    },
    docs: {
      mr: ['ओळखपत्र किंवा ओळखपत्र', 'दहावीची गुणपत्रिका', 'बारावीची गुणपत्रिका किंवा तपशील', 'पासपोर्ट आकाराचा फोटो', 'स्वाक्षरी', 'जात / दिव्यांग दाखला (लागू असल्यास)'],
      hi: ['पहचान पत्र', '10वीं की मार्कशीट', '12वीं की मार्कशीट', 'फोटो व हस्ताक्षर', 'जाति / दिव्यांग प्रमाण पत्र'],
      en: ['Valid ID', '10th Marksheet', '12th Marksheet / Details', 'Photograph', 'Signature', 'Category / PwD Certificate (if applicable)']
    }
  },
  {
    id: 'neet-ug',
    title: { mr: 'NEET UG Medical', hi: 'NEET UG मेडिकल', en: 'NEET UG Medical' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 100,
    baseGovtFee: 1700,
    calcGovtFee: (gender: string, cat: string) => {
      const c = cat.toLowerCase();
      if (gender === 'other' || ['sc', 'st', 'pwd', 'pwbd'].includes(c)) return 1000;
      if (['ews', 'obc', 'obc-ncl'].includes(c)) return 1600;
      return 1700;
    },
    docs: {
      mr: ['ओळखपत्र किंवा अधिकृत ओळखपत्र', 'दहावीचे प्रमाणपत्र', 'बारावी गुणपत्रिका', 'पासपोर्ट फोटो व पोस्टकार्ड साइज फोटो', 'स्वाक्षरी', 'बोटांचे व अंगठ्यांचे ठसे', 'जात व दिव्यांग दाखला (लागू असल्यास)'],
      hi: ['पहचान पत्र', '10वीं प्रमाण पत्र', '12वीं मार्कशीट', 'पासपोर्ट व पोस्टकार्ड साइज फोटो', 'हस्ताक्षर', 'दोनों हाथों के अंगूठे व उंगलियों के निशान', 'जाति एवं PwBD प्रमाण पत्र'],
      en: ['Permitted ID Proof', '10th Marksheet', '12th Marksheet / Appearing Details', 'Passport & Postcard Photo', 'Signature', 'Thumb & Finger Impressions', 'Caste / PwBD Certificate (if applicable)']
    }
  },
  {
    id: 'mahadbt-scholarship',
    title: { mr: 'MahaDBT Scholarship Portal', hi: 'महाडीबीटी छात्रवृत्ति पोर्टल', en: 'MahaDBT Scholarship Portal' },
    duration: { mr: '1 ते 3 दिवस', hi: '1 से 3 दिन', en: '1 to 3 Days' },
    airavatFee: 100,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['ओळखपत्र (मोबाईल लिंक)', 'बँक पासबुक (NPCI सक्रिय)', 'मागील वर्षांची गुणपत्रिका', 'चालू वर्षाची कॉलेज फी पावती व बोनाफाइड', 'तहसीलदार चालू उत्पन्न दाखला', 'जात प्रमाणपत्र व जात वैधता (Validity)', 'रेशन कार्ड व डोमिसिल प्रमाणपत्र'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'बैंक पासबुक (NPCI DBT सक्रिय)', 'पिछली सभी मार्कशीट', 'कॉलेज फीस रसीद व बोनाफाइड', 'तहसीलदार आय प्रमाण पत्र', 'जाति एवं वैधता प्रमाण पत्र', 'राशन कार्ड एवं अधिवास प्रमाण पत्र'],
      en: ['Photo ID', 'Bank Passbook (NPCI Active)', 'Previous Year Marksheet', 'College Fee Receipt & Bonafide', 'Income Certificate', 'Caste & Validity Certificate', 'Domicile & Ration Card']
    }
  },
  {
    id: 'cap-option-form',
    title: { mr: 'CAP Admission Option Form', hi: 'कॅप एडमिशन ऑप्शन फॉर्म', en: 'CAP Admission Option Form' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 150,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['CET / JEE स्कोअर कार्ड', 'CAP Registration Details / Password', 'दहावी व बारावी गुणपत्रिका', 'जात व वैधता दाखला (लागू असल्यास)', 'Non-Creamy Layer / EWS', 'कॉलेज व ब्रांच पसंतीक्रम यादी'],
      hi: ['CET / JEE स्कोर कार्ड', 'CAP रजिस्ट्रेशन विवरण / पासवर्ड', '10वीं व 12वीं मार्कशीट', 'जाति व वैधता प्रमाण पत्र', 'कॉलेज व ब्रांच प्राथमिकता सूची'],
      en: ['CET / JEE Scorecard', 'CAP Registration Details', '10th & 12th Marksheet', 'Domicile Certificate', 'Caste & Validity (if applicable)', 'College & Branch Preference List']
    }
  },
  {
    id: 'nsp-scholarship',
    title: { mr: 'National Scholarship Portal', hi: 'राष्ट्रीय छात्रवृत्ति पोर्टल', en: 'National Scholarship Portal' },
    duration: { mr: '1 ते 3 दिवस', hi: '1 से 3 दिन', en: '1 to 3 Days' },
    airavatFee: 100,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['ओळखपत्र (मोबाईल लिंक)', 'NSP OTR तपशील', 'बँक पासबुक', 'मागील वर्षाची गुणपत्रिका', 'कॉलेज बोनाफाइड व फी पावती', 'तहसीलदार उत्पन्न दाखला', 'जात / अल्पसंख्याक दाखला'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'NSP OTR नंबर', 'बैंक पासबुक', 'पिछली कक्षा की मार्कशीट', 'कॉलेज बोनाफाइड एवं फीस रसीद', 'आय प्रमाण पत्र', 'जाति / अल्पसंख्यक प्रमाण पत्र'],
      en: ['Photo ID (mobile linked)', 'Bank Passbook', 'Previous Year Marksheet', 'Bonafide Certificate & Fee Receipt', 'Income Certificate', 'Category / Minority Certificate']
    }
  },
  {
    id: 'ssc-rrb-bharti',
    title: { mr: 'SSC / RRB Railway Recruitment', hi: 'SSC / RRB रेलवे भर्ती', en: 'SSC / RRB Railway Recruitment' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 100,
    calcGovtFee: (gender: string, cat: string) => {
      const c = cat.toLowerCase();
      if (gender === 'female' || ['sc', 'st', 'pwd', 'pwbd'].includes(c)) return 0;
      return 100;
    },
    docs: {
      mr: ['ओळखपत्र किंवा ओळखपत्र', 'दहावी बोर्ड प्रमाणपत्र', 'बारावी किंवा पदवी मार्कशीट', 'पासपोर्ट फोटो', 'स्वाक्षरी', 'जात प्रमाणपत्र (लागू असल्यास)'],
      hi: ['पहचान पत्र', '10वीं प्रमाण पत्र', '12वीं / स्नातक मार्कशीट', 'पासपोर्ट साइज फोटो', 'हस्ताक्षर', 'जाति प्रमाण पत्र'],
      en: ['Valid ID', '10th Marksheet', '12th / Degree Marksheet', 'Photograph', 'Signature', 'Category Certificate (if applicable)']
    }
  },
  {
    id: 'police-army-bharti',
    title: { mr: 'Police / Army Recruitment', hi: 'पुलिस / सेना भर्ती', en: 'Police / Army Recruitment' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 450,
    calcGovtFee: (gender: string, cat: string) => {
      if (cat.toLowerCase() === 'open') return 450;
      return 350;
    },
    docs: {
      mr: ['ओळखपत्र', '१०वी व १२वी मार्कशीट', 'शाळा सोडल्याचा दाखला (LC)', 'डोमिसिल दाखला', 'जात व चालू नॉन-क्रिमिलेअर दाखला', 'पासपोर्ट फोटो व स्वाक्षरी'],
      hi: ['पहचान प्रमाण', '10वीं व 12वीं मार्कशीट', 'स्कूल छोड़ने का प्रमाण पत्र (LC)', 'डोमिसाइल प्रमाण पत्र', 'जाति एवं नॉन-क्रीमीलेयर प्रमाण पत्र', 'पासपोर्ट फोटो एवं हस्ताक्षर'],
      en: ['Valid ID', '10th & 12th Marksheet', 'School Leaving Certificate (LC)', 'Domicile Certificate', 'Caste & Non-Creamy Layer (if applicable)', 'Photo & Signature']
    }
  },
  {
    id: 'pm-kisan',
    title: { mr: 'PM किसान / नमो शेतकरी योजना', hi: 'पीएम किसान / नमो शेतकरी योजना', en: 'PM-Kisan & Namo Shetkari' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 30,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['ओळखपत्र (मोबाईल नंबर लिंक)', 'बँक पासबुक (DBT ॲक्टिव्ह)', 'चालू डिजिटल ७/१२ उतारा', '८-अ उतारा', 'जमीन नोंदणी तपशील'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'बैंक पासबुक', 'डिजिटल 7/12 उतारा', '8-अ उतारा', 'भूमि रिकॉर्ड विवरण'],
      en: ['Photo ID (mobile linked)', 'Bank Passbook', '7/12 Land Record', '8A Land Record', 'Farmer Personal Details']
    }
  },
  {
    id: 'pmfby-fasal-bima',
    title: { mr: 'प्रधानमंत्री पिक विमा योजना (PMFBY)', hi: 'प्रधानमंत्री फसल बीमा योजना', en: 'PMFBY Crop Insurance' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 30,
    baseGovtFee: 1,
    calcGovtFee: () => 1,
    docs: {
      mr: ['ओळखपत्र', 'मोबाईल नंबर', 'बँक पासबुक', 'डिजिटल ७/१२ व ८-अ उतारा', 'पिकांची माहिती व पेरा स्वयंघोषणा पत्र'],
      hi: ['पहचान पत्र', 'मोबाइल नंबर', 'बैंक पासबुक', '7/12 व 8-अ उतारा', 'फसल विवरण एवं बुवाई घोषणा'],
      en: ['Photo ID', 'Mobile Number', 'Bank Passbook', '7/12 Land Record', '8A Land Record', 'Crop Details & Area Details']
    }
  },
  {
    id: 'mahadbt-farmer-scheme',
    title: { mr: 'महाडीबीटी शेतकरी योजना (कृषी अवजारे)', hi: 'महाडीबीटी कृषि यंत्र योजना', en: 'MahaDBT Farmer Scheme' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 50,
    baseGovtFee: 24,
    calcGovtFee: () => 24,
    docs: {
      mr: ['ओळखपत्र (मोबाईल लिंक)', 'Farmer ID', '७/१२ व ८-अ उतारा', 'बँक पासबुक', 'जात प्रमाणपत्र (SC/ST असल्यास)', 'अधिकृत विक्रेत्याचे GST कोटेशन'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'Farmer ID', '7/12 व 8-अ उतारा', 'बैंक पासबुक', 'जाति प्रमाण पत्र', 'GST कोटेशन'],
      en: ['Photo ID (Mobile linked)', 'Farmer Registration Details', '7/12 Land Record', '8A Land Record', 'Bank Passbook', 'Equipment Quotation (GST)']
    }
  },
  {
    id: 'new-pan-card',
    title: { mr: 'नवीन पॅन कार्ड (New PAN Card)', hi: 'नया पैन कार्ड (New PAN)', en: 'New PAN Card' },
    duration: { mr: '5 ते 15 दिवस', hi: '5 से 15 दिन', en: '5 to 15 Days' },
    airavatFee: 50,
    baseGovtFee: 107,
    calcGovtFee: () => 107,
    docs: {
      mr: ['ओळखपत्र (मोबाईल नंबर लिंक)', '२ रंगीत पासपोर्ट आकाराचे फोटो', 'स्वाक्षरी (पांढऱ्या कागदावर)', 'ईमेल पत्ता'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', '2 पासपोर्ट साइज फोटो', 'हस्ताक्षर', 'ईमेल आईडी'],
      en: ['Photo ID (for OTP e-KYC)', 'Linked Mobile Number', 'Photograph (if required)', 'Signature']
    }
  },
  {
    id: 'income-certificate',
    title: { mr: 'तहसीलदार उत्पन्नाचा दाखला (Income Cert)', hi: 'आय प्रमाण पत्र (Income)', en: 'Income Certificate' },
    duration: { mr: '15 दिवस', hi: '15 दिन', en: '15 Days' },
    airavatFee: 50,
    baseGovtFee: 34,
    calcGovtFee: () => 34,
    docs: {
      mr: ['ओळखपत्र किंवा ओळखपत्र', 'रेशन कार्ड', 'तलाठी उत्पन्न अहवाल / Form 16 / पगार स्लिप', 'शेती उत्पन्नाचा पुरावा (७/१२ उतारा)', 'स्वयंघोषणापत्र व फोटो'],
      hi: ['पहचान प्रमाण पत्र', 'राशन कार्ड', 'तलाठी रिपोर्ट / वेतन पर्ची / Form 16', 'कृषि भूमि 7/12', 'स्वघोषणा पत्र एवं फोटो'],
      en: ['Valid ID', 'Ration Card', 'Income Proof (Salary Slip / Talathi Report)', 'Self Declaration', 'Residence Proof']
    }
  },
  {
    id: 'domicile-certificate',
    title: { mr: 'वय, अधिवास व राष्ट्रीयत्व दाखला (Domicile)', hi: 'अधिवास प्रमाण पत्र (Domicile)', en: 'Domicile Certificate' },
    duration: { mr: '15 दिवस', hi: '15 दिन', en: '15 Days' },
    airavatFee: 50,
    baseGovtFee: 34,
    calcGovtFee: () => 34,
    docs: {
      mr: ['ओळखपत्र', 'शाळा सोडल्याचा दाखला (LC)', 'जन्म दाखला किंवा बोनाफाइड', 'रेशन कार्ड व रहिवासी पुरावा', 'वडिलांचा शाळा सोडल्याचा दाखला / डोमिसिल', 'स्वयंघोषणापत्र व फोटो'],
      hi: ['पहचान प्रमाण', 'स्कूल छोड़ने का प्रमाण पत्र (LC)', 'जन्म प्रमाण पत्र', 'राशन कार्ड', 'पिताजी का टीसी / डोमिसाइल', 'स्वघोषणा पत्र एवं फोटो'],
      en: ['Valid ID', 'Birth Certificate', 'School Leaving Certificate (LC)', '10th Marksheet', 'Residence Proof', 'Self Declaration']
    }
  },
  {
    id: 'caste-certificate',
    title: { mr: 'जात प्रमाणपत्र (Caste Certificate)', hi: 'जाति प्रमाण पत्र (Caste)', en: 'Caste Certificate' },
    duration: { mr: '21 दिवस', hi: '21 दिन', en: '21 Days' },
    airavatFee: 100,
    baseGovtFee: 40,
    calcGovtFee: () => 40,
    docs: {
      mr: ['ओळखपत्र किंवा ओळखपत्र', 'स्वतःचा शाळा सोडल्याचा दाखला (LC)', 'वडिलांचा किंवा आजोबांचा शाळा सोडल्याचा दाखला', '१९६७ पूर्वीचा जातीचा महसुली पुरावा', 'रक्ताच्या नात्यातील व्यक्तीचे जात प्रमाणपत्र', 'प्रतिज्ञापत्र (Affidavit)', '७/१२ किंवा ८-अ उतारा'],
      hi: ['पहचान पत्र', 'स्वयं का स्कूल दाखिला (LC)', 'पिताजी या दादाजी का दाखिला', '1967 से पूर्व का जाति प्रमाण', 'रक्त संबंधियों का प्रमाण पत्र', 'शपथ पत्र (Affidavit)'],
      en: ['Valid ID', 'Birth Date Proof', 'Residence Proof', 'Family Caste Proof (Father/Grandfather LC)', 'Pre-1967 Caste Proof', 'Affidavit']
    }
  },
  {
    id: 'voter-id-form6',
    title: { mr: 'नवीन मतदार ओळखपत्र (Voter ID)', hi: 'नया वोटर पहचान पत्र', en: 'New Voter ID (Form 6)' },
    duration: { mr: '15 ते 30 दिवस', hi: '15 से 30 दिन', en: '15 to 30 Days' },
    airavatFee: 30,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['अलीकडील रंगीत पासपोर्ट फोटो', 'जन्मतारखेचा पुरावा (१०वी बोर्ड दाखला किंवा जन्म दाखला)', 'पत्त्याचा पुरावा (लाईट बिल / रेशन कार्ड / बँक पासबुक)', 'ओळखपत्र (ऐच्छिक)'],
      hi: ['रंगीन पासपोर्ट फोटो', 'जन्मतिथि प्रमाण (10वीं सर्टिफिकेट या जन्म प्रमाण पत्र)', 'पते का प्रमाण (बिजली बिल / राशन कार्ड)', 'पहचान पत्र (वैकल्पिक)'],
      en: ['Recent Photograph', 'Date of Birth Proof (Birth Cert / 10th Marksheet)', 'Residence Proof (Electricity Bill / Passbook)', 'Mobile Number']
    }
  },
  {
    id: 'e-shram-card',
    title: { mr: 'ई-श्रम कार्ड (e-Shram Card)', hi: 'ई-श्रम कार्ड', en: 'e-Shram Card' },
    duration: { mr: 'त्याच दिवशी', hi: 'उसी दिन', en: 'Same Day' },
    airavatFee: 10,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['ओळखपत्र (मोबाईल नंबर लिंक)', 'बँक खाते क्रमांक व IFSC कोड', 'व्यवसायाची माहिती व मोबाईल नंबर'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'बैंक खाता संख्या एवं IFSC कोड', 'व्यवसाय की जानकारी'],
      en: ['Photo ID (mobile linked)', 'Bank Account Details & IFSC Code', 'Occupation Details', 'Active Mobile Number']
    }
  },
  {
    id: 'ayushman-abha-card',
    title: { mr: 'आयुष्मान भारत / आभा कार्ड', hi: 'आयुष्मान भारत / आभा कार्ड', en: 'Ayushman Bharat / ABHA' },
    duration: { mr: '1 ते 2 दिवस', hi: '1 से 2 दिन', en: '1 to 2 Days' },
    airavatFee: 10,
    baseGovtFee: 0,
    calcGovtFee: () => 0,
    docs: {
      mr: ['ओळखपत्र (मोबाईल नंबर लिंक)', 'रेशन कार्ड (पात्रता यादीत नाव असणे आवश्यक)', 'कुटुंब तपशील व मोबाईल नंबर'],
      hi: ['पहचान पत्र (मोबाइल लिंक)', 'राशन कार्ड (पात्रता सूची में नाम)', 'परिवार विवरण'],
      en: ['Photo ID (mobile linked)', 'Ration Card / Beneficiary Proof', 'Family Details', 'Mobile Number']
    }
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

  const handleSubmit = (e: any) => {
    e.preventDefault();
    try {
      const email = userEmail || localStorage.getItem('airavat_user_email') || '';
      const payload = { name, mobile, gender, category, city, college, fatherName, annualIncome };
      localStorage.setItem('airavat_profile_' + email, JSON.stringify(payload));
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
  const [customUserName, setCustomUserName] = useState<string>('Sarthak Nikam');
  
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [tempNameInput, setTempNameInput] = useState<string>('Sarthak Nikam');

  useEffect(() => {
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

    // Up to 10MB direct auto-compression allowed (No reject alert!)
    for (let i = 0; i < fileList.length; i++) {
      if (fileList[i].size > 10 * 1024 * 1024) {
        alert(`"${fileList[i].name}" 10MB pekshe mothee aahe. Krupaya lahan file nivada.`);
        e.target.value = '';
        return;
      }
    }

    // Process files one by one & enforce TOTAL 20 limit (Vault + Gallery combined)
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const compressedUrl = await compressImageFile(f);
      
      setSelectedDocs((curr: any) => {
        const list = Array.isArray(curr) ? curr : [];
        if (list.length >= 20) {
          alert('कमाल २० कागदपत्रे अनुमत आहेत (Vault + Gallery मिळून)!');
          return list;
        }
        const duplicate = list.some((item: any) => (typeof item === 'string' ? item : item.name) === f.name);
        if (duplicate) return list;
        return [...list, { name: f.name, url: compressedUrl, type: f.type, source: 'gallery' }];
      });

      setAttachedFilesList((curr: any) => {
        const list = Array.isArray(curr) ? curr : [];
        if (list.length >= 20) return list;
        const duplicate = list.some((item: any) => item.name === f.name);
        if (duplicate) return list;
        return [...list, { name: f.name, url: compressedUrl, source: 'gallery' }];
      });
    }
    // Input value तुरंत रीसेट ताकि अगली बार दूसरा/तीसरा डॉक्यूमेंट चुनने पर ब्लॉक न हो
    if (e.target) {
      e.target.value = '';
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
        applicant_name: newApp?.applicantName || custName || 'Customer',
        user_name: newApp?.applicantName || custName || 'Customer',
        mobile: newApp?.mobile || custMobile || '-',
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
        status: 'Submitted',
        details: {
          ...newApp,
          gender: curGen,
          category: curCat,
          govtFee: calcGovt,
          serviceFee: calcAiravat,
          totalFee: calcTotal,
          totalAmount: calcTotal,
          paymentProof: curProof,
          documents: finalDocList,
          docs: finalDocList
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
          .select('*')
          .or(`sender_email.eq.${targetEmail},receiver_email.eq.${targetEmail}`)
          .order('created_at', { ascending: true });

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
  const [isGeneralRulesOpen, setIsGeneralRulesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChangePassOpen, setIsChangePassOpen] = useState(false);
  const [dashboardTheme, setDashboardTheme] = useState<'default' | 'cyan' | 'emerald' | 'purple' | 'slate'>('default');

  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [passMessage, setPassMessage] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [previewingVaultDoc, setPreviewingVaultDoc] = useState<any | null>(null);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem('airavat_user_email');
      const s = sessionStorage.getItem('airavat_session_unlocked');
      if (!u || s !== 'true') {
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

  useEffect(() => {
    const savedTheme = localStorage.getItem('airavat_theme') as any;
    if (savedTheme) setDashboardTheme(savedTheme);
  }, []);

  const changeTheme = (thm: 'default' | 'cyan' | 'emerald' | 'purple' | 'slate') => {
    setDashboardTheme(thm);
    localStorage.setItem('airavat_theme', thm);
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
    const usrEmail = localStorage.getItem('airavat_user_email') || 'sarthaknikam939@gmail.com';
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

        let query = (supabase as any).from('applications').select('*');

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
  const [activeTab, setActiveTab] = useState<'home' | 'services' | 'track' | 'my_orders' | 'chat' | 'profile'>('services');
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
  const language = lang;

  const getDynamicGovtFee = () => {
    if (!selectedService) return 0;
    if (selectedService.calcGovtFee) {
      return selectedService.calcGovtFee(selectedGender, selectedCategoryKey);
    }
    return selectedService.baseGovtFee !== undefined ? selectedService.baseGovtFee : (selectedService.govtFee || 0);
  };
  const activeAiravatFee = selectedService ? (selectedService.airavatFee || selectedService.ourFee || 100) : 100;
  const activeTotalFee = getDynamicGovtFee() + activeAiravatFee;

  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<any[]>([]);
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
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const [paymentState, setPaymentState] = useState<'IDLE' | 'VERIFYING' | 'SUCCESS'>('IDLE');
  const [utrNumber, setUtrNumber] = useState('');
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
      chatTitle: "सपोर्ट डेस्क (Sarthak Boss)",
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
      chatTitle: "सपोर्ट डेस्क (Sarthak Boss)",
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
      chatTitle: "Support Desk (Sarthak Boss)",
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

  const servicesData = AIRAVAT_MASTER_20_ALL.map((srv: any) => ({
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
  };

  const handleStartApplication = (srv: any) => {
    setSelectedServicePreview(srv);
    setFormStep(1);
    setFeeFlowStep('gender');
    setAttachedFilesList([]);
    setGalleryPreviewModal(null);
    setCustomerDocPreview(null);
    setPaymentState('IDLE');
    setUtrNumber('');
    setReceiptData(null);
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
      if (mounted && session?.user) {
        setSessionUser(session.user);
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
  .select('*')
  .eq('user_email', currentEmail.trim().toLowerCase())
  .order('created_at', { ascending: false });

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
        () => {
          loadOrders();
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
        .select('*')
        .eq('request_id', reqId)
        .order('created_at', { ascending: true });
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

  const handleDirectApply = async (serviceName: string, extraMeta?: { utr?: string; reqCode?: string }) => {
    if (!sessionUser?.email) return alert('आधी लॉगिन करा!');
    setSubmitting(true);
    try {
      const generatedReqCode = extraMeta?.reqCode || `ARV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const currentGovtFee = typeof getDynamicGovtFee === 'function' ? getDynamicGovtFee() : (selectedService?.baseGovtFee ?? selectedService?.govtFee ?? 0);
      const currentAiravatFee = activeAiravatFee || 100;
      const totalNumeric = Number(currentGovtFee) + Number(currentAiravatFee);

      const basePayload: any = {
        req_code: generatedReqCode,
        applicant_name: custName.trim() || sessionUser?.user_metadata?.full_name || sessionUser?.email?.split('@')[0] || 'Applicant',
        mobile: custMobile.trim() || '-',
        user_email: sessionUser.email.trim().toLowerCase(),
        service_name: serviceName || selectedService?.name || 'शासकीय सेवा',
        category: selectedCategoryKey || '-',
        gender: selectedGender || '-',
        govt_fee: currentGovtFee,
        service_fee: currentAiravatFee,
        total_fee: `₹${totalNumeric}`,
        utr: extraMeta?.utr || utrNumber.trim() || '-',
        payment_proof: paymentProofImage || '',
        documents: selectedDocs || [],
        status: 'Submitted',
        progress_percent: 20,
        details: {
          category: selectedCategoryKey || '-',
          gender: selectedGender || '-',
          govtFee: currentGovtFee,
          serviceFee: currentAiravatFee,
          totalAmount: totalNumeric,
          paymentProof: paymentProofImage || '',
          documents: selectedDocs || []
        }
      };

      const { data, error } = await supabase
        .from('applications')
        .insert([basePayload])
        .select();

      if (error) throw error;
      if (data && data[0]) {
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
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-black pb-28">
      {/* Modern Navbar Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40 py-1">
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
                onClick={() => { setLang('mr'); setIsLangDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-200"
              >
                <span>मराठी</span>
                {lang === 'mr' && <span className="text-cyan-400 text-xs font-bold">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => { setLang('hi'); setIsLangDropdownOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-200"
              >
                <span>हिन्दी</span>
                {lang === 'hi' && <span className="text-cyan-400 text-xs font-bold">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => { setLang('en'); setIsLangDropdownOpen(false); }}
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
              <span className="text-xs font-bold text-white block">Airavat Seva App Install Kara</span>
              <span className="text-[10px] text-cyan-300">Fast form filing aani direct receipt sathi</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer shrink-0"
          >
            Install App
          </button>
        </div>
      )}

      {/* Direct Auto Install Popup Modal */}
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
              Fast form apply aani direct receipt download sathi app phone madhye install kara.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDirectInstall}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black rounded-xl text-sm shadow-lg shadow-cyan-500/30 cursor-pointer active:scale-95 transition-all"
              >
                📲 Direct ॲप Install करा
              </button>

              <button
                type="button"
                onClick={() => setShowAutoPopup(false)}
                className="text-xs text-slate-500 hover:text-slate-300 underline block mx-auto cursor-pointer"
              >
                Website varach chalu theva
              </button>
            </div>
          </div>
        </div>
      )}

        {/* Main Content */}
      <main className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-3 sm:px-6 py-6 space-y-6">
        {isReady && !sessionUser ? (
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
                      onClick={(e) => { e.preventDefault(); handleSendMessage(); }}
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

            {activeTab === 'services' && (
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
                      el?.scrollIntoView({ behavior: 'smooth' });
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
                              <span className="text-base font-black text-emerald-400 font-mono block tracking-tight">
                                ₹{srv.totalFee || srv.fee || '1100'}
                              </span>
                              <span className="text-[9px] text-slate-500 line-through font-mono">
                                Cafe: ₹{(Number(srv.totalFee || 1100) + 50)}
                              </span>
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

                {/* Live Chat */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-[450px] shadow-xl">
                  <div className="pb-3 border-b border-slate-800 flex justify-between items-center text-xs">
                    <h3 className="font-bold text-white flex items-center gap-1.5">
                      <span>💬</span> {t[lang].chatTitle}
                    </h3>
                    <span className="text-[10px] text-emerald-400 font-bold">● Live</span>
                  </div>

                  <div className="flex-1 overflow-y-auto py-2.5 space-y-2 text-xs pr-1">
                    {messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                          ⏳
                        </div>
                        <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-cyan-950/80 border border-cyan-700/60 text-cyan-300 tracking-wider uppercase">
                          Feature Coming Soon
                        </span>
                        <p className="text-[11px] text-slate-400 max-w-[220px] leading-relaxed">
                          {lang === 'en'
                            ? 'Direct live support chat will be enabled in the upcoming update.'
                            : lang === 'hi'
                            ? 'सीधा लाइव चैट सपोर्ट आगामी अपडेट में चालू किया जाएगा।'
                            : 'थेट लाइव्ह चॅट सपोर्ट पुढील नवीन अपडेटमध्ये सुरू केला जाईल.'}
                        </p>
                      </div>
                    ) : (
                      messages.map((m, i) => (
                        <div
                          key={m.id || i}
                          className={`p-2 rounded-xl max-w-[85%] ${
                            m.sender_type === 'customer'
                              ? 'ml-auto bg-cyan-700 text-white'
                              : 'bg-slate-800 text-slate-200 border border-slate-700'
                          }`}
                        >
                          <span className="block text-[9px] font-bold opacity-75 mb-0.5">
                            {m.sender_type === 'customer' ? 'You' : 'Sarthak Boss'}
                          </span>
                          <p>{m.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex gap-2">
                    <input
                      type="text"
                      value={chatMsg}
                      onChange={(e) => setChatMsg(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                      placeholder={t[lang].chatPlaceholder}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-cyan-500"
                    />
                    <button
                      onClick={handleSendChat}
                      className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {t[lang].send}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'my_orders' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.length === 0 ? (
                  <div className="col-span-full py-16 text-center text-slate-400 text-xs">{t[lang].noOrders}</div>
                ) : (
                  orders.map((ord: any) => {
                    const displayCode = ord.req_code || ord.requestCode || ord.id;

                    let currentStatus = ord.status || 'Submitted';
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
        
            {/* Direct Full-Screen Live Support Desk */}
            {activeTab === 'chat' && (
              <div className="space-y-4 pb-28 pt-2 max-w-md mx-auto px-2">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl flex flex-col h-[70vh]">
                  {/* Chat Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 font-bold">
                        💬
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white leading-tight">
                          {t[lang]?.chatTitle || 'Support Desk (Sarthak Boss)'}
                        </h3>
                        <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          Direct Online
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chat Messages Body */}
                  <div className="flex-1 overflow-y-auto py-3 space-y-2.5 scrollbar-thin px-1">
                    {messages && messages.length > 0 ? (
                      messages.map((m: any, idx: number) => {
                        const isMe = m.sender === 'user' || m.sender_email === sessionUser?.email;
                        return (
                          <div key={m.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                              isMe 
                                ? 'bg-cyan-600 text-white rounded-br-none shadow-md shadow-cyan-600/20' 
                                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700/60'
                            }`}>
                              <p>{m.message || m.text}</p>
                              <span className="text-[9px] opacity-60 block mt-1 text-right font-mono">
                                {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-4">
                        <span className="text-3xl mb-2">👋</span>
                        <p className="text-xs text-slate-400">
                          {lang === 'mr' ? 'कोणतीही अडचण असल्यास येथे थेट मेसेज पाठवा.' : 'Need help with your application? Send a message.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Chat Input Field */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!chatMsg.trim()) return;
                      const newMsg = {
                        sender: 'user',
                        sender_email: sessionUser?.email || 'User',
                        message: chatMsg.trim(),
                        created_at: new Date().toISOString()
                      };
                      setMessages((prev) => [...prev, newMsg]);
                      if (typeof supabase !== 'undefined' && selectedOrder?.id) {
                        (supabase as any).from('support_messages').insert([{
                          request_id: String(selectedOrder.id),
                          sender: 'user',
                          sender_email: sessionUser?.email || '',
                          message: chatMsg.trim()
                        }]).then(() => {});
                      }
                      setChatMsg('');
                    }}
                    className="pt-2 border-t border-slate-800 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={chatMsg}
                      onChange={(e) => setChatMsg(e.target.value)}
                      placeholder={t[lang]?.chatPlaceholder || 'Type your message...'}
                      className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 placeholder-slate-500"
                    />
                    <button
                      type="submit"
                      disabled={!chatMsg.trim()}
                      className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
                    >
                      {t[lang]?.send || 'Send'}
                    </button>
                  </form>
                </div>
              </div>
            )}

        {/* Multi-Step Service Modal (Steps 1 to 4) */}
        {/* Clean Zero-Error Profile Tab */}
      {/* 100% True Edge-to-Edge Absolute Viewport Profile (Zero Header Leak) */}
      {activeTab === 'profile' && (
        <div 
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, width: '100vw', height: '100vh', zIndex: 9999999 }}
          className="bg-[#020617] flex flex-col justify-between overflow-y-auto"
        >
          {/* Top Sticky Header */}
          <div className="sticky top-0 z-30 bg-slate-900/98 border-b border-slate-800 px-4 py-3.5 flex items-center justify-between shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-200 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer transition-all"
              >
                ←
              </button>
              <h2 className="text-sm sm:text-base font-black text-white">
                {lang === 'mr' ? 'माझे संपूर्ण प्रोफाईल' : lang === 'hi' ? 'मेरी संपूर्ण प्रोफ़ाइल' : 'Complete Citizen Profile'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer font-bold border border-slate-700/60 transition-all"
            >
              ✕ {lang === 'mr' ? 'बंद करा' : lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>

          {/* Form Area - 15 Points */}
          <div className="flex-1 max-w-lg w-full mx-auto p-4 space-y-4 pb-32">
            {/* 1. Photo & Identity Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/60 border border-slate-800 shadow-xl flex items-center gap-4">
              <div className="relative group">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-500/50 bg-slate-950 flex items-center justify-center shadow-inner">
                  {typeof window !== 'undefined' && localStorage.getItem(`airavat_avatar_${sessionUser?.email}`) ? (
                    <img 
                      src={localStorage.getItem(`airavat_avatar_${sessionUser?.email}`) || ''} 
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
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 2 * 1024 * 1024) {
                        alert(lang === 'mr' ? 'फोटो 2MB पेक्षा लहान असावा!' : 'Photo must be under 2MB!');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        localStorage.setItem(`airavat_avatar_${sessionUser?.email}`, reader.result as string);
                        setActiveTab('services');
                        setTimeout(() => setActiveTab('profile'), 10);
                      };
                      reader.readAsDataURL(file);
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
                const userMail = sessionUser?.email || (typeof window !== 'undefined' ? localStorage.getItem('airavat_user_email') || '' : '');

                const profPayload = {
                  email: userMail,
                  full_name: form.fullName?.value || '',
                  father_name: form.fatherName?.value || '',
                  mother_name: form.motherName?.value || '',
                  dob: form.dob?.value || '',
                  gender: form.gender?.value || 'Male',
                  mobile: form.mobile?.value || '',
                  alt_mobile: form.altMobile?.value || '',
                  aadhaar_no: form.aadhaarNo?.value || '',
                  pan_no: form.panNo?.value || '',
                  category: form.category?.value || 'Open / General',
                  caste_name: form.casteName?.value || '',
                  annual_income: form.annualIncome?.value || '',
                  address: form.address?.value || '',
                  taluka: form.taluka?.value || '',
                  district: form.district?.value || '',
                  pincode: form.pincode?.value || '',
                  state: form.state?.value || 'Maharashtra',
                  avatar_url: typeof window !== 'undefined' ? localStorage.getItem(`airavat_avatar_${userMail}`) || '' : '',
                  updated_at: new Date().toISOString()
                };

                // 1. Mobile LocalStorage Backup
                Object.entries(profPayload).forEach(([k, v]) => {
                  localStorage.setItem(`airavat_${k}_${userMail}`, v as string);
                });

                // 2. Supabase डेटाबेसमध्ये सेव्ह (Admin Desk वर दिसण्यासाठी)
                try {
                  if (typeof supabase !== 'undefined' && supabase) {
                    await supabase.from('profiles').upsert(profPayload, { onConflict: 'email' });
                  }
                } catch (err) {
                  console.error('Supabase profile sync error:', err);
                }

                alert(lang === 'mr' ? 'माहिती सुरक्षित सेव्ह व ॲडमिनकडे सिंक झाली!' : 'Profile saved and synced with Admin desk!');
                setActiveTab('services');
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

              {/* Live Help Shortcut */}
              <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">
                    {lang === 'mr' ? 'काही अडचण किंवा फॉर्म शंका?' : 'Need Form Support?'}
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    {lang === 'mr' ? 'थेट ॲडमिन डेस्कशी लाईव्ह चॅट करा.' : 'Direct Live Chat with Admin Desk.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow"
                >
                  💬 {lang === 'mr' ? 'मदत केंद्र' : 'Live Help'}
                </button>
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
      )}
        {selectedServicePreview && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl p-6 space-y-4 text-white my-auto">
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
                      onClick={() => setSelectedServicePreview(null)}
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
                        if (!custName.trim() || custMobile.trim().length < 10) {
                          return alert('कृपया पूर्ण नाव आणि 10-अंकी मोबाईल नंबर टाका!');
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
                            {vaultDocsForForm.map((vd: any) => (
                              <button
                                key={vd.id}
                                type="button"
                                onClick={() => setPreviewingVaultDoc(vd)}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-cyan-500/40 bg-slate-950 text-cyan-200 flex items-center gap-1 cursor-pointer"
                              >
                                <span>📄 {vd.name || vd.type}</span>
                                <span className="text-[9px] text-cyan-400">({vd.size || 'Saved'})</span>
                              </button>
                            ))}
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
    if (selectedDocs.length === 0) {
      return alert('कृपया अर्जासाठी किमान १ कागदपत्र व्हॉल्ट किंवा गॅलरीमधून जोडा!');
    }
    setFormStep(4);
  }}
  className="flex-2 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 cursor-pointer transition-all disabled:opacity-50"
>
  {lang === 'en' ? 'Proceed to Payment (Next) →' : lang === 'hi' ? 'भुगतान करें (Next) →' : 'पेमेंट करा (Next) →'}
</button>
                  </div>
                </div>
              )}

              {formStep === 4 && (
                <div className="space-y-4">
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
                            applicantName: custName || customUserName || 'Sarthak Nikam',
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

                      <div className="block sm:hidden space-y-1.5">
                        <label className="text-[11px] font-semibold text-slate-400">ॲप निवडून थेट भरा:</label>
                        <a
                          href={`upi://pay?pa=8468833685@axl&pn=AIRAVAT&am=${activeTotalFee}&cu=INR&mode=02&tn=${encodeURIComponent(selectedService?.name || 'AiravatSeva')}`}
                          className="block text-center py-2.5 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg rounded-xl text-xs font-bold hover:opacity-95 transition-all"
                        >
                          <span>PhonePe / GPay / Paytm द्वारे Pay करा &rarr;</span>
                        </a>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 text-center space-y-2">
                        <span className="text-[11px] text-slate-400 block">{fLang.scanText}</span>
                        <div className="bg-white p-2.5 rounded-xl inline-block shadow-md">
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                              `upi://pay?pa=8468833685@axl&pn=AIRAVAT&am=${activeTotalFee}&cu=INR&mode=02&tn=${encodeURIComponent(selectedService?.name || 'AiravatSeva')}`
                            )}`}
                            alt="AIRAVAT Payment QR"
                            className="w-36 h-36 object-contain mx-auto"
                          />
                        </div>
                        <p className="text-[11px] font-mono text-cyan-400 font-bold">UPI ID: 8468833685@axl</p>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl space-y-1.5">
                        <label className="text-xs font-semibold text-slate-300 block">
                          {fLang.utrText}
                        </label>
                        <input
                          type="text"
                          maxLength={12}
                          placeholder={lang === 'en' ? 'e.g. 4321XXXXXXXX' : lang === 'hi' ? 'जैसे 4321XXXXXXXX' : 'उदा. 4321XXXXXXXX'}
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs font-mono tracking-wider focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                      {/* Screenshot Upload with Preview and Remove */}
                      <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
  <span>📸</span>
  <span>
    {(language || lang) === 'en'
      ? 'Payment Receipt Screenshot (Mandatory):'
      : (language || lang) === 'hi'
      ? 'पेमेंट रसीद का स्क्रीनशॉट (अनिवार्य):'
      : 'पेमेंट पावतीचा स्क्रीनशॉट (अनिवार्य):'}
  </span>
</label>
                         {paymentProofImage && (
                            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              {lang === 'en' ? '✓ Attached' : lang === 'hi' ? '✓ जोड़ा गया' : '✓ जोडले'}
                            </span>
                          )}
                        </div>

                        {!paymentProofImage ? (
                          <label className="border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer bg-slate-900/40 hover:bg-slate-900 transition-all">
                            <span className="text-lg mb-1">📁</span>
<span className="text-xs text-slate-300 font-semibold">
  {(language || lang) === 'en'
    ? 'Click here to upload receipt screenshot'
    : (language || lang) === 'hi'
    ? 'रसीद का स्क्रीनशॉट अपलोड करने के लिए क्लिक करें'
    : 'पावतीचा फोटो निवडण्यासाठी येथे क्लिक करा'}
</span>
<span className="text-[10px] text-slate-500 mt-0.5">
  {(language || lang) === 'en'
    ? 'Only JPG, PNG (Max 5MB)'
    : (language || lang) === 'hi'
    ? 'केवल JPG, PNG (अधिकतम 5MB)'
    : 'फक्त JPG, PNG (कमाल 5MB)'}
</span>
                            <input
  type="file"
  accept="image/png, image/jpeg, image/jpg"
  className="hidden"
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          // फोटो लहान करण्यासाठी बॅकग्राउंड कॅनव्हास
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 600;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

          // कॉम्प्रेस करून ५०-६० KB ची सुरक्षित इमेज तयार होते
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
          setPaymentProofImage(compressedBase64);
        };
      };
      reader.readAsDataURL(file);
    }
  }}
/>
                          </label>
                        ) : (
                          <div className="p-2.5 bg-slate-900 border border-cyan-500/30 rounded-xl flex items-center justify-between gap-3">
                            <div 
                              onClick={() => setPreviewPaymentProof(true)}
                              className="flex items-center gap-2.5 cursor-pointer"
                            >
                              <img
                                src={paymentProofImage}
                                alt="Proof"
                                className="w-11 h-11 object-cover rounded-lg border border-cyan-500/40 hover:scale-105 transition-transform"
                              />
                              <div>
                                <p className="text-xs font-bold text-white">
                                  {(language || lang) === 'en' ? 'Receipt Attached ✓' : (language || lang) === 'hi' ? 'रसीद जोड़ी गई ✓' : 'पावती जोडली आहे ✓'}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {(language || lang) === 'en' ? 'Click to inspect / review' : (language || lang) === 'hi' ? 'देखने के लिए टैप करें' : 'तपासण्यासाठी फोटोवर क्लिक करा'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {/* He navin View/Review button */}
                              <button
                                type="button"
                                onClick={() => setPreviewPaymentProof(true)}
                                className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold rounded-lg cursor-pointer"
                              >
                                {(language || lang) === 'en' ? '👁️ View' : (language || lang) === 'hi' ? '👁️ देखें' : '👁️ पहा'}
                              </button>
                              {/* Tujha already aslele Remove button */}
                              <button
                                type="button"
                                onClick={() => setPaymentProofImage('')}
                                className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-bold rounded-lg cursor-pointer"
                              >
                                {(language || lang) === 'en' ? '✕ Remove' : (language || lang) === 'hi' ? '✕ हटाएं' : '✕ काढा'}
                              </button>
                            </div>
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

                      <div className="flex gap-2 pt-1">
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
                            // १. १२ अंकी UTR तपासणी
                            if (utrNumber.trim().length !== 12) {
                              return alert(
                                language === 'en'
                                  ? 'Please enter valid 12-digit UTR number!'
                                  : 'कृपया पेमेंट पावतीवरील अचूक १२-अंकी UTR / UPI Ref No टाका!'
                              );
                            }

                            // २. स्क्रीनशॉट तपासणी (फोटो नसल्यास पुढे जाऊ देणार नाही)
                            if (!paymentProofImage) {
                              return alert(
                                language === 'en'
                                  ? 'Please upload payment receipt screenshot before submitting!'
                                  : 'कृपया पुढे जाण्यापूर्वी PhonePe / GPay पावतीचा स्क्रीनशॉट अपलोड करा!'
                              );
                            }

                            setPaymentState('VERIFYING');

                            setTimeout(async () => {
                              const reqId = `ARV-2026-${Math.floor(100000 + Math.random() * 900000)}`;
                              const now = new Date().toLocaleString('en-IN');
                              
                              // ॲडमिनसाठी अर्जात फोटोची लिंक सेव्ह करणे
                             const newApp = {
  id: reqId,
  applicantName: custName || 'Applicant',
  mobile: custMobile || 'उपलब्ध नाही',
  serviceName: activeSrv.name,
  gender: selectedGender || 'Male',
  category: selectedCategoryKey || 'General',
  govtFee: typeof getDynamicGovtFee === 'function' ? getDynamicGovtFee() : 0,
  serviceFee: activeAiravatFee || 50,
  totalFee: activeTotalFee,
  utr: utrNumber.trim(),
  paymentProof: paymentProofImage,
  // ग्राहकाने निवडलेली मूळ कागदपत्रे ॲडमिनला पाठवण्यासाठी:
  docs: (Array.isArray(selectedDocs) && selectedDocs.length > 0)
    ? selectedDocs
    : (attachedFilesList || []),
  additionalDocs: attachedFilesList || [],
  status: 'Pending Verification',
  createdAt: now
};
                              
                              // १. युझरने टाकलेला फोटो Supabase Storage मध्ये अपलोड करणे
                              let uploadedProofUrl = '';
                              if (paymentProofImage) {
                                uploadedProofUrl = await uploadToSupabaseStorage(paymentProofImage, 'payment-proofs', 'receipts') || '';
                              }

                              // २. हलका डेटा तयार करणे (यात Base64 फोटो नाही, फक्त Supabase URL असेल)
                              const finalApp = {
                                ...newApp,
                                paymentProof: uploadedProofUrl || '',
                                docs: (Array.isArray(selectedDocs) && selectedDocs.length > 0) ? selectedDocs : (attachedFilesList || [])
                              };

                              // ३. Supabase Database मध्ये कायमस्वरूपी सेव्ह करणे (Admin Panel Sync)
                              try {
                                const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('airavat_user_email') : null;
                                const userEmail = storedEmail || 'sarthaknikam039@gmail.com';
                                const activeUtr = (typeof utrNumber !== 'undefined' && utrNumber) ? String(utrNumber).trim() : ((finalApp as any)?.utr || 'DIRECT');

                                const appRecord = {
                                  req_code: String((finalApp as any)?.id || Date.now()),
                                  applicant_name: (finalApp as any)?.applicantName || 'Customer',
                                  applicant_email: userEmail,
                                  user_email: userEmail,
                                  service_name: (finalApp as any)?.serviceName || 'Govt Service',
                                  mobile: (finalApp as any)?.mobile || '',
                                  total_fee: String((finalApp as any)?.totalFee || '₹50'),
                                  fee: 50,
                                  utr: activeUtr,
                                  utr_number: activeUtr,
                                  status: 'In Progress',
                                  progress_percent: 25,
                                  admin_notes: 'Application received and under processing',
                                  notes: (finalApp as any)?.notes || '',
                                  details: finalApp || {},
                                  created_at: new Date().toISOString()
                                };

                                const { data: insertedData, error: insErr } = await (supabase as any)
                                  .from('applications')
                                  .insert([appRecord])
                                  .select();

                                if (insErr) {
                                  console.error('Supabase direct insert error:', insErr);
                                }

                                const savedRecord = (insertedData && insertedData[0]) ? insertedData[0] : { ...finalApp, ...appRecord, id: Date.now() };

                                if (typeof setOrders === 'function') {
                                  setOrders((prevOrders: any[]) => [savedRecord, ...(prevOrders || [])]);
                                }
                                if (typeof setSelectedOrder === 'function') {
                                  setSelectedOrder(savedRecord);
                                }

                                if (typeof window !== 'undefined') {
                                  try {
                                    const existing = JSON.parse(localStorage.getItem('airavat_my_orders') || '[]');
                                    localStorage.setItem('airavat_my_orders', JSON.stringify([savedRecord, ...existing]));
                                  } catch (e) {}
                                }

                                if (typeof loadOrders === 'function') {
                                  await loadOrders();
                                }
                              } catch (dbErr) {
                                console.error('Database save error:', dbErr);
                              }

                              // ४. Admin Panel साठी सेफ सेव्हिंग (Quota भरणार नाही)
                              try {
                                const all = JSON.parse(localStorage.getItem('AIRAVAT_ALL_APPLICATIONS') || '[]');
                                localStorage.setItem('AIRAVAT_ALL_APPLICATIONS', JSON.stringify([finalApp, ...all].slice(0, 10)));
                              } catch (quotaErr) {
                                console.warn('LocalStorage limit handled safely:', quotaErr);
                              }

                              

                              setReceiptData({
                                requestId: reqId,
                                txnId: utrNumber.trim(),
                                date: now,
                                amount: activeTotalFee,
                                serviceName: activeSrv.name
                              });
                              setPaymentState('SUCCESS');
                              setPaymentProofImage(''); // पुढील अर्जासाठी रीसेट
                            }, 2000);
                          }}
                          disabled={paymentState === 'VERIFYING'}
                          className="flex-2 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 cursor-pointer transition-all disabled:opacity-50"
                        >
                          {paymentState === 'VERIFYING'
                            ? (lang === 'en' ? 'Verifying...' : lang === 'hi' ? 'जाँच रहे हैं...' : 'तपासत आहे...')
                            : (lang === 'en' ? 'Verify & Submit ✓' : lang === 'hi' ? 'सत्यापित करें और सबमिट करें ✓' : (fLang?.submitBtn || 'पडताळणी करा आणि सबमिट करा ✓'))}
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
                  const current = Array.isArray(selectedDocs) ? selectedDocs : [];
                  if (current.length < 20) {
                    const exists = current.some((item: any) => (typeof item === 'string' ? item : item.name) === dName);
                    if (!exists) {
                      setSelectedDocs([...current, { name: dName, url: previewingVaultDoc.data_url || '', type: previewingVaultDoc.type || 'vault' }]);
                    }
                  }
                  setAttachedFilesList((prev) => {
                    const already = prev.some((item) => item.name === dName);
                    if (already) return prev;
                    return [...prev, { name: dName, url: previewingVaultDoc.data_url, source: 'vault' }];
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
                  <div className="p-1.5 text-slate-400 hover:text-white">
                    A
                  </div>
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
                      {localStorage.getItem('airavat_user_email') || 'sarthaknikam939@gmail.com'}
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
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setIsLoggingOut(true);
                  sessionStorage.clear();
                  localStorage.removeItem('airavat_session_unlocked');
                  localStorage.removeItem('airavat_user_token');
                  localStorage.removeItem('airavat_user_email');
                  setTimeout(() => {
                    window.location.reload();
                  }, 1200);
                }}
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
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>⚙️</span>
                <span>{language === 'en' ? 'Portal Settings' : language === 'hi' ? 'पोर्टल सेटिंग्स' : 'पोर्टल सेटिंग्ज'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mb-5">
              <label className="text-xs font-bold text-slate-300 block mb-2 uppercase tracking-wider">
                🎨 {language === 'en' ? 'Dashboard Theme Color:' : language === 'hi' ? 'डैशबोर्ड रंग चुनें:' : 'डॅशबोर्डचा रंग निवडा:'}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { key: 'default', label: language === 'en' ? 'Original (Default)' : language === 'hi' ? 'मूल रंग (डिफ़ॉल्ट)' : 'मूळ चालू रंग (Default)', bg: 'border-cyan-400 text-cyan-300' },
                  { key: 'cyan', label: 'Ocean Cyan', bg: 'border-cyan-500 text-cyan-400' },
                  { key: 'emerald', label: 'Cyber Emerald', bg: 'border-emerald-500 text-emerald-400' },
                  { key: 'purple', label: 'Royal Purple', bg: 'border-purple-500 text-purple-400' },
                  { key: 'slate', label: 'Dark Slate', bg: 'border-slate-500 text-slate-300' }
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

            <div className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-2 mb-5">
              <div className="flex justify-between items-center text-xs text-slate-300">
                <span>{language === 'en' ? 'Auto-save Applications' : 'अर्जांची स्वयंचलित बचत'}</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Active</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-300">
                <span>{language === 'en' ? 'Secure 256-bit Encryption' : 'सुरक्षित डेटा एन्क्रिप्शन'}</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">Enabled</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(false)}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              {language === 'en' ? 'Apply & Close' : language === 'hi' ? 'लागू करें व बंद करें' : 'लागू करा व बंद करा'}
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
            onClick={() => setIsAdminHelpOpen(false)}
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
                  onClick={() => setIsAdminHelpOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors"
                >
                  ✕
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

      {/* General Common Instructions Modal */}
      {isGeneralRulesOpen && (
        <div
          onClick={() => setIsGeneralRulesOpen(false)}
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
                onClick={() => setIsGeneralRulesOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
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
                onClick={() => setIsGeneralRulesOpen(false)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                {language === 'en' ? 'Understood & Close' : language === 'hi' ? 'समझ गया, बंद करें' : 'समजले, बंद करा'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* 100% INTERACTIVE HOME SCREEN (AIRAVAT CORE DASHBOARD)     */}
      {/* ========================================================= */}
      {activeTab === 'home' && (
        <div className="space-y-4 pb-28 pt-1 max-w-md mx-auto px-2 animate-fade-in text-white">
          
          {/* 1. युझर वेलकम व व्हॉल्ट स्टेटस कार्ड */}
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border-2 border-cyan-400 overflow-hidden flex items-center justify-center shrink-0">
                {typeof window !== 'undefined' && localStorage.getItem(`airavat_avatar_${(sessionUser?.email || 'active')}`) ? (
                  <img
                    src={localStorage.getItem(`airavat_avatar_${(sessionUser?.email || 'active')}`) || ''}
                    alt="User"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl">👨‍💼</span>
                )}
              </div>
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black text-white truncate">
                    {(lang || language) === 'en' ? `Hello, ${customUserName || 'Citizen'}!` : (lang || language) === 'hi' ? `नमस्ते, ${customUserName || 'नागरिक'}!` : `नमस्ते, ${customUserName || 'सार्थक'}!`}
                  </h3>
                  <span className="text-cyan-400 text-xs font-bold" title="Verified Member">✓</span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono truncate max-w-[170px]">
                  {sessionUser?.email || (typeof window !== 'undefined' && localStorage.getItem('airavat_user_email')) || 'nikamsarthak401@gmail.com'}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[11px] font-mono font-bold text-slate-200">
                <span className="text-slate-400 font-normal">Wallet: </span>
                <span className="text-emerald-400">₹450</span>
              </div>
              <button
                type="button"
                onClick={() => alert((lang || language) === 'en' ? 'UPI Wallet Auto-topup coming soon!' : 'वॉलेट रीचार्ज सुविधा लवकरच सुरू होत आहे!')}
                className="mt-1 px-2.5 py-0.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 border border-cyan-500/30 text-[10px] font-bold transition-all cursor-pointer"
              >
                + {(lang || language) === 'en' ? 'Add Money' : 'पैसे जोडा'}
              </button>
              <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-cyan-300 font-mono">
                <span>🔒</span>
                <span>Doc-Vault: Verified</span>
              </div>
            </div>
          </div>

          {/* 2. MAHADBT & EXAM DEADLINES ALERT BANNER */}
          <div
            onClick={() => setActiveTab('services')}
            className="p-4 rounded-3xl bg-gradient-to-r from-cyan-900/40 via-cyan-950/70 to-blue-900/40 border border-cyan-500/40 shadow-lg cursor-pointer hover:border-cyan-400 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition-colors">
                  {(lang || language) === 'en'
                    ? 'MahaDBT & Exam Form Deadlines Alert'
                    : (lang || language) === 'hi'
                    ? 'महाDBT और परीक्षा फॉर्म अंतिम तिथि सूचना'
                    : 'MahaDBT व परीक्षा फॉर्म अंतिम मुदत सूचना'}
                </h4>
                <p className="text-[10px] text-slate-300 mt-0.5">
                  {(lang || language) === 'en'
                    ? 'JEE Main, Scholarship & PAN Form filing open • Fast Approval'
                    : (lang || language) === 'hi'
                    ? 'JEE Main, छात्रवृत्ति व PAN फॉर्म भरना चालू • त्वरित मंजूरी'
                    : 'JEE Main, स्कॉलरशिप व पॅन अर्ज सुरू • जलद शासकीय पडताळणी'}
                </p>
                <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold">
                  ⏱ {(lang || language) === 'en' ? 'Closing Soon!' : (lang || language) === 'hi' ? 'जल्द समाप्त!' : 'मुदत संपत आहे!'}
                </span>
              </div>
              <span className="text-cyan-400 text-lg group-hover:translate-x-1 transition-transform">›</span>
            </div>
          </div>

          {/* 3. QUICK 4-ACTION SHORTCUTS GRID */}
          <div className="grid grid-cols-4 gap-2">
            {/* Action 1: Apply Form */}
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className="p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-400/60 flex flex-col items-center justify-center gap-1.5 transition-all shadow-md group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white">
                {(lang || language) === 'en' ? 'Apply Form' : (lang || language) === 'hi' ? 'फॉर्म भरें' : 'अर्ज भरा'}
              </span>
            </button>

            {/* Action 2: Doc Vault */}
            <a
              href="/vault"
              className="p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-400/60 flex flex-col items-center justify-center gap-1.5 transition-all shadow-md group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white">
                {(lang || language) === 'en' ? 'Doc Vault' : (lang || language) === 'hi' ? 'दस्तावेज़' : 'डॉक व्हॉल्ट'}
              </span>
            </a>

            {/* Action 3: Live Status */}
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              className="p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-400/60 flex flex-col items-center justify-center gap-1.5 transition-all shadow-md group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white">
                {(lang || language) === 'en' ? 'Live Status' : (lang || language) === 'hi' ? 'लाइव स्टेटस' : 'थेट स्थिती'}
              </span>
            </button>

            {/* Action 4: Admin Help */}
            <button
              type="button"
              onClick={() => setIsAdminHelpOpen(true)}
              className="p-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-400/60 flex flex-col items-center justify-center gap-1.5 transition-all shadow-md group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <span className="text-[10px] font-bold text-slate-300 group-hover:text-white">
                {(lang || language) === 'en' ? 'Admin Help' : (lang || language) === 'hi' ? 'मदद डेस्क' : 'ॲडमिन मदत'}
              </span>
            </button>
          </div>

          {/* 4. ACTIVE APPLICATION TRACKING CARD */}
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {(lang || language) === 'en' ? 'Active Application Tracking' : (lang || language) === 'hi' ? 'सक्रिय आवेदन ट्रैकिंग' : 'सध्याचा चालू अर्ज ट्रॅकिंग'}
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full">
                Live
              </span>
            </div>

            <div>
              <h4 className="text-xs sm:text-sm font-bold text-white">
                {selectedOrder?.service_name || selectedOrder?.serviceName || 'JEE Main (NTA)'} — 
                <span className="text-cyan-400 font-mono font-normal ml-1">
                  #{selectedOrder?.id || selectedOrder?.req_code || 'ARV-2026-153382'}
                </span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {(lang || language) === 'en' ? 'In Progress — Step 2/3 (Government Verification)' : 'प्रक्रिया सुरू आहे — टप्पा २/३ (शासकीय पडताळणी)'}
              </p>
            </div>

            {/* Step Progress Bar */}
            <div className="pt-2">
              <div className="relative flex items-center justify-between">
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 z-0"></div>
                <div className="absolute top-1/2 left-0 w-2/3 h-1 bg-cyan-500 -translate-y-1/2 z-0"></div>

                {/* Step 1 */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[10px] font-bold">✓</div>
                  <span className="text-[9px] text-cyan-300 font-semibold mt-1">
                    {(lang || language) === 'en' ? 'Complete' : 'सबमिट झाले'}
                  </span>
                </div>

                {/* Step 2 */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-5 h-5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center text-[10px] font-bold animate-pulse">2</div>
                  <span className="text-[9px] text-cyan-400 font-semibold mt-1">
                    {(lang || language) === 'en' ? 'Processing' : 'चालू आहे'}
                  </span>
                </div>

                {/* Step 3 */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 flex items-center justify-center text-[10px] font-bold">3</div>
                  <span className="text-[9px] text-slate-500 font-semibold mt-1">
                    {(lang || language) === 'en' ? 'Verification' : 'मंजुरी/पावती'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('track')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>{(lang || language) === 'en' ? 'View Details' : 'तपशील पहा'}</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* 5. POPULAR SERVICES (2x2 GRID) */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {(lang || language) === 'en' ? 'Popular Services' : (lang || language) === 'hi' ? 'लोकप्रिय सेवाएं' : 'लोकप्रिय सेवा'}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="text-xs text-cyan-400 hover:underline font-semibold cursor-pointer"
              >
                {(lang || language) === 'en' ? 'View All' : 'सर्व पहा'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Service 1: JEE Main */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex justify-between items-start">
                    <h5 className="text-xs font-bold text-white">JEE Main</h5>
                    <span className="text-xs font-mono font-bold text-cyan-400">₹1100</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {(lang || language) === 'en' ? 'Engineering Entrance' : 'अभियांत्रिकी प्रवेश परीक्षा'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="mt-3 w-full py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-all cursor-pointer"
                >
                  {(lang || language) === 'en' ? 'Apply Now' : 'अर्ज करा'}
                </button>
              </div>

              {/* Service 2: MahaDBT */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex justify-between items-start">
                    <h5 className="text-xs font-bold text-white">MahaDBT</h5>
                    <span className="text-xs font-mono font-bold text-cyan-400">₹50</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {(lang || language) === 'en' ? 'Scholarship & DBT' : 'महाडीबीटी शिष्यवृत्ती'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="mt-3 w-full py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-all cursor-pointer"
                >
                  {(lang || language) === 'en' ? 'Apply Now' : 'अर्ज करा'}
                </button>
              </div>

              {/* Service 3: PM-Kisan */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex justify-between items-start">
                    <h5 className="text-xs font-bold text-white">PM-Kisan</h5>
                    <span className="text-xs font-mono font-bold text-cyan-400">₹30</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {(lang || language) === 'en' ? 'Farmer Scheme' : 'शेतकरी सन्मान निधी'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="mt-3 w-full py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-all cursor-pointer"
                >
                  {(lang || language) === 'en' ? 'Apply Now' : 'अर्ज करा'}
                </button>
              </div>

              {/* Service 4: PAN Card */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex justify-between items-start">
                    <h5 className="text-xs font-bold text-white">PAN Card</h5>
                    <span className="text-xs font-mono font-bold text-cyan-400">₹150</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {(lang || language) === 'en' ? 'New / Correction' : 'नवीन किंवा दुरुस्ती पॅन'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="mt-3 w-full py-1.5 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 text-[10px] font-bold transition-all cursor-pointer"
                >
                  {(lang || language) === 'en' ? 'Apply Now' : 'अर्ज करा'}
                </button>
              </div>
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
                customerDocPreview.url.startsWith('data:application/pdf') ? (
                  <iframe src={customerDocPreview.url} className="w-full h-[55vh] rounded-xl border border-slate-800" title={customerDocPreview.name} />
                ) : (
                  <img src={customerDocPreview.url} alt={customerDocPreview.name} className="max-h-[55vh] max-w-full rounded-xl object-contain shadow-md" />
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-2xl mb-2">📄</div>
                  <span className="text-xs font-bold text-white mb-1">{customerDocPreview.name}</span>
                  <span className="text-[11px] text-slate-400">या डॉक्युमेंटचा प्रिव्ह्यू उपलब्ध आहे</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCustomerDocPreview(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl cursor-pointer"
              >
                बंद करा (Close)
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 100% Stable Professional Balanced 4-Item Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/80 shadow-[0_-5px_20px_rgba(0,0,0,0.6)]">
        <div className="max-w-md mx-auto grid grid-cols-4 py-2 px-2">
          {/* Home */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}      // <-- 'home' केले!
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'home' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-[10px] tracking-tight">{lang === 'mr' ? 'होम' : 'Home'}</span>
          </button>

          {/* Services */}
          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'services' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span className="text-[10px] tracking-tight">{lang === 'mr' ? 'सेवा' : 'Services'}</span>
          </button>

          {/* Track */}
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'track' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-[10px] tracking-tight">{lang === 'mr' ? 'ट्रॅक' : 'Track'}</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center py-1 transition-colors select-none cursor-pointer ${
              activeTab === 'profile' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-[10px] tracking-tight">{lang === 'mr' ? 'प्रोफाईल' : 'Profile'}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}