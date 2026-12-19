import type {
  AdaptiveQuestion,
  AnalysisResult,
  AssessmentAnswerRecord,
  AssessmentQuestion,
  OfficialReportingResource,
  ScamScenarioKind,
  SituationCategoryCode,
  SituationClassification,
  SituationStage,
  SupportedLanguage,
} from '../../src/shared/rukoTypes.ts';

export const STAGE_3_ASSESSMENT_BLUEPRINT: AssessmentQuestion[] = [
  {
    id: 'interaction_state',
    prompt: 'What has happened so far with this message or caller?',
    options: [
      { id: 'only_received', label: 'I only received it and have not replied', stageHint: 'received_only' },
      { id: 'live_pressure', label: 'They are actively pressuring me on a call or chat', stageHint: 'active_pressure' },
      { id: 'clicked_or_installed', label: 'I clicked a link or installed an app', stageHint: 'clicked_link' },
      { id: 'shared_details', label: 'I shared personal, account, or card details', stageHint: 'shared_info' },
      { id: 'sent_money', label: 'I already sent money or approved a payment', stageHint: 'lost_money' },
    ],
  },
];

export function getOfficialIndiaResources(
  language: SupportedLanguage,
): OfficialReportingResource[] {
  if (language === 'hi') {
    return [
      {
        id: 'helpline_1930',
        name: 'राष्ट्रीय साइबर अपराध हेल्पलाइन (1930)',
        channel: '1930 पर कॉल करें (24x7)',
        telNumber: '1930',
        whenToUse:
          'यदि पैसा कट चुका है या ट्रांसफर हो चुका है तो तुरंत 1930 पर कॉल करें ताकि समय रहते लेन-देन रोकने की प्रक्रिया शुरू की जा सके।',
      },
      {
        id: 'cybercrime_portal',
        name: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल',
        channel: 'https://cybercrime.gov.in/',
        url: 'https://cybercrime.gov.in/',
        whenToUse:
          'लेन-देन आईडी, स्क्रीनशॉट और प्रेषक के विवरण के साथ औपचारिक साइबर शिकायत दर्ज करें।',
      },
      {
        id: 'sanchar_saathi',
        name: 'संचार साथी — चक्षु (Sanchar Saathi)',
        channel: 'https://www.sancharsaathi.gov.in/',
        url: 'https://www.sancharsaathi.gov.in/',
        whenToUse:
          'पैसे का नुकसान न हुआ हो तब भी संदिग्ध कॉल, SMS या WhatsApp संदेशों की रिपोर्ट करें।',
      },
    ];
  }

  if (language === 'ta') {
    return [
      {
        id: 'helpline_1930',
        name: 'தேசிய சைபர் குற்ற உதவி எண் (1930)',
        channel: '1930-ஐ அழைக்கவும் (24x7)',
        telNumber: '1930',
        whenToUse:
          'பணம் ஏற்கனவே அனுப்பப்பட்டிருந்தால் உடனடியாக 1930-க்கு அழைக்கவும்; பரிவர்த்தனையைத் தடுக்க அதிகாரிகள் முயற்சிக்க முடியும்.',
      },
      {
        id: 'cybercrime_portal',
        name: 'தேசிய சைபர் குற்றப் புகார் தளம்',
        channel: 'https://cybercrime.gov.in/',
        url: 'https://cybercrime.gov.in/',
        whenToUse:
          'பரிவர்த்தனை எண், ஸ்கிரீன்ஷாட்கள் மற்றும் அனுப்புநர் விவரங்களுடன் அதிகாரப்பூர்வ புகார் பதிவு செய்யவும்.',
      },
      {
        id: 'sanchar_saathi',
        name: 'சஞ்சார் சாத்தி — சக்ஷு (Sanchar Saathi)',
        channel: 'https://www.sancharsaathi.gov.in/',
        url: 'https://www.sancharsaathi.gov.in/',
        whenToUse:
          'பணம் இழக்காவிட்டாலும் சந்தேகத்திற்குரிய அழைப்புகள், SMS அல்லது WhatsApp செய்திகளைப் புகாரளிக்கவும்.',
      },
    ];
  }

  return [
    {
      id: 'helpline_1930',
      name: 'National Cyber Crime Helpline (1930)',
      channel: 'Call 1930 (24x7)',
      telNumber: '1930',
      whenToUse:
        'Call 1930 immediately if money has already been debited or transferred so authorities can attempt timely transaction intervention.',
    },
    {
      id: 'cybercrime_portal',
      name: 'National Cyber Crime Reporting Portal',
      channel: 'https://cybercrime.gov.in/',
      url: 'https://cybercrime.gov.in/',
      whenToUse:
        'File a formal complaint with transaction IDs, screenshots, and sender details at cybercrime.gov.in.',
    },
    {
      id: 'sanchar_saathi',
      name: 'Sanchar Saathi — Chakshu',
      channel: 'https://www.sancharsaathi.gov.in/',
      url: 'https://www.sancharsaathi.gov.in/',
      whenToUse:
        'Report suspected fraud calls, SMS, or WhatsApp messages (fake KYC, impersonation, threats) even if you did not lose money.',
    },
  ];
}

