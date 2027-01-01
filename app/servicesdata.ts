export const AVAILABLE_DOCS = [
  'ओळख पुरावा (Voter ID / Driving Licence / Passport)',
  'रहिवासी पुरावा / रेशन कार्ड',
  'उत्पन्न / शैक्षणिक / संबंधित मूळ कागदपत्रे',
  'पासपोर्ट फोटो व स्वाक्षरी'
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
  },
  {
    id: 'laptop-test',
    category: 'citizen',
    title: { mr: 'Laptop (टेस्ट फॉर्म)', hi: 'Laptop (टेस्ट फॉर्म)', en: 'Laptop' },
    desc: { mr: '₹1 पेमेंट टेस्टिंग फॉर्म', hi: '₹1 पेमेंट टेस्टिंग फॉर्म', en: '₹1 Payment Testing Form' },
    portal: 'https://airavat-app.vercel.app/',
    duration: { mr: '1 दिवस', hi: '1 दिन', en: '1 Day' },
    airavatFee: 1,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा'],
      hi: ['पहचान पत्र'],
      en: ['Photo ID']
    },
    instructions: {
      mr: ['हा फक्त पेमेंट टेस्टिंगसाठी ₹1 चा फॉर्म आहे.'],
      hi: ['यह केवल पेमेंट टेस्टिंग के लिए ₹1 का फॉर्म है.'],
      en: ['This is a ₹1 test form for payment testing.']
    }
  },
  {
    id: 'mobile-test',
    category: 'citizen',
    title: { mr: 'Mobile (टेस्ट फॉर्म)', hi: 'Mobile (टेस्ट फॉर्म)', en: 'Mobile' },
    desc: { mr: '₹2 पेमेंट टेस्टिंग फॉर्म', hi: '₹2 पेमेंट टेस्टिंग फॉर्म', en: '₹2 Payment Testing Form' },
    portal: 'https://airavat-app.vercel.app/',
    duration: { mr: '1 दिवस', hi: '1 दिन', en: '1 Day' },
    airavatFee: 2,
    baseGovtFee: 0,
    docs: {
      mr: ['ओळख पुरावा'],
      hi: ['पहचान पत्र'],
      en: ['Photo ID']
    },
    instructions: {
      mr: ['हा फक्त पेमेंट टेस्टिंगसाठी ₹2 चा फॉर्म आहे.'],
      hi: ['यह केवल पेमेंट टेस्टिंग के लिए ₹2 का फॉर्म है.'],
      en: ['This is a ₹2 test form for payment testing.']
    }
  }
];
// Demo Single Form (₹0)
export const DEMO_SINGLE_FORM: any[] = [
  {
    id: 'cie-ta-demo',
    category: 'student',
    isDemo: true,
    title: {
      mr: 'TA-1 / TA-2 / CIE-1 / CIE-2 डेमो फॉर्म',
      hi: 'TA-1 / TA-2 / CIE-1 / CIE-2 डेमो फॉर्म',
      en: 'TA-1 / TA-2 / CIE-1 / CIE-2 Demo Form'
    },
    desc: {
      mr: 'डेमो परीक्षा सबमिशन अर्ज (₹0)',
      hi: 'डेमो परीक्षा सबमिशन फॉर्म (₹0)',
      en: 'Demo Assessment Submission Form (₹0)'
    },
    portal: 'https://airavat-app.vercel.app/',
    duration: { mr: '1 दिवस', hi: '1 दिन', en: '1 Day' },
    airavatFee: 0,
    baseGovtFee: 0,
    docs: {
      mr: ['TA-1', 'TA-2', 'CIE-1', 'CIE-2'],
      hi: ['TA-1', 'TA-2', 'CIE-1', 'CIE-2'],
      en: ['TA-1', 'TA-2', 'CIE-1', 'CIE-2']
    },
    instructions: {
      mr: [
        'चार / लिहिलेली शीट स्पष्ट स्कॅन करून अपलोड करा.',
        'TA-1, TA-2, CIE-1 आणि CIE-2 चे नाव/विषय व्यवस्थित तपासा.',
        'हा डेमो फॉर्म असल्यामुळे कोणतेही शुल्क आकारले जाणार नाही.'
      ],
      hi: [
        'चार / लिखी हुई शीट साफ स्कैन करके अपलोड करें.',
        'TA-1, TA-2, CIE-1 और CIE-2 का विवरण सही जांचें.',
        'यह डेमो फॉर्म है, इसलिए शुल्क ₹0 रहेगा.'
      ],
      en: [
        'Scan and upload the char / written sheet clearly.',
        'Verify TA-1, TA-2, CIE-1, and CIE-2 details before submit.',
        'Demo form with ₹0 fee.'
      ]
    }
  }
];

// Combined 20 Services (Base)
const ALL_20_SERVICES_BASE = [
  ...AIRAVAT_STUDENT_SERVICES,
  ...AIRAVAT_CITIZEN_SERVICES,
];

// Ekach export — app/page.tsx madhe kahi hi nav badlaychi garaj nahi
export const AIRAVAT_ALL_20_SERVICES: any[] =
  process.env.NEXT_PUBLIC_DEMO_MODE === 'true'
    ? DEMO_SINGLE_FORM
    : ALL_20_SERVICES_BASE;

export const ACTIVE_SERVICES: any[] = AIRAVAT_ALL_20_SERVICES;