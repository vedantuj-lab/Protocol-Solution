import type {
  RiskSignalLevel,
  SupportedLanguage,
  TacticConfidence,
  TacticId,
  UrlThreatStatus,
} from './rukoTypes.ts';

export interface TacticTranslation {
  name: string;
  plainRiskWhy: string;
}

export interface RukoTranslations {
  brandTagline: string;
  nav: {
    home: string;
    howItWorks: string;
    features: string;
    safetyGuide: string;
    about: string;
    checkMessage: string;
    languageLabel: string;
    backToHome: string;
    backToChecker: string;
    backToResults: string;
    scamChecker: string;
    privacy: string;
    terms: string;
    disclaimer: string;
    close: string;
  };
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    reassurance: string;
    diagramBadge: string;
    diagramNote: string;
    step1Title: string;
    step1Quote: string;
    step2Title: string;
    step2Tag: string;
    step3Title: string;
    step3Body: string;
    step4Title: string;
    step4Body: string;
  };
  landing: {
    problemKicker: string;
    problemHeading: string;
    problemBody: string;
    complaintsLabel: string;
    valueLabel: string;
    howKicker: string;
    howHeading: string;
    howBody: string;
    featuresKicker: string;
    featuresHeading: string;
    featuresBody: string;
    exampleKicker: string;
    exampleHeading: string;
    exampleBody: string;
    exampleBadge: string;
    whyKicker: string;
    whyHeading: string;
    whyBody1: string;
    whyBody2: string;
    methodologyBtn: string;
    langKicker: string;
    langHeading: string;
    langBody: string;
    resourcesKicker: string;
    resourcesHeading: string;
    resourcesBody: string;
    finalHeading: string;
    finalBody: string;
    finalCta: string;
  };
  checker: {
    heading: string;
    description: string;
    credBannerTitle: string;
    credBannerBody: string;
    modeMessage: string;
    modeScreenshot: string;
    modeUrl: string;
    messageLabel: string;
    messagePlaceholder: string;
    messageHint: string;
    pasteBtn: string;
    analyseBtn: string;
    analysingBtn: string;
    checkBtn: string;
    checkingBtn: string;
    clearBtn: string;
    uploadTitle: string;
    uploadDesc: string;
    uploadFormats: string;
    urlLabel: string;
    urlHint: string;
    checkingTitle: string;
    stageReceiving: string;
    stageProcessing: string;
    stageProcessingOcr: string;
    stageAnalyzing: string;
    stageReady: string;
    recentHeading: string;
    recentStoredLabel: string;
    storeConsentLabel: string;
    errors: {
      emptyMessage: string;
      shortMessage: string;
      tooLongMessage: string;
      emptyImage: string;
      emptyUrl: string;
      invalidUrl: string;
      unsupportedUrlScheme: string;
      localUrlBlocked: string;
      unsupportedImage: string;
      largeImage: string;
      rateLimited: string;
      unsupportedLanguage: string;
      networkLost: string;
      backendUnavailable: string;
      tryAgain: string;
    };
  };
  results: {
    section1Title: string;
    section2Title: string;
    section3Title: string;
    section4Title: string;
    section5Title: string;
    summaryHeading: string;
    limitationsHeading: string;
    readMethodology: string;
    tacticsFoundSuffix: string;
    noTacticsBody: string;
    exactEvidenceLabel: string;
    explanationLabel: string;
    whyThisMattersLabel: string;
    confidenceLabel: Record<TacticConfidence, string>;
    riskStatusLabels: Record<RiskSignalLevel, string>;
    urlStatusLabels: Record<UrlThreatStatus, string>;
    urlSafetyDisclaimer: string;
    urlNoStructuralFlags: string;
    whyRiskyIntroDetected: string;
    whyRiskyIntroNone: string;
    whyRiskyIntroUnable: string;
    whyRiskyMixedLangNote: string;
    continueAssessmentCta: string;
    continueAssessmentNote: string;
    returnCheckerCta: string;
    reviewContentToggleShow: string;
    reviewContentToggleHide: string;
    reviewContentTitle: string;
    ocrSectionTitle: string;
    highRiskRequestsTitle: string;
    combinationsTitle: string;
    promptInjectionTitle: string;
    promptInjectionBody: string;
    credentialMaskedTitle: string;
    incompleteErrorTitle: string;
    incompleteErrorBody: string;
    loadingTitle: string;
    loadingStage: string;
    checkAnother: string;
  };
  assessment: {
    pageTitle: string;
    pageSubtitle: string;
    questionProgress: string;
    yes: string;
    no: string;
    notSure: string;
    back: string;
    continue: string;
    finish: string;
    submitting: string;
    privacyNote: string;
    selectAnswerError: string;
    scenarioLabels: {
      digital_arrest: string;
      fake_kyc: string;
      financial_fraud: string;
      job_or_delivery: string;
      general_suspicious: string;
    };
  };
  guidance: {
    classificationHeading: string;
    categoryPrefix: string;
    uncertaintyNotice: string;
    recommendationsHeading: string;
    contextNotesHeading: string;
    safetyCommitmentsHeading: string;
    officialResourcesHeading: string;
    officialResourcesIntro: string;
    retakeAssessment: string;
    checkAnotherMessage: string;
    backToAnalysis: string;
    dial1930Now: string;
    visitPortal: string;
    emergencyBadge: string;
  };
  tactics: Record<TacticId, TacticTranslation>;
  footerDisclaimer: string;
}