export const OFFICIAL_INDIA_REPORTING_RESOURCES = getOfficialIndiaResources('en');

export function inferScamScenario(analysis: AnalysisResult): ScamScenarioKind {
  const tacticIds = new Set(analysis.tactics.map((t) => t.tacticId));
  const combinedEvidence = [
    analysis.summary,
    analysis.submittedContent || '',
    analysis.extractedOcrText || '',
    ...analysis.tactics.flatMap((t) => [t.label, t.reason, ...t.evidenceSnippets]),
    ...analysis.suspiciousCombinations,
  ]
    .join(' ')
    .toLowerCase();

  if (
    (tacticIds.has('authority_impersonation') && tacticIds.has('fear_intimidation')) ||
    /\b(digital arrest|arrest warrant|cbi|police|cyber cell|customs|narcotics|money laundering|supreme court)\b/i.test(
      combinedEvidence,
    )
  ) {
    return 'digital_arrest';
  }

  if (
    /\b(kyc|pan update|aadhaar|sim block|account blocked|bank update)\b/i.test(combinedEvidence) ||
    (analysis.submissionType === 'url' &&
      (tacticIds.has('trust_exploitation') || analysis.urlSignals.some((u) => u.flags.length > 0)))
  ) {
    return 'fake_kyc';
  }

  if (
    tacticIds.has('financial_pressure') ||
    analysis.highRiskRequests.length > 0 ||
    /\b(otp|upi|pin|cvv|transfer|deposit|fee|refund|cashback)\b/i.test(combinedEvidence)
  ) {
    return 'financial_fraud';
  }

  if (
    tacticIds.has('trust_exploitation') ||
    /\b(parcel|courier|delivery|job|work from home|telegram task)\b/i.test(combinedEvidence)
  ) {
    return 'job_or_delivery';
  }

  return 'general_suspicious';
}

interface LocalizedQuestionTemplate {
  id: string;
  signalRole: AdaptiveQuestion['signalRole'];
  text: Record<SupportedLanguage, { prompt: string; helperText: string }>;
}

const QUESTION_BANK: Record<string, LocalizedQuestionTemplate> = {
  da_threat: {
    id: 'da_threat',
    signalRole: 'active_pressure',
    text: {
      en: {
        prompt: 'Is someone currently threatening you with arrest or legal action?',
        helperText: 'Think about any live voice call, video call, or active chat message right now.',
      },
      hi: {
        prompt: 'क्या कोई अभी आपको गिरफ्तारी या कानूनी कार्रवाई की धमकी दे रहा है?',
        helperText: 'यह सोचें कि क्या अभी कोई कॉल, वीडियो कॉल या चैट पर आप पर दबाव डाल रहा है।',
      },
      ta: {
        prompt: 'கைது அல்லது சட்ட நடவடிக்கை எடுப்பதாக இப்போது யாராவது உங்களை மிரட்டுகிறார்களா?',
        helperText: 'தற்போது தொலைபேசி அழைப்பு, வீடியோ அழைப்பு அல்லது செய்தி மூலம் அழுத்தம் வருகிறதா எனச் சிந்தியுங்கள்.',
      },
    },
  },
  da_asked_money_info: {
    id: 'da_asked_money_info',
    signalRole: 'channel_or_threat',
    text: {
      en: {
        prompt: 'Have they asked you to transfer money or share banking information?',
        helperText: 'Do not enter any bank numbers or PINs here—only answer Yes, No, or Not sure.',
      },
      hi: {
        prompt: 'क्या उन्होंने आपसे पैसे भेजने या बैंक जानकारी साझा करने को कहा है?',
        helperText: 'यहाँ कोई बैंक नंबर या पिन न लिखें—केवल हाँ, नहीं या पक्का नहीं चुनें।',
      },
      ta: {
        prompt: 'பணம் அனுப்பவோ வங்கித் தகவல்களைப் பகிரவோ அவர்கள் கேட்டார்களா?',
        helperText: 'இங்கே வங்கி எண்களோ பின் குறியீடுகளோ உள்ளிட வேண்டாம்—ஆம், இல்லை அல்லது உறுதியாகத் தெரியவில்லை என்பதைத் தேர்ந்தெடுக்கவும்.',
      },
    },
  },
  da_transferred_already: {
    id: 'da_transferred_already',
    signalRole: 'money_transferred',
    text: {
      en: {
        prompt: 'Have you already transferred any money or shared your banking details with them?',
        helperText: 'This helps RUKO decide whether urgent helpline steps should be shown first.',
      },
      hi: {
        prompt: 'क्या आपने पहले ही उन्हें कोई पैसा भेजा है या अपनी बैंक जानकारी साझा कर दी है?',
        helperText: 'इससे RUKO तय कर पाता है कि तुरंत 1930 हेल्पलाइन वाले कदम दिखाने हैं या नहीं।',
      },
      ta: {
        prompt: 'நீங்கள் ஏற்கனவே அவர்களுக்குப் பணம் அனுப்பியிருக்கிறீர்களா அல்லது வங்கி விவரங்களைப் பகிர்ந்திருக்கிறீர்களா?',
        helperText: 'உடனடி 1930 உதவி எண் படிகளை முதலில் காட்ட வேண்டுமா என்பதைத் தீர்மானிக்க இது உதவுகிறது.',
      },
    },
  },
  da_communicating_now: {
    id: 'da_communicating_now',
    signalRole: 'active_pressure',
    text: {
      en: {
        prompt: 'Are you currently communicating with this person?',
        helperText: 'For example, still on the phone, video call, or replying on WhatsApp.',
      },
      hi: {
        prompt: 'क्या आप अभी भी इस व्यक्ति से बात या चैट कर रहे हैं?',
        helperText: 'जैसे कि अभी भी फ़ोन कॉल, वीडियो कॉल या व्हाट्सएप चैट पर जुड़े रहना।',
      },
      ta: {
        prompt: 'நீங்கள் தற்போது அந்த நபருடன் தொடர்பில் இருக்கிறீர்களா?',
        helperText: 'உதாரணமாக, இன்னும் அழைப்பில், வீடியோ அழைப்பில் அல்லது வாட்ஸ்அப்பில் பேசிக்கொண்டிருக்கிறீர்களா.',
      },
    },
  },
  kyc_channel: {
    id: 'kyc_channel',
    signalRole: 'channel_or_threat',
    text: {
      en: {
        prompt: 'Did you receive the message through SMS, WhatsApp or email?',
        helperText: 'Unexpected KYC or account-block notices sent via chat or SMS are common scam triggers.',
      },
      hi: {
        prompt: 'क्या आपको यह संदेश SMS, WhatsApp या ईमेल के माध्यम से मिला है?',
        helperText: 'अनपेक्षित KYC या खाता बंद होने वाले संदेश अक्सर SMS या चैट से भेजे जाते हैं।',
      },
      ta: {
        prompt: 'இந்தச் செய்தி SMS, WhatsApp அல்லது மின்னஞ்சல் வழியாக உங்களுக்கு வந்ததா?',
        helperText: 'எதிர்பாராத KYC அல்லது கணக்கு முடக்க அறிவிப்புகள் பெரும்பாலும் SMS அல்லது செய்திகள் வழியாக வருகின்றன.',
      },
    },
  },
  kyc_clicked_link: {
    id: 'kyc_clicked_link',
    signalRole: 'link_clicked',
    text: {
      en: {
        prompt: 'Have you clicked the supplied link?',
        helperText: 'Include tapping a shortened link or opening a webpage attached to the message.',
      },
      hi: {
        prompt: 'क्या आपने संदेश में दिए गए लिंक पर क्लिक किया है?',
        helperText: 'यदि आपने लिंक खोला या किसी पेज पर गए, तो कृपया हाँ चुनें।',
      },
      ta: {
        prompt: 'செய்தியில் வழங்கப்பட்ட இணைப்பை நீங்கள் கிளிக் செய்துவிட்டீர்களா?',
        helperText: 'அந்த இணையதளப் பக்கத்தைத் திறந்திருந்தால் ஆம் என்பதைத் தேர்ந்தெடுக்கவும்.',
      },
    },
  },
  kyc_entered_info: {
    id: 'kyc_entered_info',
    signalRole: 'credentials_shared',
    text: {
      en: {
        prompt: 'Have you entered any personal or banking information?',
        helperText: 'Do not type those details here. Only tell RUKO whether any details were submitted.',
      },
      hi: {
        prompt: 'क्या आपने कोई व्यक्तिगत या बैंकिंग जानकारी दर्ज की है?',
        helperText: 'यहाँ कोई जानकारी न लिखें। केवल यह बताएं कि क्या आपने विवरण दर्ज किया था।',
      },
      ta: {
        prompt: 'தனிப்பட்ட அல்லது வங்கித் தகவல்கள் எதையும் நீங்கள் உள்ளிட்டுள்ளீர்களா?',
        helperText: 'அந்த விவரங்களை இங்கே தட்டச்சு செய்ய வேண்டாம்; விவரங்களைப் பதிவிட்டீர்களா என்று மட்டும் கூறுங்கள்.',
      },
    },
  },
  fin_transferred: {
    id: 'fin_transferred',
    signalRole: 'money_transferred',
    text: {
      en: {
        prompt: 'Have you already transferred money?',
        helperText: 'Includes any UPI payment, QR scan, bank transfer, or card payment.',
      },
      hi: {
        prompt: 'क्या आपने पहले ही पैसे ट्रांसफर कर दिए हैं?',
        helperText: 'इसमें कोई भी UPI भुगतान, QR स्कैन, बैंक ट्रांसफर या कार्ड भुगतान शामिल है।',
      },
      ta: {
        prompt: 'நீங்கள் ஏற்கனவே பணம் அனுப்பிவிட்டீர்களா?',
        helperText: 'UPI பணப்பரிமாற்றம், QR ஸ்கேன், வங்கிப் பரிமாற்றம் அல்லது கார்டு கட்டணம் அனைத்தும் இதில் அடங்கும்.',
      },
    },
  },
  fin_shared_secret: {
    id: 'fin_shared_secret',
    signalRole: 'credentials_shared',
    text: {
      en: {
        prompt: 'Did you share an OTP, PIN or password?',
        helperText: 'Never enter the actual OTP, PIN, or password into RUKO.',
      },
      hi: {
        prompt: 'क्या आपने कोई OTP, PIN या पासवर्ड साझा किया है?',
        helperText: 'अपना असली OTP, PIN या पासवर्ड कभी भी RUKO में न लिखें।',
      },
      ta: {
        prompt: 'OTP, PIN அல்லது கடவுச்சொல் எதையும் நீங்கள் பகிர்ந்தீர்களா?',
        helperText: 'உங்கள் உண்மையான OTP, PIN அல்லது கடவுச்சொல்லை ஒருபோதும் RUKO-வில் உள்ளிட வேண்டாம்.',
      },
    },
  },
  fin_still_pressuring: {
    id: 'fin_still_pressuring',
    signalRole: 'active_pressure',
    text: {
      en: {
        prompt: 'Is the person still contacting or pressuring you?',
        helperText: 'For example, repeated calls, follow-up messages, or threats to pay more.',
      },
      hi: {
        prompt: 'क्या वह व्यक्ति अभी भी आपसे संपर्क कर रहा है या दबाव डाल रहा है?',
        helperText: 'जैसे कि बार-बार कॉल करना, संदेश भेजना या और पैसे मांगना।',
      },
      ta: {
        prompt: 'அந்த நபர் இன்னும் உங்களைத் தொடர்பு கொள்கிறாரா அல்லது அழுத்தம் கொடுக்கிறாரா?',
        helperText: 'தொடர்ந்து அழைப்பதோ அல்லது மேலும் பணம் செலுத்துமாறு மிரட்டுவதோ இதில் அடங்கும்.',
      },
    },
  },
  gen_clicked_or_installed: {
    id: 'gen_clicked_or_installed',
    signalRole: 'link_clicked',
    text: {
      en: {
        prompt: 'Have you clicked any supplied link or installed a suggested app?',
        helperText: 'Includes remote-support apps or APK files sent over chat.',
      },
      hi: {
        prompt: 'क्या आपने किसी दिए गए लिंक पर क्लिक किया है या कोई सुझाया गया ऐप इंस्टॉल किया है?',
        helperText: 'इसमें चैट से भेजे गए स्क्रीन-शेयरिंग या APK ऐप भी शामिल हैं।',
      },
      ta: {
        prompt: 'வழங்கப்பட்ட இணைப்பை கிளிக் செய்தீர்களா அல்லது பரிந்துரைக்கப்பட்ட செயலியை நிறுவினீர்களா?',
        helperText: 'அரட்டை மூலம் அனுப்பப்பட்ட திரை-பகிர்வு செயலிகளும் இதில் அடங்கும்.',
      },
    },
  },
};