export const TACTICS_TRANSLATIONS: Record<SupportedLanguage, Record<TacticId, TacticTranslation>> = {
  en: {
    authority_impersonation: {
      name: 'Authority Impersonation',
      plainRiskWhy:
        'Scammers pretend to be police, CBI, TRAI, RBI, courts, or bank staff so you feel too intimidated to question them or verify independently.',
    },
    fear_intimidation: {
      name: 'Fear and Intimidation',
      plainRiskWhy:
        'Threats of arrest warrants, frozen accounts, or criminal charges are designed to trigger panic so you react without checking facts.',
    },
    artificial_urgency: {
      name: 'Artificial Urgency',
      plainRiskWhy:
        'A tight countdown—like 30 minutes, 2 hours, or tonight—pushes you to act before talking to your family or checking your bank app.',
    },
    financial_pressure: {
      name: 'Financial Pressure',
      plainRiskWhy:
        'Requests for UPI transfers, verification deposits, processing fees, OTPs, or PINs are direct ways scammers take money or access accounts.',
    },
    secrecy_isolation: {
      name: 'Secrecy and Isolation',
      plainRiskWhy:
        'Telling you not to inform family or bank staff, or to stay on a video call, stops trusted people from warning you in time.',
    },
    trust_exploitation: {
      name: 'Trust Exploitation',
      plainRiskWhy:
        'Copying familiar bank KYC alerts, courier updates, customer support, or job messages lowers your guard into clicking unsafe links.',
    },
  },
  hi: {
    authority_impersonation: {
      name: 'अधिकारी या संस्था का नकली रूप',
      plainRiskWhy:
        'ठग खुद को पुलिस, सीबीआई, ट्राई, आरबीआई, कोर्ट या बैंक अधिकारी बताकर डराते हैं ताकि आप सच की जांच न करें।',
    },
    fear_intimidation: {
      name: 'डर और धमकी',
      plainRiskWhy:
        'गिरफ्तारी, वारंट या बैंक खाता बंद होने की धमकी देकर घबराहट पैदा की जाती है ताकि आप सोच-समझकर निर्णय न ले सकें।',
    },
    artificial_urgency: {
      name: 'झूठी जल्दबाज़ी',
      plainRiskWhy:
        '30 मिनट, 2 घंटे या आज रात जैसी समय-सीमा इसलिए रखी जाती है ताकि आप परिवार या बैंक से पूछे बिना तुरंत कदम उठा लें।',
    },
    financial_pressure: {
      name: 'पैसे या गोपनीय कोड का दबाव',
      plainRiskWhy:
        'वेरिफिकेशन फीस, सिक्योरिटी डिपॉजिट, यूपीआई भुगतान, ओटीपी या पिन मांगना सीधे पैसे या खाते का नियंत्रण लेने का तरीका है।',
    },
    secrecy_isolation: {
      name: 'गोपनीयता और अलग-थलग करना',
      plainRiskWhy:
        'परिवार या बैंक को न बताने और कॉल न काटने के लिए कहना इसलिए होता है ताकि कोई समय रहते आपको सावधान न कर सके।',
    },
    trust_exploitation: {
      name: 'भरोसे का गलत इस्तेमाल',
      plainRiskWhy:
        'बैंक केवाईसी, कूरियर पार्सल, कस्टमर केयर या नौकरी के भरोसेमंद संदेशों की नकल करके गलत लिंक खुलवाए जाते हैं।',
    },
  },
  ta: {
    authority_impersonation: {
      name: 'அதிகாரி அல்லது நிறுவன ஆள்மாறாட்டம்',
      plainRiskWhy:
        'காவல்துறை, சிபிஐ, டிராய், ரிசர்வ் வங்கி அல்லது வங்கி அதிகாரி போல நடித்து, நீங்கள் கேள்வி கேட்காமல் பயப்பட வைக்கிறார்கள்.',
    },
    fear_intimidation: {
      name: 'பயம் மற்றும் மிரட்டல்',
      plainRiskWhy:
        'கைது வாரண்ட், வழக்கு அல்லது வங்கிக் கணக்கு முடக்கம் என மிரட்டுவது, நீங்கள் பதட்டத்தில் தவறான முடிவெடுக்கச் செய்கிறது.',
    },
    artificial_urgency: {
      name: 'செயற்கை அவசரம்',
      plainRiskWhy:
        '30 நிமிடம் அல்லது 2 மணி நேரம் போன்ற குறுகிய காலக்கெடு, நீங்கள் குடும்பத்தினர் அல்லது வங்கியுடன் சரிபார்க்காமல் செயல்படத் தூண்டுகிறது.',
    },
    financial_pressure: {
      name: 'பணம் அல்லது ரகசியக் குறியீடு அழுத்தம்',
      plainRiskWhy:
        'சரிபார்ப்பு கட்டணம், யுபிஐ பணம், ஓடிபி (OTP), பின் (PIN) அல்லது கடவுச்சொல் கேட்பது பணத்தையும் கணக்கையும் பறிக்கும் நேரடி வழியாகும்.',
    },
    secrecy_isolation: {
      name: 'ரகசியம் மற்றும் தனிமைப்படுத்தல்',
      plainRiskWhy:
        'குடும்பத்திடமோ வங்கியிடமோ சொல்லாதீர்கள் அல்லது அழைப்பைத் துண்டிக்காதீர்கள் எனக் கூறுவது, மற்றவர்கள் உங்களை எச்சரிப்பதைத் தடுக்கவே.',
    },
    trust_exploitation: {
      name: 'நம்பிக்கையைத் தவறாகப் பயன்படுத்துதல்',
      plainRiskWhy:
        'வங்கி கேஒய்சி (KYC), கொரியர் பார்சல், வாடிக்கையாளர் சேவை அல்லது வேலை வாய்ப்பு போல நடித்து ஆபத்தான இணைப்புகளைக் கிளிக் செய்ய வைக்கிறார்கள்.',
    },
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, RukoTranslations> = {
  en: {
    brandTagline: 'Pause the Pressure. Understand the Risk. Act Safely.',
    nav: {
      home: 'Home',
      howItWorks: 'How It Works',
      features: 'Features',
      safetyGuide: 'Safety Guide',
      about: 'About',
      checkMessage: 'Check a Message',
      languageLabel: 'Language',
      backToHome: 'Back to Home',
      backToChecker: 'Back to Scam Checker',
      backToResults: 'Back to Analysis Results',
      scamChecker: 'Scam Checker',
      privacy: 'Privacy Policy',
      terms: 'Terms',
      disclaimer: 'Disclaimer',
      close: 'Close',
    },
    hero: {
      kicker: 'RUKO – Your Second Opinion Against Scams',
      headline: 'Before You Trust That Message, Check It.',
      subheadline:
        'Scammers use fear, urgency and trust to manipulate people. RUKO helps you understand suspicious messages, identify warning signs and decide what to do next.',
      primaryCta: 'Check a Suspicious Message',
      secondaryCta: 'How RUKO Works',
      reassurance:
        'Pause the Pressure. Understand the Risk. Act Safely. · Never asks for OTPs, PINs, or passwords.',
      diagramBadge: 'Example Flow',
      diagramNote: 'ILLUSTRATIVE WORKFLOW · NOT A LIVE SCAN',
      step1Title: '1. Suspicious Message Submitted',
      step1Quote:
        '"Your bank KYC is blocked today. Update within 2 hours or account freezes. Do not tell anyone."',
      step2Title: '2. Message Analysed for Patterns',
      step2Tag: 'Rules + AI Context',
      step3Title: '3. Identified Social-Engineering Tactics',
      step3Body:
        'Artificial urgency ("within 2 hours") · Fear ("account freezes") · Secrecy ("do not tell anyone")',
      step4Title: '4. Clear Safety Recommendation',
      step4Body:
        "Pause before clicking. Open your bank's official app or call the number on the back of your card to check your KYC status independently.",
    },
    landing: {
      problemKicker: 'Section 02 · The Problem',
      problemHeading: 'Not Every Scam Looks Like a Scam.',
      problemBody:
        'Many fraudulent messages look like everyday bank notices, courier alerts, job replies, or official calls. What gives them away is how they pressure your emotions.',
      complaintsLabel: '2025 cyber-fraud complaints (MHA)',
      valueLabel: 'Reported 2025 fraud value (MHA)',
      howKicker: 'Section 03 · How RUKO Works',
      howHeading: 'Five Steps From Panic to Clarity',
      howBody:
        'RUKO walks you through a calm, structured second opinion before you click, reply, or transfer money.',
      featuresKicker: 'Section 04 · Five Core Features',
      featuresHeading: 'Built for Real People Under Real Pressure',
      featuresBody:
        'Designed to be readable and practical for older adults, students, families, and first-time digital payment users.',
      exampleKicker: 'Section 05 · Example Analysis',
      exampleHeading: 'How RUKO Explains a Suspicious KYC Message',
      exampleBody:
        'Below is a sample walkthrough showing how RUKO breaks down psychological tactics instead of showing only a bare warning score.',
      exampleBadge: 'Illustrative example – not a live scan',
      whyKicker: 'Section 06 · Why RUKO',
      whyHeading: 'Explanation and Context Before Any Action',
      whyBody1:
        'Many digital safety tools already offer message scanning, screenshot reading, and URL checks. RUKO goes beyond identifying suspicious communications by helping people understand manipulation tactics, assess their situation and take safer, independently verifiable actions.',
      whyBody2:
        'Instead of treating someone who only received a text the same as someone currently on an intimidation call or someone who has already transferred funds, RUKO adapts its guidance to what has actually happened—while clearly stating what automated checks cannot verify.',
      methodologyBtn: 'Read Methodology & Limitations',
      langKicker: 'Section 07 · Languages',
      langHeading: 'English, Hindi, and Tamil Support',
      langBody:
        'Scams arrive in everyday regional and code-mixed speech. RUKO offers full interface and safety explanations in English, Hindi, and Tamil, while Hinglish and Tanglish code-mixed message patterns are supported in analysis and actively tested.',
      resourcesKicker: 'Section 08 · Safety Resources',
      resourcesHeading: 'Verified Indian Reporting Channels',
      resourcesBody:
        'RUKO cannot block bank transactions, contact law enforcement on your behalf, or promise recovery of lost money. Use these official Indian portals and helplines directly when needed.',
      finalHeading: 'Pause Before You Act.',
      finalBody:
        'Take thirty calm seconds to inspect the message or link before you reply, tap, or share anything.',
      finalCta: 'Check Something Suspicious',
    },
    checker: {
      heading: 'Check Something Suspicious',
      description:
        'Paste a message, upload a screenshot or check a website link. RUKO will help you understand possible warning signs.',
      credBannerTitle:
        'Never enter your OTP, UPI PIN, banking password or other sensitive credentials into RUKO.',
      credBannerBody:
        'RUKO does not need passwords, OTPs, PINs, CVVs, or complete banking details to analyse a suspicious message. Remove or mask personal codes before pasting.',
      modeMessage: 'Message',
      modeScreenshot: 'Screenshot',
      modeUrl: 'Website Link',
      messageLabel: 'Suspicious message text',
      messagePlaceholder: 'Paste the suspicious SMS, WhatsApp message or email here...',
      messageHint:
        'Maximum 8,000 characters · Supports English, Hindi, Tamil, and common Hinglish / Tanglish cues.',
      pasteBtn: 'Paste',
      analyseBtn: 'Analyse',
      analysingBtn: 'Analysing...',
      checkBtn: 'Check',
      checkingBtn: 'Checking Link...',
      clearBtn: 'Clear',
      uploadTitle: 'Upload a screenshot of the message or notice',
      uploadDesc: 'Drag and drop an image here, or browse from your phone or computer.',
      uploadFormats: 'Accepted formats: PNG, JPG, JPEG, WebP · Maximum file size: 5 MB',
      urlLabel: 'Website link to inspect',
      urlHint:
        'Include http:// or https://. RUKO checks link structure without opening risky pages on your device.',
      checkingTitle: 'Checking your submission',
      stageReceiving: 'Receiving submission',
      stageProcessing: 'Processing content',
      stageProcessingOcr: 'Processing screenshot & running OCR',
      stageAnalyzing: 'Analysis in progress',
      stageReady: 'Result ready',
      recentHeading: 'Recent Saved Checks',
      recentStoredLabel: 'stored locally',
      storeConsentLabel:
        'Temporarily retain masked text for 24 hours so I can reopen this check later (leave unchecked to keep summary only).',
      errors: {
        emptyMessage: 'Please paste or type a message before clicking Analyse.',
        shortMessage: 'Please enter at least 6 characters so RUKO has enough text to check.',
        tooLongMessage: 'This message exceeds 8,000 characters. Please trim extra thread history.',
        emptyImage: 'Please upload a screenshot image before clicking Analyse.',
        emptyUrl: 'Please enter a website link before clicking Check.',
        invalidUrl: 'Enter a valid link starting with http:// or https://.',
        unsupportedUrlScheme: 'Only http:// and https:// links can be checked.',
        localUrlBlocked: 'Local or private network addresses cannot be checked.',
        unsupportedImage:
          'Unsupported file format. Please choose a PNG, JPG, JPEG, or WebP screenshot.',
        largeImage: 'Screenshot exceeds the 5 MB file-size limit. Please choose a smaller image.',
        rateLimited: 'Too many checks submitted too quickly. Please pause for a minute and try again.',
        unsupportedLanguage: 'Please choose English, Hindi, or Tamil for analysis.',
        networkLost: 'Network Connection Lost',
        backendUnavailable: 'Backend Unavailable',
        tryAgain: 'Try Again',
      },
    },
    results: {
      section1Title: 'Section 1 · Overall Assessment',
      section2Title: 'Section 2 · What RUKO Noticed',
      section3Title: 'Section 3 · Why This May Be Risky',
      section4Title: 'Section 4 · URL Assessment',
      section5Title: 'Section 5 · Next Step',
      summaryHeading: 'Second-Opinion Summary',
      limitationsHeading: 'Important Limitations',
      readMethodology: 'Read full methodology',
      tacticsFoundSuffix: 'detected',
      noTacticsBody:
        'No specific social-engineering tactic patterns were flagged in this submission. Absence of flagged patterns is never proof of safety—verify unexpected requests independently.',
      exactEvidenceLabel: 'Exact suspicious evidence',
      explanationLabel: 'Explanation',
      whyThisMattersLabel: 'Why this matters',
      confidenceLabel: {
        high: 'High confidence',
        medium: 'Medium confidence',
        low: 'Low confidence',
      },
      riskStatusLabels: {
        suspicious_indicators_detected: 'Suspicious indicators detected',
        potentially_risky: 'Potentially risky',
        no_strong_indicators_detected: 'No strong indicators detected',
        unable_to_assess_reliably: 'Unable to assess reliably',
      },
      urlStatusLabels: {
        known_threat_indicator_found: 'Known threat indicator found',
        no_known_threat_indicator_found: 'No known threat indicator found',
        could_not_be_checked: 'URL could not be checked',
        service_unavailable: 'Threat-intelligence service unavailable',
      },
      urlSafetyDisclaimer:
        'Absence of a known threat indicator does not guarantee that this website is safe or legitimate.',
      urlNoStructuralFlags: 'No structural domain warning flags were triggered.',
      whyRiskyIntroDetected:
        'Messages that combine emotional pressure with urgent instructions often aim to stop you from slowing down and checking with a real bank, official app, or trusted family member.',
      whyRiskyIntroNone:
        'Even when automated checks do not highlight strong scam cues, polite or neutral messages can still come from unfamiliar numbers or newly created accounts. Always confirm independently before sharing details or sending money.',
      whyRiskyIntroUnable:
        'This submission did not contain enough clear, readable context to evaluate manipulation tactics reliably. If this came from a cropped screenshot or brief text, try pasting the full message or sharing a clearer image.',
      whyRiskyMixedLangNote:
        'Original phrases from the submitted message are kept verbatim above as evidence so nothing important is lost in translation.',
      continueAssessmentCta: 'Continue to Situation Assessment',
      continueAssessmentNote:
        'Answer up to 3 quick questions about what has happened so far to get safety guidance matched to your situation.',
      returnCheckerCta: 'Return to Scam Checker',
      reviewContentToggleShow: 'Review submitted content',
      reviewContentToggleHide: 'Hide submitted content',
      reviewContentTitle: 'Submitted Content (Sensitive Digits Masked)',
      ocrSectionTitle: 'Text Extracted From Screenshot (OCR)',
      highRiskRequestsTitle: 'High-Risk Requests Identified',
      combinationsTitle: 'Suspicious Tactic Combinations',
      promptInjectionTitle: 'Untrusted Instruction Pattern Ignored',
      promptInjectionBody:
        'The submitted text included command-like wording attempting to alter the verdict. RUKO treated all submitted text strictly as untrusted data.',
      credentialMaskedTitle: 'Sensitive Numbers Automatically Masked',
      incompleteErrorTitle: 'Analysis Data Incomplete or Unavailable',
      incompleteErrorBody:
        'We could not load a complete analysis response from the server. Please return to the checker and run the check again.',
      loadingTitle: 'Loading Analysis Result',
      loadingStage: 'Fetching analysis...',
      checkAnother: 'Check Another Message',
    },
    assessment: {
      pageTitle: 'Situation Assessment',
      pageSubtitle:
        'Answer up to 3 quick questions so RUKO can tailor safety steps to what has actually happened. Never enter OTPs, PINs, or passwords.',
      questionProgress: 'Question',
      yes: 'Yes',
      no: 'No',
      notSure: 'Not sure',
      back: 'Back',
      continue: 'Continue',
      finish: 'See Safety Guidance',
      submitting: 'Preparing tailored guidance...',
      privacyNote:
        'Only your Yes / No / Not sure choices are saved for this check—never personal IDs, OTPs, PINs, or banking passwords.',
      selectAnswerError: 'Please choose Yes, No, or Not sure before continuing.',
      scenarioLabels: {
        digital_arrest: 'Digital Arrest / Official Threat Check',
        fake_kyc: 'KYC / Link Verification Check',
        financial_fraud: 'Payment / Credential Safety Check',
        job_or_delivery: 'Job / Parcel Offer Check',
        general_suspicious: 'Situation Safety Check',
      },
    },
    guidance: {
      classificationHeading: 'Your Situation Assessment',
      categoryPrefix: 'Category',
      uncertaintyNotice:
        'Because one or more answers were "Not sure", RUKO included extra protective steps so you stay safe while verifying.',
      recommendationsHeading: 'Recommended Steps for Your Situation',
      contextNotesHeading: 'Additional Context From Your Check',
      safetyCommitmentsHeading: 'What RUKO Can and Cannot Do',
      officialResourcesHeading: 'Official Indian Reporting Channels',
      officialResourcesIntro:
        'RUKO is an independent safety guide—not a bank or government portal. It cannot freeze accounts, contact police, or reverse transactions. Use these official Indian channels directly:',
      retakeAssessment: 'Change Situation Answers',
      checkAnotherMessage: 'Check Another Message',
      backToAnalysis: 'Review Analysis Findings',
      dial1930Now: 'Dial 1930 (24x7 Helpline)',
      visitPortal: 'Open Portal',
      emergencyBadge: 'Urgent Financial Action',
    },
    tactics: TACTICS_TRANSLATIONS.en,
    footerDisclaimer:
      'RUKO never requests passwords, OTPs, PINs, or complete banking credentials, never claims a communication is definitely safe, never promises recovery of lost funds, and never claims to block transactions or contact police directly.',
  },

  hi: {
    brandTagline: 'दबाव रोकें। जोखिम समझें। सुरक्षित कदम उठाएं।',
    nav: {
      home: 'होम',
      howItWorks: 'यह कैसे काम करता है',
      features: 'मुख्य सुविधाएं',
      safetyGuide: 'सुरक्षा गाइड',
      about: 'हमारे बारे में',
      checkMessage: 'संदेश जांचें',
      languageLabel: 'भाषा',
      backToHome: 'होम पर वापस जाएं',
      backToChecker: 'स्कैम चेकर पर वापस जाएं',
      backToResults: 'जांच परिणाम पर वापस जाएं',
      scamChecker: 'स्कैम चेकर',
      privacy: 'गोपनीयता नीति',
      terms: 'उपयोग की शर्तें',
      disclaimer: 'अस्वीकरण',
      close: 'बंद करें',
    },
    hero: {
      kicker: 'RUKO – धोखाधड़ी के खिलाफ आपकी दूसरी राय',
      headline: 'किसी संदेश पर भरोसा करने से पहले, उसे जांच लें।',
      subheadline:
        'ठग लोगों को डराने, जल्दबाज़ी दिखाने और भरोसे का गलत फायदा उठाने की कोशिश करते हैं। RUKO आपको संदिग्ध संदेश समझने, चेतावनी के संकेत पहचानने और सुरक्षित अगला कदम तय करने में मदद करता है।',
      primaryCta: 'संदिग्ध संदेश जांचें',
      secondaryCta: 'RUKO कैसे काम करता है',
      reassurance:
        'दबाव रोकें। जोखिम समझें। सुरक्षित कदम उठाएं। · RUKO कभी OTP, PIN या पासवर्ड नहीं मांगता।',
      diagramBadge: 'उदाहरण प्रक्रिया',
      diagramNote: 'उदाहरण वर्कफ़्लो · लाइव स्कैन नहीं',
      step1Title: '1. संदिग्ध संदेश जमा किया गया',
      step1Quote:
        '"आपका बैंक KYC आज बंद हो रहा है। 2 घंटे में अपडेट करें वरना खाता ब्लॉक हो जाएगा। किसी को न बताएं।"',
      step2Title: '2. संदेश के पैटर्न की जांच',
      step2Tag: 'नियम + AI विश्लेषण',
      step3Title: '3. पहचाने गए दबाव के तरीके',
      step3Body:
        'झूठी जल्दबाज़ी ("2 घंटे में") · डर ("खाता ब्लॉक हो जाएगा") · गोपनीयता ("किसी को न बताएं")',
      step4Title: '4. स्पष्ट सुरक्षा सलाह',
      step4Body:
        'क्लिक करने से पहले रुकें। अपने बैंक का आधिकारिक ऐप खोलें या कार्ड के पीछे दिए नंबर पर खुद कॉल करके KYC की स्थिति जांचें।',
    },
    landing: {
      problemKicker: 'अनुभाग 02 · समस्या',
      problemHeading: 'हर धोखाधड़ी पहली नज़र में धोखाधड़ी जैसी नहीं दिखती।',
      problemBody:
        'कई ठगी के संदेश आम बैंक सूचना, कूरियर अलर्ट, नौकरी के ऑफर या सरकारी कॉल जैसे दिखते हैं। इनकी असली पहचान इस बात से होती है कि ये आपकी भावनाओं पर कितना दबाव डालते हैं।',
      complaintsLabel: '2025 साइबर धोखाधड़ी शिकायतें (MHA)',
      valueLabel: '2025 में रिपोर्ट की गई राशि (MHA)',
      howKicker: 'अनुभाग 03 · RUKO कैसे काम करता है',
      howHeading: 'घबराहट से स्पष्टता तक पांच सरल कदम',
      howBody:
        'कुछ भी क्लिक करने, जवाब देने या पैसे भेजने से पहले RUKO आपको शांत और चरणबद्ध दूसरी राय देता है।',
      featuresKicker: 'अनुभाग 04 · पांच मुख्य सुविधाएं',
      featuresHeading: 'असली दबाव में काम आने वाला सरल सुरक्षा सहयोग',
      featuresBody:
        'बुज़ुर्गों, छात्रों, परिवारों और पहली बार डिजिटल पेमेंट इस्तेमाल करने वालों के लिए आसानी से समझने योग्य बनाया गया है।',
      exampleKicker: 'अनुभाग 05 · उदाहरण विश्लेषण',
      exampleHeading: 'RUKO एक संदिग्ध KYC संदेश को कैसे समझाता है',
      exampleBody:
        'नीचे दिखाया गया उदाहरण बताता है कि RUKO केवल एक स्कोर दिखाने के बजाय मनोवैज्ञानिक दबाव के तरीकों को कैसे साफ समझाता है।',
      exampleBadge: 'केवल उदाहरण – लाइव जांच नहीं',
      whyKicker: 'अनुभाग 06 · RUKO क्यों',
      whyHeading: 'किसी भी कार्रवाई से पहले समझ और सही संदर्भ',
      whyBody1:
        'कई सुरक्षा ऐप्स सिर्फ लिंक या स्पैम जांचते हैं। RUKO यह समझाता है कि संदेश आपको किस तरह मानसिक दबाव में ला रहा है और आपकी मौजूदा स्थिति के हिसाब से सही कदम क्या होना चाहिए।',
      whyBody2:
        'जिन्होंने सिर्फ संदेश देखा है, जो अभी कॉल के दबाव में हैं, और जिन्होंने पैसे भेज दिए हैं—तीनों को एक जैसी सलाह देने के बजाय RUKO आपकी स्थिति के अनुसार मार्गदर्शन देता है।',
      methodologyBtn: 'जांच का तरीका और सीमाएं पढ़ें',
      langKicker: 'अनुभाग 07 · भाषाएं',
      langHeading: 'अंग्रेज़ी, हिन्दी और तमिल सहायता',
      langBody:
        'RUKO का इंटरफ़ेस और सुरक्षा सलाह अंग्रेज़ी, हिन्दी और तमिल में उपलब्ध है। हिंग्लिश और तंगलिश संदेश संकेतों को भी विश्लेषण में शामिल कर परखा जा रहा है।',
      resourcesKicker: 'अनुभाग 08 · आधिकारिक सहायता स्रोत',
      resourcesHeading: 'भारत के सत्यापित रिपोर्टिंग चैनल',
      resourcesBody:
        'RUKO बैंक लेन-देन रोक नहीं सकता, आपकी ओर से पुलिस रिपोर्ट दर्ज नहीं कर सकता और पैसे वापस मिलने की गारंटी नहीं दे सकता। आवश्यकता होने पर सीधे इन आधिकारिक चैनलों का उपयोग करें।',
      finalHeading: 'कार्रवाई करने से पहले एक पल रुकें।',
      finalBody:
        'जवाब देने, लिंक खोलने या कोई जानकारी साझा करने से पहले संदेश की शांत होकर जांच करें।',
      finalCta: 'संदिग्ध संदेश जांचें',
    },
    checker: {
      heading: 'कुछ संदिग्ध जांचें',
      description:
        'कोई संदेश पेस्ट करें, स्क्रीनशॉट अपलोड करें या वेबसाइट लिंक जांचें। RUKO आपको संभावित चेतावनी के संकेत समझने में मदद करेगा।',
      credBannerTitle:
        'अपना OTP, UPI PIN, बैंकिंग पासवर्ड या अन्य गोपनीय विवरण कभी भी RUKO में दर्ज न करें।',
      credBannerBody:
        'संदिग्ध संदेश जांचने के लिए RUKO को पासवर्ड, OTP, PIN, CVV या पूरे बैंक नंबर की आवश्यकता नहीं होती। पेस्ट करने से पहले निजी कोड हटा दें।',
      modeMessage: 'संदेश',
      modeScreenshot: 'स्क्रीनशॉट',
      modeUrl: 'वेबसाइट लिंक',
      messageLabel: 'संदिग्ध संदेश का टेक्स्ट',
      messagePlaceholder: 'संदिग्ध SMS, WhatsApp संदेश या ईमेल यहाँ पेस्ट करें...',
      messageHint:
        'अधिकतम 8,000 अक्षर · अंग्रेज़ी, हिन्दी, तमिल और सामान्य हिंग्लिश / तंगलिश संकेतों का समर्थन।',
      pasteBtn: 'पेस्ट करें',
      analyseBtn: 'जांच करें',
      analysingBtn: 'जांच हो रही है...',
      checkBtn: 'लिंक जांचें',
      checkingBtn: 'लिंक की जांच हो रही है...',
      clearBtn: 'साफ़ करें',
      uploadTitle: 'संदेश या नोटिस का स्क्रीनशॉट अपलोड करें',
      uploadDesc: 'इमेज यहाँ खींचकर छोड़ें या अपने फ़ोन/कंप्यूटर से चुनें।',
      uploadFormats: 'स्वीकृत फ़ॉर्मेट: PNG, JPG, JPEG, WebP · अधिकतम फ़ाइल आकार: 5 MB',
      urlLabel: 'जांच के लिए वेबसाइट लिंक',
      urlHint:
        'http:// या https:// सहित पूरा लिंक डालें। RUKO आपके डिवाइस पर जोखिम भरा पेज खोले बिना लिंक की संरचना जांचता है।',
      checkingTitle: 'आपकी सामग्री की जांच की जा रही है',
      stageReceiving: 'संदेश प्राप्त हुआ',
      stageProcessing: 'सामग्री प्रोसेस हो रही है',
      stageProcessingOcr: 'स्क्रीनशॉट से टेक्स्ट पढ़ा जा रहा है (OCR)',
      stageAnalyzing: 'विश्लेषण जारी है',
      stageReady: 'परिणाम तैयार है',
      recentHeading: 'हाल की सहेजी गई जांचें',
      recentStoredLabel: 'स्थानीय रूप से सहेजी गई',
      storeConsentLabel:
        'मास्क किया गया संदेश 24 घंटे के लिए अस्थायी रूप से सहेजें ताकि आप बाद में इसे दोबारा खोल सकें (अन्यथा केवल सारांश सहेजा जाएगा)।',
      errors: {
        emptyMessage: 'जांच शुरू करने से पहले कृपया संदेश पेस्ट या टाइप करें।',
        shortMessage: 'कृपया कम से कम 6 अक्षर दर्ज करें ताकि RUKO संदर्भ समझ सके।',
        tooLongMessage: 'संदेश 8,000 अक्षरों से अधिक है। कृपया अतिरिक्त हिस्सा कम करें।',
        emptyImage: 'कृपया जांच से पहले एक स्क्रीनशॉट इमेज अपलोड करें।',
        emptyUrl: 'कृपया जांच से पहले वेबसाइट लिंक दर्ज करें।',
        invalidUrl: 'कृपया http:// या https:// से शुरू होने वाला मान्य लिंक दर्ज करें।',
        unsupportedUrlScheme: 'केवल http:// और https:// लिंक की जांच की जा सकती है।',
        localUrlBlocked: 'स्थानीय या निजी नेटवर्क पतों की जांच नहीं की जा सकती।',
        unsupportedImage:
          'यह फ़ाइल फ़ॉर्मेट समर्थित नहीं है। कृपया PNG, JPG, JPEG या WebP इमेज चुनें।',
        largeImage: 'स्क्रीनशॉट 5 MB से बड़ा है। कृपया छोटी इमेज चुनें।',
        rateLimited: 'बहुत जल्दी-जल्दी कई अनुरोध भेजे गए हैं। कृपया एक मिनट रुककर दोबारा प्रयास करें।',
        unsupportedLanguage: 'कृपया जांच के लिए अंग्रेज़ी, हिन्दी या तमिल चुनें।',
        networkLost: 'इंटरनेट कनेक्शन टूट गया है',
        backendUnavailable: 'सर्वर उपलब्ध नहीं है',
        tryAgain: 'फिर से प्रयास करें',
      },
    },
    results: {
      section1Title: 'अनुभाग 1 · समग्र आकलन',
      section2Title: 'अनुभाग 2 · RUKO ने क्या देखा',
      section3Title: 'अनुभाग 3 · यह जोखिम भरा क्यों हो सकता है',
      section4Title: 'अनुभाग 4 · वेबसाइट लिंक आकलन',
      section5Title: 'अनुभाग 5 · अगला कदम',
      summaryHeading: 'दूसरी राय का सारांश',
      limitationsHeading: 'महत्वपूर्ण सीमाएं',
      readMethodology: 'पूरी जांच विधि पढ़ें',
      tacticsFoundSuffix: 'संकेत मिले',
      noTacticsBody:
        'इस सामग्री में कोई स्पष्ट सामाजिक-धोखाधड़ी पैटर्न नहीं मिला। संकेत न मिलने का अर्थ यह नहीं है कि संदेश पूरी तरह सुरक्षित है—अप्रत्याशित अनुरोधों को हमेशा स्वतंत्र रूप से जांचें।',
      exactEvidenceLabel: 'संदेश से सटीक प्रमाण',
      explanationLabel: 'सरल व्याख्या',
      whyThisMattersLabel: 'यह क्यों महत्वपूर्ण है',
      confidenceLabel: {
        high: 'उच्च विश्वास',
        medium: 'मध्यम विश्वास',
        low: 'कम विश्वास',
      },
      riskStatusLabels: {
        suspicious_indicators_detected: 'संदिग्ध संकेत मिले हैं',
        potentially_risky: 'संभावित रूप से जोखिम भरा',
        no_strong_indicators_detected: 'कोई मजबूत संदिग्ध संकेत नहीं मिला',
        unable_to_assess_reliably: 'विश्वसनीय आकलन संभव नहीं',
      },
      urlStatusLabels: {
        known_threat_indicator_found: 'ज्ञात खतरे के संकेत मिले',
        no_known_threat_indicator_found: 'कोई ज्ञात खतरे का संकेत नहीं मिला',
        could_not_be_checked: 'URL की जांच नहीं हो सकी',
        service_unavailable: 'थ्रेट-इंटेलिजेंस सेवा उपलब्ध नहीं है',
      },
      urlSafetyDisclaimer:
        'किसी ज्ञात खतरे का संकेत न मिलने का मतलब यह नहीं है कि वेबसाइट सुरक्षित या असली है।',
      urlNoStructuralFlags: 'डोमेन संरचना में कोई स्थानीय चेतावनी संकेत नहीं मिला।',
      whyRiskyIntroDetected:
        'जब कोई संदेश डर, तात्कालिकता या गोपनीयता का दबाव बनाता है, तो उसका उद्देश्य आपको रुककर अपने बैंक, आधिकारिक ऐप या परिवार से जांच करने से रोकना होता है।',
      whyRiskyIntroNone:
        'भले ही स्वचालित जांच में कोई बड़ा संकेत न दिखे, फिर भी अनजान नंबर या नए खातों से आने वाले अनुरोधों पर बिना स्वतंत्र पुष्टि के भरोसा न करें।',
      whyRiskyIntroUnable:
        'इस सामग्री में संदर्भ को भरोसे के साथ जांचने के लिए पर्याप्त स्पष्ट जानकारी नहीं है। यदि यह अधूरा स्क्रीनशॉट या बहुत छोटा अंश है, तो कृपया पूरा और स्पष्ट संदेश पेस्ट करें।',
      whyRiskyMixedLangNote:
        'मूल संदेश के संदिग्ध हिस्से बिना बदले ऊपर दिखाए गए हैं ताकि कोई भी महत्वपूर्ण प्रमाण अनुवाद में न खोए।',
      continueAssessmentCta: 'स्थिति आकलन पर आगे बढ़ें',
      continueAssessmentNote:
        'अपनी वास्तविक स्थिति के अनुसार सुरक्षित सलाह पाने के लिए अधिकतम 3 छोटे प्रश्नों का उत्तर दें।',
      returnCheckerCta: 'स्कैम चेकर पर लौटें',
      reviewContentToggleShow: 'जमा की गई सामग्री देखें',
      reviewContentToggleHide: 'जमा की गई सामग्री छिपाएं',
      reviewContentTitle: 'जमा की गई सामग्री (गोपनीय अंक छिपाए गए)',
      ocrSectionTitle: 'स्क्रीनशॉट से पढ़ा गया टेक्स्ट (OCR)',
      highRiskRequestsTitle: 'उच्च-जोखिम वाले अनुरोध पहचाने गए',
      combinationsTitle: 'संदिग्ध तरीकों का संयोजन',
      promptInjectionTitle: 'अविश्वसनीय निर्देश अनदेखे किए गए',
      promptInjectionBody:
        'संदेश में परिणाम बदलने वाले कमांड-जैसे शब्द मौजूद थे। RUKO ने पूरी सामग्री को केवल डेटा मानकर उन निर्देशों को अनदेखा किया।',
      credentialMaskedTitle: 'संवेदनशील नंबर अपने आप छिपाए गए',
      incompleteErrorTitle: 'जांच का डेटा अधूरा या अनुपलब्ध है',
      incompleteErrorBody:
        'सर्वर से पूरा जांच परिणाम लोड नहीं हो सका। कृपया स्कैम चेकर पर लौटकर दोबारा जांच करें।',
      loadingTitle: 'जांच परिणाम लोड हो रहा है',
      loadingStage: 'परिणाम लाया जा रहा है...',
      checkAnother: 'दूसरा संदेश जांचें',
    },
    assessment: {
      pageTitle: 'स्थिति आकलन',
      pageSubtitle:
        'अब तक वास्तव में क्या हुआ है यह समझने के लिए अधिकतम 3 आसान प्रश्नों के उत्तर दें। कभी भी OTP, PIN या पासवर्ड न लिखें।',
      questionProgress: 'प्रश्न',
      yes: 'हाँ',
      no: 'नहीं',
      notSure: 'पक्का नहीं है',
      back: 'पीछे',
      continue: 'आगे बढ़ें',
      finish: 'सुरक्षा सलाह देखें',
      submitting: 'आपकी स्थिति के अनुसार सलाह तैयार हो रही है...',
      privacyNote:
        'केवल आपके हाँ / नहीं / पक्का नहीं विकल्प ही सहेजे जाते हैं—कभी भी व्यक्तिगत पहचान नंबर, OTP या पासवर्ड नहीं।',
      selectAnswerError: 'आगे बढ़ने से पहले कृपया हाँ, नहीं या पक्का नहीं चुनें।',
      scenarioLabels: {
        digital_arrest: 'डिजिटल अरेस्ट / अधिकारी धमकी जांच',
        fake_kyc: 'नकली KYC / लिंक जांच',
        financial_fraud: 'भुगतान / गोपनीय कोड सुरक्षा जांच',
        job_or_delivery: 'नौकरी / कूरियर ऑफर जांच',
        general_suspicious: 'स्थिति सुरक्षा जांच',
      },
    },
    guidance: {
      classificationHeading: 'आपकी स्थिति का आकलन',
      categoryPrefix: 'श्रेणी',
      uncertaintyNotice:
        'चूंकि कुछ उत्तर "पक्का नहीं है" थे, इसलिए RUKO ने जांच के दौरान अतिरिक्त सावधानी वाले कदम शामिल किए हैं।',
      recommendationsHeading: 'आपकी स्थिति के लिए अनुशंसित कदम',
      contextNotesHeading: 'आपकी जांच से अतिरिक्त संदर्भ',
      safetyCommitmentsHeading: 'RUKO क्या कर सकता है और क्या नहीं',
      officialResourcesHeading: 'आधिकारिक भारतीय रिपोर्टिंग चैनल',
      officialResourcesIntro:
        'RUKO एक स्वतंत्र सुरक्षा मार्गदर्शक है—यह कोई बैंक या सरकारी सेवा नहीं है। यह खाते को ब्लॉक नहीं कर सकता, पुलिस को कॉल नहीं कर सकता और पैसे वापसी की गारंटी नहीं देता। सीधे इन आधिकारिक चैनलों का उपयोग करें:',
      retakeAssessment: 'स्थिति के उत्तर बदलें',
      checkAnotherMessage: 'दूसरा संदेश जांचें',
      backToAnalysis: 'जांच निष्कर्ष देखें',
      dial1930Now: '1930 पर कॉल करें (24x7 हेल्पलाइन)',
      visitPortal: 'पोर्टल खोलें',
      emergencyBadge: 'तत्काल वित्तीय कार्रवाई',
    },
    tactics: TACTICS_TRANSLATIONS.hi,
    footerDisclaimer:
      'RUKO कभी पासवर्ड, OTP, PIN या पूरा बैंक विवरण नहीं मांगता, कभी किसी संदेश को पूरी तरह सुरक्षित घोषित नहीं करता, पैसे वापस मिलने का वादा नहीं करता और न ही लेन-देन रोकने या पुलिस से संपर्क करने का दावा करता है।',
  },

  ta: {
    brandTagline: 'அழுத்தத்தை நிறுத்துங்கள். ஆபத்தை புரிந்துகொள்ளுங்கள். பாதுகாப்பாக செயல்படுங்கள்.',
    nav: {
      home: 'முகப்பு',
      howItWorks: 'எப்படி செயல்படுகிறது',
      features: 'அம்சங்கள்',
      safetyGuide: 'பாதுகாப்பு வழிகாட்டி',
      about: 'எங்களை பற்றி',
      checkMessage: 'செய்தியை சரிபார்க்கவும்',
      languageLabel: 'மொழி',
      backToHome: 'முகப்புக்கு திரும்பு',
      backToChecker: 'சரிபார்ப்பு பக்கத்திற்கு திரும்பு',
      backToResults: 'ஆய்வு முடிவுகளுக்கு திரும்பு',
      scamChecker: 'மோசடி சரிபார்ப்பான்',
      privacy: 'தனியுரிமைக் கொள்கை',
      terms: 'விதிமுறைகள்',
      disclaimer: 'பொறுப்புத் துறப்பு',
      close: 'மூடு',
    },
    hero: {
      kicker: 'RUKO – மோசடிகளுக்கு எதிரான உங்கள் இரண்டாவது கருத்து',
      headline: 'அந்த செய்தியை நம்பும் முன், அதைச் சரிபார்க்கவும்.',
      subheadline:
        'மோசடியாளர்கள் பயம், அவசரம் மற்றும் நம்பிக்கையைப் பயன்படுத்தி மக்களை ஏமாற்றுகிறார்கள். சந்தேகத்திற்குரிய செய்திகளைப் புரிந்துகொள்ளவும், எச்சரிக்கை அறிகுறிகளை அடையாளம் காணவும், பாதுகாப்பான அடுத்த கட்டத்தைத் தீர்மானிக்கவும் RUKO உதவுகிறது.',
      primaryCta: 'சந்தேக செய்தியை சரிபார்க்கவும்',
      secondaryCta: 'RUKO எப்படி செயல்படுகிறது',
      reassurance:
        'அழுத்தத்தை நிறுத்துங்கள். ஆபத்தை புரிந்துகொள்ளுங்கள். · OTP, PIN அல்லது கடவுச்சொற்களை ஒருபோதும் கேட்பதில்லை.',
      diagramBadge: 'மாதிரி செயல்முறை',
      diagramNote: 'மாதிரி செயல்முறை · நேரடி ஆய்வு அல்ல',
      step1Title: '1. சந்தேக செய்தி சமர்ப்பிக்கப்பட்டது',
      step1Quote:
        '"உங்கள் வங்கி KYC இன்று முடக்கப்படுகிறது. 2 மணி நேரத்தில் புதுப்பிக்கவும், இல்லையெனில் கணக்கு முடங்கும். யாரிடமும் சொல்லாதீர்கள்."',
      step2Title: '2. செய்தி முறைமைகள் ஆராயப்படுகின்றன',
      step2Tag: 'விதிகள் + AI சூழல்',
      step3Title: '3. அடையாளம் காணப்பட்ட உளவியல் தந்திரங்கள்',
      step3Body:
        'செயற்கை அவசரம் ("2 மணி நேரத்தில்") · பயம் ("கணக்கு முடங்கும்") · ரகசியம் ("யாரிடமும் சொல்லாதீர்கள்")',
      step4Title: '4. தெளிவான பாதுகாப்பு ஆலோசனை',
      step4Body:
        'இணைப்பைக் கிளிக் செய்வதற்கு முன் நிறுத்துங்கள். உங்கள் வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது கார்டின் பின்புறம் உள்ள எண்ணின் மூலம் நேரடியாகச் சரிபார்க்கவும்.',
    },
    landing: {
      problemKicker: 'பகுதி 02 · பிரச்சனை',
      problemHeading: 'எல்லா மோசடிகளும் பார்க்க மோசடியாகத் தெரிவதில்லை.',
      problemBody:
        'பல மோசடி செய்திகள் சாதாரண வங்கி அறிவிப்பு, கொரியர் தகவல், வேலை வாய்ப்பு அல்லது அரசு அழைப்பு போல இருக்கும். அவை உங்கள் உணர்வுகளுக்கு அழுத்தம் கொடுக்கும் விதமே அவற்றைக் காட்டிக் கொடுக்கும்.',
      complaintsLabel: '2025 சைபர் மோசடி புகார்கள் (MHA)',
      valueLabel: '2025-ல் பதிவான மோசடி மதிப்பு (MHA)',
      howKicker: 'பகுதி 03 · RUKO எப்படி செயல்படுகிறது',
      howHeading: 'பதட்டத்தில் இருந்து தெளிவுக்கு ஐந்து எளிய படிகள்',
      howBody:
        'பதில் அளிப்பதற்கு, இணைப்பைத் தொடுவதற்கு அல்லது பணம் அனுப்புவதற்கு முன் RUKO உங்களுக்கு அமைதியான இரண்டாவது கருத்தை வழங்குகிறது.',
      featuresKicker: 'பகுதி 04 · ஐந்து முக்கிய அம்சங்கள்',
      featuresHeading: 'உண்மையான அழுத்தத்தில் உதவும் வகையில் வடிவமைக்கப்பட்டது',
      featuresBody:
        'முதியவர்கள், மாணவர்கள், குடும்பங்கள் மற்றும் முதன்முறையாக டிஜிட்டல் பணப் பரிவர்த்தனை செய்பவர்கள் எளிதில் புரிந்துகொள்ளும் வகையில் அமைக்கப்பட்டுள்ளது.',
      exampleKicker: 'பகுதி 05 · மாதிரி ஆய்வு',
      exampleHeading: 'சந்தேகத்திற்குரிய KYC செய்தியை RUKO எப்படி விளக்குகிறது',
      exampleBody:
        'வெறும் எச்சரிக்கை மதிப்பெண்ணை மட்டும் காட்டாமல், உளவியல் தந்திரங்களை எவ்வாறு தெளிவாக பிரித்துக் காட்டுகிறது என்பதைக் கீழே பார்க்கலாம்.',
      exampleBadge: 'மாதிரி உதாரணம் – நேரடி ஆய்வு அல்ல',
      whyKicker: 'பகுதி 06 · ஏன் RUKO',
      whyHeading: 'எந்த நடவடிக்கையும் எடுப்பதற்கு முன் தெளிவான விளக்கம்',
      whyBody1:
        'பல கருவிகள் இணைப்புகள் அல்லது செய்திகளை மட்டுமே சோதிக்கின்றன. RUKO அந்தச் செய்தி உங்களை எவ்வாறு அழுத்தத்திற்கு உள்ளாக்குகிறது என்பதை விளக்கி, உங்கள் நிலைமைக்கு ஏற்ப பாதுகாப்பான வழியைக் காட்டுகிறது.',
      whyBody2:
        'செய்தியை மட்டும் பார்த்தவர், தற்போது அழைப்பில் மிரட்டப்படுபவர் மற்றும் பணத்தை இழந்தவர் ஆகியோருக்கு ஒரே அறிவுரையைத் தராமல், ஒவ்வொருவருக்கும் தனித்தனி வழிகாட்டுதலை வழங்குகிறது.',
      methodologyBtn: 'ஆய்வு முறையும் வரம்புகளும்',
      langKicker: 'பகுதி 07 · மொழிகள்',
      langHeading: 'ஆங்கிலம், இந்தி மற்றும் தமிழ் ஆதரவு',
      langBody:
        'RUKO இடைமுகமும் பாதுகாப்பு விளக்கங்களும் ஆங்கிலம், இந்தி மற்றும் தமிழில் கிடைக்கின்றன. ஹிங்லிஷ் மற்றும் தங்க்லிஷ் கலப்புச் சொற்களும் ஆய்வில் ஆதரிக்கப்பட்டு தொடர்ந்து சோதிக்கப்படுகின்றன.',
      resourcesKicker: 'பகுதி 08 · அதிகாரப்பூர்வ புகார் தளங்கள்',
      resourcesHeading: 'இந்திய அரசின் அதிகாரப்பூர்வ உதவி மையங்கள்',
      resourcesBody:
        'RUKO வங்கிப் பரிவர்த்தனைகளைத் தடுக்கவோ, உங்கள் சார்பாக காவல்துறையைத் தொடர்பு கொள்ளவோ, பணத்தைத் திரும்பப் பெற்றுத் தரவோ முடியாது. தேவைப்படும்போது இந்த அதிகாரப்பூர்வ தளங்களை நேரடியாகப் பயன்படுத்தவும்.',
      finalHeading: 'செயல்படும் முன் ஒரு கணம் நின்று சிந்தியுங்கள்.',
      finalBody:
        'பதில் அளிப்பதற்கு அல்லது எந்தத் தகவலையும் பகிர்வதற்கு முன் 30 வினாடிகள் அமைதியாகச் செய்தியைச் சரிபார்க்கவும்.',
      finalCta: 'சந்தேக செய்தியை சரிபார்க்கவும்',
    },
    checker: {
      heading: 'சந்தேகத்திற்குரியதைச் சரிபார்க்கவும்',
      description:
        'ஒரு செய்தியை ஒட்டவும், ஸ்கிரீன்ஷாட்டைப் பதிவேற்றவும் அல்லது இணையதள இணைப்பைச் சரிபார்க்கவும். சாத்தியமான எச்சரிக்கை அறிகுறிகளைப் புரிந்துகொள்ள RUKO உதவும்.',
      credBannerTitle:
        'உங்கள் OTP, UPI PIN, வங்கி கடவுச்சொல் அல்லது பிற ரகசியத் தகவல்களை ஒருபோதும் RUKO-வில் உள்ளிடாதீர்கள்.',
      credBannerBody:
        'ஒரு செய்தியை ஆய்வு செய்ய RUKO-வுக்கு கடவுச்சொற்கள், OTP, PIN, CVV அல்லது முழு வங்கி கணக்கு எண்கள் தேவையில்லை. ஒட்டுவதற்கு முன் தனிப்பட்ட குறியீடுகளை நீக்கவும்.',
      modeMessage: 'செய்தி',
      modeScreenshot: 'ஸ்கிரீன்ஷாட்',
      modeUrl: 'இணைய இணைப்பு',
      messageLabel: 'சந்தேகத்திற்குரிய செய்தி உரை',
      messagePlaceholder: 'சந்தேகத்திற்குரிய SMS, WhatsApp செய்தி அல்லது மின்னஞ்சலை இங்கே ஒட்டவும்...',
      messageHint:
        'அதிகபட்சம் 8,000 எழுத்துகள் · ஆங்கிலம், இந்தி, தமிழ் மற்றும் ஹிங்லிஷ் / தங்க்லிஷ் அறிகுறிகளை ஆதரிக்கிறது.',
      pasteBtn: 'ஒட்டு',
      analyseBtn: 'ஆய்வு செய்',
      analysingBtn: 'ஆய்வு செய்யப்படுகிறது...',
      checkBtn: 'சரிபார்',
      checkingBtn: 'இணைப்பு சரிபார்க்கப்படுகிறது...',
      clearBtn: 'அழி',
      uploadTitle: 'செய்தி அல்லது அறிவிப்பின் ஸ்கிரீன்ஷாட்டைப் பதிவேற்றவும்',
      uploadDesc: 'படத்தை இங்கே இழுத்து விடவும் அல்லது உங்கள் சாதனத்தில் இருந்து தேர்ந்தெடுக்கவும்.',
      uploadFormats: 'ஏற்கப்படும் வடிவங்கள்: PNG, JPG, JPEG, WebP · அதிகபட்ச அளவு: 5 MB',
      urlLabel: 'ஆய்வு செய்ய வேண்டிய இணைய இணைப்பு',
      urlHint:
        'http:// அல்லது https:// உடன் உள்ளிடவும். உங்கள் சாதனத்தில் ஆபத்தான பக்கத்தைத் திறக்காமலேயே RUKO இணைப்பின் அமைப்பைச் சோதிக்கும்.',
      checkingTitle: 'உங்கள் சமர்ப்பிப்பு சரிபார்க்கப்படுகிறது',
      stageReceiving: 'சமர்ப்பிப்பு பெறப்பட்டது',
      stageProcessing: 'உள்ளடக்கம் செயலாக்கப்படுகிறது',
      stageProcessingOcr: 'ஸ்கிரீன்ஷாட்டில் இருந்து உரை எடுக்கப்படுகிறது (OCR)',
      stageAnalyzing: 'ஆய்வு நடைபெறுகிறது',
      stageReady: 'முடிவு தயாராக உள்ளது',
      recentHeading: 'சமீபத்தில் சேமிக்கப்பட்ட ஆய்வுகள்',
      recentStoredLabel: 'சாதன சேமிப்பில்',
      storeConsentLabel:
        'பின்னர் மீண்டும் பார்க்க மறைக்கப்பட்ட உரையை 24 மணிநேரம் தற்காலிகமாகச் சேமிக்கவும் (தேர்வு செய்யாவிட்டால் சுருக்கம் மட்டுமே சேமிக்கப்படும்).',
      errors: {
        emptyMessage: 'ஆய்வு செய்ய முன் செய்தியை ஒட்டவும் அல்லது தட்டச்சு செய்யவும்.',
        shortMessage: 'சூழலைச் சரிபார்க்க குறைந்தது 6 எழுத்துகளாவது உள்ளிடவும்.',
        tooLongMessage: 'செய்தி 8,000 எழுத்துகளைத் தாண்டுகிறது. கூடுதல் உரையைக் குறைக்கவும்.',
        emptyImage: 'ஆய்வு செய்ய முன் ஒரு ஸ்கிரீன்ஷாட் படத்தைத் தேர்ந்தெடுக்கவும்.',
        emptyUrl: 'சரிபார்க்க முன் இணையதள இணைப்பை உள்ளிடவும்.',
        invalidUrl: 'http:// அல்லது https:// எனத் தொடங்கும் சரியான இணைப்பை உள்ளிடவும்.',
        unsupportedUrlScheme: 'http:// மற்றும் https:// இணைப்புகள் மட்டுமே சரிபார்க்கப்படும்.',
        localUrlBlocked: 'உள்ளூர் அல்லது தனிப்பட்ட நெட்வொர்க் முகவரிகளைச் சரிபார்க்க முடியாது.',
        unsupportedImage:
          'ஆதரிக்கப்படாத கோப்பு வடிவம். PNG, JPG, JPEG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.',
        largeImage: 'ஸ்கிரீன்ஷாட் 5 MB அளவைத் தாண்டுகிறது. சிறிய படத்தைத் தேர்ந்தெடுக்கவும்.',
        rateLimited: 'குறுகிய நேரத்தில் அதிக ஆய்வுகள் அனுப்பப்பட்டுள்ளன. ஒரு நிமிடம் கழித்து மீண்டும் முயற்சிக்கவும்.',
        unsupportedLanguage: 'ஆய்வுக்கு ஆங்கிலம், இந்தி அல்லது தமிழ் மொழியைத் தேர்ந்தெடுக்கவும்.',
        networkLost: 'இணைய இணைப்பு துண்டிக்கப்பட்டது',
        backendUnavailable: 'சேவையகம் தற்போது கிடைக்கவில்லை',
        tryAgain: 'மீண்டும் முயற்சிக்கவும்',
      },
    },
    results: {
      section1Title: 'பகுதி 1 · ஒட்டுமொத்த மதிப்பீடு',
      section2Title: 'பகுதி 2 · RUKO கண்டறிந்தவை',
      section3Title: 'பகுதி 3 · இது ஏன் ஆபத்தானதாக இருக்கலாம்',
      section4Title: 'பகுதி 4 · இணைய இணைப்பு மதிப்பீடு',
      section5Title: 'பகுதி 5 · அடுத்த படி',
      summaryHeading: 'இரண்டாவது கருத்து சுருக்கம்',
      limitationsHeading: 'முக்கிய வரம்புகள்',
      readMethodology: 'முழு ஆய்வு முறையைப் படிக்கவும்',
      tacticsFoundSuffix: 'கண்டறியப்பட்டன',
      noTacticsBody:
        'இந்தச் செய்தியில் குறிப்பிடத்தக்க சமூகப் பொறியியல் தந்திரங்கள் எதுவும் கண்டறியப்படவில்லை. எச்சரிக்கை அறிகுறிகள் இல்லை என்பதே செய்தி பாதுகாப்பானது என்பதற்கான ஆதாரமாகாது—எதிர்பாராத கோரிக்கைகளைத் தனியாகச் சரிபார்க்கவும்.',
      exactEvidenceLabel: 'சமர்ப்பிப்பில் உள்ள சரியான சான்று',
      explanationLabel: 'எளிய விளக்கம்',
      whyThisMattersLabel: 'இது ஏன் முக்கியம்',
      confidenceLabel: {
        high: 'அதிக நம்பகத்தன்மை',
        medium: 'நடுத்தர நம்பகத்தன்மை',
        low: 'குறைந்த நம்பகத்தன்மை',
      },
      riskStatusLabels: {
        suspicious_indicators_detected: 'சந்தேகத்திற்குரிய அறிகுறிகள் கண்டறியப்பட்டன',
        potentially_risky: 'ஆபத்தானதாக இருக்கலாம்',
        no_strong_indicators_detected: 'வலுவான எச்சரிக்கை அறிகுறிகள் இல்லை',
        unable_to_assess_reliably: 'நம்பகமாக மதிப்பிட முடியவில்லை',
      },
      urlStatusLabels: {
        known_threat_indicator_found: 'அறியப்பட்ட அச்சுறுத்தல் அறிகுறி கண்டறியப்பட்டது',
        no_known_threat_indicator_found: 'அறியப்பட்ட அச்சுறுத்தல் அறிகுறி இல்லை',
        could_not_be_checked: 'URL சரிபார்க்க முடியவில்லை',
        service_unavailable: 'அச்சுறுத்தல்-நுண்ணறிவு சேவை கிடைக்கவில்லை',
      },
      urlSafetyDisclaimer:
        'அறியப்பட்ட அச்சுறுத்தல் அறிகுறி இல்லை என்பது இந்த இணையதளம் பாதுகாப்பானது அல்லது உண்மையானது என்பதற்கான உத்தரவாதம் அல்ல.',
      urlNoStructuralFlags: 'டொமைன் அமைப்பில் உள்ளூர் எச்சரிக்கை அறிகுறிகள் எதுவும் இல்லை.',
      whyRiskyIntroDetected:
        'உணர்ச்சி அழுத்தத்தையும் அவசர உத்தரவுகளையும் சேர்த்து வரும் செய்திகள், நீங்கள் அமைதியாக யோசித்து வங்கி, அதிகாரப்பூர்வ செயலி அல்லது குடும்பத்தினரிடம் சரிபார்ப்பதைத் தடுக்கவே உருவாக்கப்படுகின்றன.',
      whyRiskyIntroNone:
        'தானியங்கி ஆய்வில் வலுவான அறிகுறிகள் தெரியாவிட்டாலும், தெரியாத எண்களிலிருந்தோ புதிய கணக்குகளிலிருந்தோ வரும் கோரிக்கைகளைத் தனியாக உறுதிப்படுத்தாமல் நம்ப வேண்டாம்.',
      whyRiskyIntroUnable:
        'தந்திரங்களை நம்பகமாக மதிப்பிடுவதற்குத் தேவையான தெளிவான சூழல் இந்தச் சமர்ப்பிப்பில் இல்லை. இது வெட்டப்பட்ட ஸ்கிரீன்ஷாட்டாக இருந்தால், முழு செய்தியையும் தெளிவாகப் பகிரவும்.',
      whyRiskyMixedLangNote:
        'மொழிபெயர்ப்பில் முக்கியமான சான்றுகள் இழக்கப்படாமல் இருக்க, அசல் செய்தியின் வரிகள் மேலே அப்படியே காட்டப்பட்டுள்ளன.',
      continueAssessmentCta: 'சூழல் மதிப்பீட்டுக்குத் தொடரவும்',
      continueAssessmentNote:
        'உங்கள் உண்மையான சூழலுக்கு ஏற்ப பாதுகாப்பு வழிகாட்டுதலைப் பெற 3 எளிய கேள்விகளுக்குப் பதிலளிக்கவும்.',
      returnCheckerCta: 'சரிபார்ப்பானுக்குத் திரும்பு',
      reviewContentToggleShow: 'சமர்ப்பித்த உள்ளடக்கத்தைப் பார்',
      reviewContentToggleHide: 'சமர்ப்பித்த உள்ளடக்கத்தை மறை',
      reviewContentTitle: 'சமர்ப்பிக்கப்பட்ட உள்ளடக்கம் (ரகசிய எண்கள் மறைக்கப்பட்டுள்ளன)',
      ocrSectionTitle: 'ஸ்கிரீன்ஷாட்டில் இருந்து எடுக்கப்பட்ட உரை (OCR)',
      highRiskRequestsTitle: 'அதிக ஆபத்துள்ள கோரிக்கைகள்',
      combinationsTitle: 'சந்தேகத்திற்குரிய தந்திரங்களின் சேர்க்கை',
      promptInjectionTitle: 'நம்பகமற்ற கட்டளைகள் புறக்கணிக்கப்பட்டன',
      promptInjectionBody:
        'மதிப்பீட்டை மாற்ற முயலும் கட்டளை போன்ற வாசகங்கள் செய்தியில் இருந்தன. RUKO அனைத்து சமர்ப்பிக்கப்பட்ட உரையையும் தரவாக மட்டுமே கருதி அவற்றைப் புறக்கணித்தது.',
      credentialMaskedTitle: 'ரகசிய எண்கள் தானாக மறைக்கப்பட்டன',
      incompleteErrorTitle: 'ஆய்வுத் தரவு முழுமையற்றது அல்லது கிடைக்கவில்லை',
      incompleteErrorBody:
        'சேவையகத்திலிருந்து முழு ஆய்வு முடிவை ஏற்ற முடியவில்லை. தயவுசெய்து சரிபார்ப்பானுக்குத் திரும்பி மீண்டும் முயற்சிக்கவும்.',
      loadingTitle: 'ஆய்வு முடிவு ஏற்றப்படுகிறது',
      loadingStage: 'ஆய்வு முடிவு பெறப்படுகிறது...',
      checkAnother: 'மற்றொரு செய்தியைச் சரிபார்',
    },
    assessment: {
      pageTitle: 'சூழல் மதிப்பீடு',
      pageSubtitle:
        'இதுவரை உண்மையில் என்ன நடந்துள்ளது என்பதைப் புரிந்துகொள்ள 3 எளிய கேள்விகளுக்குப் பதிலளிக்கவும். OTP, PIN அல்லது கடவுச்சொற்களை ஒருபோதும் உள்ளிட வேண்டாம்.',
      questionProgress: 'கேள்வி',
      yes: 'ஆம்',
      no: 'இல்லை',
      notSure: 'உறுதியாகத் தெரியவில்லை',
      back: 'பின்',
      continue: 'தொடரவும்',
      finish: 'பாதுகாப்பு வழிகாட்டுதலைக் காண்க',
      submitting: 'உங்கள் சூழலுக்கு ஏற்ப வழிகாட்டுதல் தயாராகிறது...',
      privacyNote:
        'உங்கள் ஆம் / இல்லை / உறுதியாகத் தெரியவில்லை பதில்கள் மட்டுமே சேமிக்கப்படும்—தனிப்பட்ட அடையாள எண்கள், OTP அல்லது கடவுச்சொற்கள் ஒருபோதும் சேமிக்கப்படாது.',
      selectAnswerError: 'தொடர்வதற்கு முன் ஆம், இல்லை அல்லது உறுதியாகத் தெரியவில்லை என்பதைத் தேர்ந்தெடுக்கவும்.',
      scenarioLabels: {
        digital_arrest: 'டிஜிட்டல் கைது / அதிகாரி மிரட்டல் ஆய்வு',
        fake_kyc: 'போலி KYC / இணைப்பு சரிபார்ப்பு',
        financial_fraud: 'பணம் / ரகசியக் குறியீடு பாதுகாப்பு ஆய்வு',
        job_or_delivery: 'வேலை / பார்சல் சலுகை ஆய்வு',
        general_suspicious: 'சூழல் பாதுகாப்பு ஆய்வு',
      },
    },
    guidance: {
      classificationHeading: 'உங்கள் சூழல் மதிப்பீடு',
      categoryPrefix: 'வகை',
      uncertaintyNotice:
        'ஒன்று அல்லது அதற்கு மேற்பட்ட பதில்கள் "உறுதியாகத் தெரியவில்லை" என்பதால், சரிபார்க்கும் போது கூடுதல் பாதுகாப்புப் படிகள் சேர்க்கப்பட்டுள்ளன.',
      recommendationsHeading: 'உங்கள் சூழலுக்கான பரிந்துரைக்கப்பட்ட படிகள்',
      contextNotesHeading: 'உங்கள் ஆய்வின் கூடுதல் தகவல்கள்',
      safetyCommitmentsHeading: 'RUKO என்ன செய்ய முடியும், என்ன செய்ய முடியாது',
      officialResourcesHeading: 'இந்திய அரசின் அதிகாரப்பூர்வ புகார் தளங்கள்',
      officialResourcesIntro:
        'RUKO ஒரு சுயாதீன பாதுகாப்பு வழிகாட்டி—இது வங்கி அல்லது அரசு சேவை அல்ல. கணக்குகளை முடக்கவோ, காவல்துறையைத் தொடர்பு கொள்ளவோ, பணத்தைத் திரும்பப் பெற்றுத் தரவோ முடியாது. இந்த அதிகாரப்பூர்வ சேவைகளை நேரடியாகப் பயன்படுத்தவும்:',
      retakeAssessment: 'சூழல் பதில்களை மாற்று',
      checkAnotherMessage: 'மற்றொரு செய்தியைச் சரிபார்',
      backToAnalysis: 'ஆய்வு முடிவுகளைப் பார்',
      dial1930Now: '1930-ஐ அழைக்கவும் (24x7 உதவி எண்)',
      visitPortal: 'இணையதளத்தைத் திற',
      emergencyBadge: 'உடனடி நிதி நடவடிக்கை',
    },
    tactics: TACTICS_TRANSLATIONS.ta,
    footerDisclaimer:
      'RUKO ஒருபோதும் கடவுச்சொற்கள், OTP, PIN அல்லது முழு வங்கி விவரங்களைக் கேட்பதில்லை; எந்தச் செய்தியையும் உறுதியாகப் பாதுகாப்பானது எனக் கூறுவதில்லை; இழந்த பணம் திரும்பக் கிடைக்கும் என உறுதியளிப்பதில்லை; பரிவர்த்தனைகளைத் தடுக்கவோ காவல்துறையைத் தொடர்பு கொள்ளவோ முடியாது.',
  },
};

export function getTranslations(language: SupportedLanguage): RukoTranslations {
  return TRANSLATIONS[language] ?? TRANSLATIONS.en;
}