function buildQuestion(
  key: keyof typeof QUESTION_BANK,
  scenario: ScamScenarioKind,
  language: SupportedLanguage,
): AdaptiveQuestion {
  const tpl = QUESTION_BANK[key];
  const loc = tpl.text[language] || tpl.text.en;
  return {
    id: tpl.id,
    scenario,
    promptKey: key,
    prompt: loc.prompt,
    helperText: loc.helperText,
    signalRole: tpl.signalRole,
  };
}

export function getNextAdaptiveQuestion(params: {
  analysis: AnalysisResult;
  language: SupportedLanguage;
  priorAnswers: AssessmentAnswerRecord[];
}): {
  scenario: ScamScenarioKind;
  totalMaxQuestions: number;
  currentIndex: number;
  nextQuestion: AdaptiveQuestion | null;
  done: boolean;
} {
  const { analysis, language, priorAnswers } = params;
  const scenario = inferScamScenario(analysis);
  const answeredIds = new Set(priorAnswers.map((a) => a.questionId));
  const answerById = new Map(priorAnswers.map((a) => [a.questionId, a.answer]));

  if (priorAnswers.length >= 3) {
    return {
      scenario,
      totalMaxQuestions: 3,
      currentIndex: priorAnswers.length,
      nextQuestion: null,
      done: true,
    };
  }

  let nextKey: keyof typeof QUESTION_BANK | null = null;

  if (scenario === 'digital_arrest') {
    if (!answeredIds.has('da_threat')) {
      nextKey = 'da_threat';
    } else if (!answeredIds.has('da_asked_money_info')) {
      nextKey = 'da_asked_money_info';
    } else if (answerById.get('da_asked_money_info') === 'yes') {
      if (!answeredIds.has('da_transferred_already')) {
        nextKey = 'da_transferred_already';
      }
    } else if (!answeredIds.has('da_communicating_now')) {
      nextKey = 'da_communicating_now';
    }
  } else if (scenario === 'fake_kyc') {
    if (!answeredIds.has('kyc_channel')) {
      nextKey = 'kyc_channel';
    } else if (!answeredIds.has('kyc_clicked_link')) {
      nextKey = 'kyc_clicked_link';
    } else if (answerById.get('kyc_clicked_link') === 'no') {
      // Skip asking whether they entered info on the link if they never clicked it; ask if they are under call pressure.
      if (!answeredIds.has('fin_still_pressuring')) {
        nextKey = 'fin_still_pressuring';
      }
    } else if (!answeredIds.has('kyc_entered_info')) {
      nextKey = 'kyc_entered_info';
    }
  } else if (scenario === 'financial_fraud') {
    if (!answeredIds.has('fin_transferred')) {
      nextKey = 'fin_transferred';
    } else if (!answeredIds.has('fin_shared_secret')) {
      nextKey = 'fin_shared_secret';
    } else if (!answeredIds.has('fin_still_pressuring')) {
      nextKey = 'fin_still_pressuring';
    }
  } else {
    // job_or_delivery or general_suspicious
    if (!answeredIds.has('fin_transferred')) {
      nextKey = 'fin_transferred';
    } else if (answerById.get('fin_transferred') === 'yes') {
      if (!answeredIds.has('fin_shared_secret')) {
        nextKey = 'fin_shared_secret';
      } else if (!answeredIds.has('fin_still_pressuring')) {
        nextKey = 'fin_still_pressuring';
      }
    } else if (!answeredIds.has('gen_clicked_or_installed')) {
      nextKey = 'gen_clicked_or_installed';
    } else if (answerById.get('gen_clicked_or_installed') === 'yes') {
      if (!answeredIds.has('fin_shared_secret')) {
        nextKey = 'fin_shared_secret';
      }
    } else if (!answeredIds.has('fin_still_pressuring')) {
      nextKey = 'fin_still_pressuring';
    }
  }

  return {
    scenario,
    totalMaxQuestions: 3,
    currentIndex: priorAnswers.length,
    nextQuestion: nextKey ? buildQuestion(nextKey, scenario, language) : null,
    done: nextKey === null,
  };
}

const CATEGORY_TEXT: Record<
  SupportedLanguage,
  Record<SituationCategoryCode, { title: string; reason: string }>
> = {
  en: {
    A: {
      title: 'Suspicious content received, no action taken',
      reason:
        'Based on your answers, you have not transferred money, shared credentials, clicked a risky link, or reported ongoing live pressure.',
    },
    B: {
      title: 'Currently under active pressure',
      reason:
        'Your answers indicate active threats or ongoing contact from the sender, without a confirmed money transfer or credential disclosure yet.',
    },
    C: {
      title: 'Clicked a suspicious link or installed a suggested app',
      reason:
        'You indicated clicking a link or installing an app, so account-protection and verification steps take priority.',
    },
    D: {
      title: 'Shared personal or banking information',
      reason:
        'You indicated sharing personal details, an OTP, PIN, or password, which requires immediate official bank and account-security steps.',
    },
    E: {
      title: 'Money already transferred',
      reason:
        'You indicated that money has already been transferred, so time-critical helpline reporting (1930) and evidence preservation apply immediately.',
    },
  },
  hi: {
    A: {
      title: 'संदिग्ध संदेश मिला है, कोई कार्रवाई नहीं की गई',
      reason:
        'आपके उत्तरों के अनुसार आपने न तो पैसे भेजे हैं, न गोपनीय जानकारी दी है, न लिंक खोला है और न ही अभी सक्रिय कॉल दबाव में हैं।',
    },
    B: {
      title: 'वर्तमान में सक्रिय दबाव में हैं',
      reason:
        'आपके उत्तर बताते हैं कि सामने वाला अभी भी संपर्क या धमकी से दबाव बना रहा है, लेकिन पैसे या गोपनीय कोड की पुष्टि नहीं हुई है।',
    },
    C: {
      title: 'संदिग्ध लिंक खोला या ऐप इंस्टॉल किया गया',
      reason:
        'आपने लिंक खोलने या ऐप इंस्टॉल करने का संकेत दिया है, इसलिए अब खाते की सुरक्षा और आधिकारिक सत्यापन सबसे पहले जरूरी हैं।',
    },
    D: {
      title: 'व्यक्तिगत या बैंकिंग जानकारी साझा हो चुकी है',
      reason:
        'आपने व्यक्तिगत विवरण, OTP, PIN या पासवर्ड साझा होने का संकेत दिया है, इसलिए बैंक के आधिकारिक चैनल से तुरंत सुरक्षा कदम उठाना जरूरी है।',
    },
    E: {
      title: 'पैसे पहले ही ट्रांसफर हो चुके हैं',
      reason:
        'आपने पैसे ट्रांसफर होने की पुष्टि की है, इसलिए तुरंत 1930 हेल्पलाइन पर कॉल करना और प्रमाण सुरक्षित रखना सबसे महत्वपूर्ण है।',
    },
  },
  ta: {
    A: {
      title: 'சந்தேகத்திற்குரிய செய்தி பெறப்பட்டது, நடவடிக்கை எடுக்கப்படவில்லை',
      reason:
        'உங்கள் பதில்களின் அடிப்படையில், நீங்கள் பணம் அனுப்பவில்லை, ரகசியத் தகவல்களைப் பகிரவில்லை, இணைப்பைத் திறக்கவில்லை.',
    },
    B: {
      title: 'தற்போது நேரடி அழுத்தத்தில் உள்ளீர்கள்',
      reason:
        'அனுப்புநர் இன்னும் தொடர்பு கொண்டு மிரட்டுவதாகவோ அழுத்தம் கொடுப்பதாகவோ உங்கள் பதில்கள் தெரிவிக்கின்றன.',
    },
    C: {
      title: 'சந்தேகத்திற்குரிய இணைப்பைக் கிளிக் செய்துள்ளீர்கள்',
      reason:
        'நீங்கள் இணைப்பைத் திறந்ததாகவோ செயலியை நிறுவியதாகவோ குறிப்பிட்டதால், கணக்குப் பாதுகாப்புப் படிகள் முன்னுரிமை பெறுகின்றன.',
    },
    D: {
      title: 'தனிப்பட்ட அல்லது வங்கித் தகவல்கள் பகிரப்பட்டுள்ளன',
      reason:
        'தனிப்பட்ட விவரங்கள், OTP, PIN அல்லது கடவுச்சொல் பகிரப்பட்டதாகத் தெரிவித்ததால் உடனடி வங்கிப் பாதுகாப்பு நடவடிக்கைகள் தேவை.',
    },
    E: {
      title: 'பணம் ஏற்கனவே அனுப்பப்பட்டுவிட்டது',
      reason:
        'பணம் அனுப்பப்பட்டதாக நீங்கள் தெரிவித்ததால், உடனடியாக 1930 உதவி எண்ணுக்கு அழைப்பதும் ஆதாரங்களைப் பாதுகாப்பதும் அவசியம்.',
    },
  },
};

export function classifySituation(params: {
  analysis: AnalysisResult;
  answers: AssessmentAnswerRecord[];
  language: SupportedLanguage;
}): SituationClassification {
  const { analysis, answers, language } = params;
  const scenario = inferScamScenario(analysis);

  const hasYes = (role: AdaptiveQuestion['signalRole']) =>
    answers.some((a) => a.signalRole === role && a.answer === 'yes');
  const hasNotSure = answers.some((a) => a.answer === 'not_sure');

  let categoryCode: SituationCategoryCode = 'A';
  let stage: SituationStage = 'received_only';

  if (hasYes('money_transferred')) {
    categoryCode = 'E';
    stage = 'lost_money';
  } else if (hasYes('credentials_shared')) {
    categoryCode = 'D';
    stage = 'shared_info';
  } else if (hasYes('link_clicked')) {
    categoryCode = 'C';
    stage = 'clicked_link';
  } else if (
    hasYes('active_pressure') ||
    answers.some((a) => a.questionId === 'da_asked_money_info' && a.answer === 'yes')
  ) {
    categoryCode = 'B';
    stage = 'active_pressure';
  }

  const localized = (CATEGORY_TEXT[language] || CATEGORY_TEXT.en)[categoryCode];

  return {
    categoryCode,
    stage,
    scenario,
    categoryTitle: localized.title,
    explanation: localized.reason,
    hasUncertainty: hasNotSure,
  };
}

export function summarizeStageLabel(stage: SituationStage): string {
  switch (stage) {
    case 'received_only':
      return 'Message received only';
    case 'active_pressure':
      return 'Under active pressure';
    case 'clicked_link':
      return 'Link clicked or app installed';
    case 'shared_info':
      return 'Information shared';
    case 'lost_money':
      return 'Financial loss occurred';
  }
}
