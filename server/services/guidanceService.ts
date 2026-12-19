import crypto from 'node:crypto';
import type {
  AnalysisResult,
  AssessmentAnswerRecord,
  GuidancePathId,
  SafetyGuidanceResult,
  SituationCategoryCode,
  SupportedLanguage,
} from '../../src/shared/rukoTypes.ts';
import {
  classifySituation,
  getOfficialIndiaResources,
} from './assessmentService.ts';

interface GuidanceTemplate {
  heading: string;
  subheading: string;
  recommendations: string[];
}

const GUIDANCE_TEMPLATES: Record<
  SupportedLanguage,
  Record<GuidancePathId, GuidanceTemplate>
> = {
  en: {
    path_1_received: {
      heading: 'Suspicious Message Received — Pause and Verify Safely',
      subheading:
        'Since you have not clicked links, shared details, or sent money, keep it that way and verify through independent channels.',
      recommendations: [
        'Do not click suspicious links.',
        'Do not share OTPs, passwords or PINs.',
        'Do not transfer money based on an unverified message.',
        'Verify the claim through independently obtained official contact details.',
        'Do not trust contact information supplied in the suspicious communication.',
      ],
    },
    path_2_pressure: {
      heading: 'Currently Under Pressure — Step Back From the Call or Chat',
      subheading:
        'Urgent threats of arrest, legal action, or immediate account freeze are used to keep you from checking with people you trust.',
      recommendations: [
        'Stop following the caller’s instructions.',
        'Do not transfer money.',
        'Do not share sensitive information.',
        'End suspicious communication if you feel unsafe.',
        'Contact a trusted person.',
        'Indently—independently contact the relevant institution using its official app or website.',
      ],
    },
    path_3_compromised: {
      heading: 'Clicked Link or Shared Information — Secure Your Accounts Now',
      subheading:
        'Take calm, practical steps through official bank or service channels to limit further exposure.',
      recommendations: [
        'Do not submit any additional information.',
        'Contact the relevant bank or service provider through official channels.',
        'Follow official account-security instructions.',
        'Change compromised passwords through the official service.',
        'Preserve evidence such as screenshots, URLs, and caller numbers.',
      ],
    },
    path_4_transferred: {
      heading: 'Act Immediately',
      subheading:
        'When money has already been transferred, quick reporting through official Indian channels gives authorities the earliest chance to review the transaction.',
      recommendations: [
        "1. Call India's cybercrime helpline 1930 immediately.",
        '2. Contact your bank or payment provider through its official contact channel.',
        '3. Preserve transaction IDs, screenshots and relevant messages.',
        '4. Report through the National Cyber Crime Reporting Portal (https://cybercrime.gov.in/).',
      ],
    },
  },

  hi: {
    path_1_received: {
      heading: 'संदिग्ध संदेश मिला है — रुकें और सुरक्षित जांच करें',
      subheading:
        'चूंकि आपने लिंक नहीं खोला है, जानकारी नहीं दी है और पैसे नहीं भेजे हैं, इसलिए शांति से स्वतंत्र पुष्टि करें।',
      recommendations: [
        'संदिग्ध लिंक पर क्लिक न करें।',
        'OTP, पासवर्ड या PIN साझा न करें।',
        'असत्यापित संदेश के आधार पर पैसे ट्रांसफर न करें।',
        'स्वतंत्र रूप से प्राप्त आधिकारिक संपर्क विवरण के माध्यम से दावे की जांच करें।',
        'संदिग्ध संदेश या कॉल में दिए गए फोन नंबर या लिंक पर भरोसा न करें।',
      ],
    },
    path_2_pressure: {
      heading: 'आप दबाव में हैं — कॉल या चैट के निर्देश मानना बंद करें',
      subheading:
        'गिरफ्तारी, कानूनी कार्रवाई या खाता तुरंत बंद होने की धमकियां आपको परिवार या बैंक से बात करने से रोकने के लिए दी जाती हैं।',
      recommendations: [
        'कॉल करने वाले के निर्देशों का पालन तुरंत बंद करें।',
        'कोई पैसा ट्रांसफर न करें।',
        'कोई भी संवेदनशील या बैंकिंग जानकारी साझा न करें।',
        'यदि आप असुरक्षित महसूस करें तो संदिग्ध कॉल या चैट तुरंत काट दें।',
        'किसी भरोसेमंद परिवारजन या मित्र से बात करें।',
        'संबंधित बैंक या संस्था से उसके आधिकारिक ऐप या नंबर पर खुद संपर्क करें।',
      ],
    },
    path_3_compromised: {
      heading: 'लिंक खोला या जानकारी साझा की — तुरंत खाता सुरक्षित करें',
      subheading:
        'आगे के नुकसान को रोकने के लिए सीधे अपने बैंक या सेवा प्रदाता के आधिकारिक माध्यम का उपयोग करें।',
      recommendations: [
        'कोई भी अतिरिक्त जानकारी आगे दर्ज या साझा न करें।',
        'संबंधित बैंक या सेवा प्रदाता से उनके आधिकारिक चैनल के माध्यम से संपर्क करें।',
        'बैंक या सेवा द्वारा बताए गए आधिकारिक खाता-सुरक्षा निर्देशों का पालन करें।',
        'यदि कोई पासवर्ड साझा हुआ हो तो आधिकारिक वेबसाइट या ऐप से उसे तुरंत बदलें।',
        'स्क्रीनशॉट, संदिग्ध लिंक और कॉल विवरण जैसे प्रमाण सुरक्षित रखें।',
      ],
    },
    path_4_transferred: {
      heading: 'तुरंत कार्रवाई करें',
      subheading:
        'यदि पैसे पहले ही ट्रांसफर हो चुके हैं, तो तुरंत आधिकारिक भारतीय चैनलों पर रिपोर्ट करना सबसे जरूरी कदम है।',
      recommendations: [
        '1. तुरंत भारत की साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।',
        '2. अपने बैंक या पेमेंट ऐप से उनके आधिकारिक संपर्क नंबर/चैनल पर संपर्क करें।',
        '3. लेन-देन आईडी (UTR/Transaction ID), स्क्रीनशॉट और संबंधित संदेश सुरक्षित रखें।',
        '4. राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (https://cybercrime.gov.in/) पर शिकायत दर्ज करें।',
      ],
    },
  },

  ta: {
    path_1_received: {
      heading: 'சந்தேகத்திற்குரிய செய்தி — நின்று பாதுகாப்பாகச் சரிபார்க்கவும்',
      subheading:
        'நீங்கள் இணைப்பைத் திறக்கவோ விவரங்களைப் பகிரவோ பணம் அனுப்பவோ இல்லாததால், அதிகாரப்பூர்வ வழியில் மட்டும் உறுதிப்படுத்தவும்.',
      recommendations: [
        'சந்தேகத்திற்குரிய இணைப்புகளைக் கிளிக் செய்யாதீர்கள்.',
        'OTP, கடவுச்சொல் அல்லது PIN எண்களைப் பகிராதீர்கள்.',
        'உறுதிப்படுத்தப்படாத செய்தியின் அடிப்படையில் பணம் அனுப்பாதீர்கள்.',
        'நீங்களே தனியாகப் பெற்ற அதிகாரப்பூர்வ தொடர்பு விவரங்கள் மூலம் தகவலைச் சரிபார்க்கவும்.',
        'சந்தேகத்திற்குரிய செய்தியில் கொடுக்கப்பட்டுள்ள தொலைபேசி எண் அல்லது இணைப்பை நம்பாதீர்கள்.',
      ],
    },
    path_2_pressure: {
      heading: 'அழுத்தத்தில் உள்ளீர்கள் — அழைப்பவரின் உத்தரவுகளை நிறுத்துங்கள்',
      subheading:
        'கைது, வழக்கு அல்லது கணக்கு முடக்க மிரட்டல்கள் நீங்கள் நம்பகமானவர்களிடம் ஆலோசனை கேட்பதைத் தடுக்கவே பயன்படுத்தப்படுகின்றன.',
      recommendations: [
        'அழைப்பவரின் அறிவுறுத்தல்களைப் பின்பற்றுவதை உடனடியாக நிறுத்துங்கள்.',
        'பணம் எதுவும் அனுப்பாதீர்கள்.',
        'ரகசியமான அல்லது வங்கித் தகவல்களைப் பகிராதீர்கள்.',
        'பாதுகாப்பற்றதாக உணர்ந்தால் சந்தேகத்திற்குரிய அழைப்பை அல்லது உரையாடலைத் துண்டிக்கவும்.',
        'நம்பகமான குடும்பத்தினர் அல்லது நண்பரிடம் பேசுங்கள்.',
        'சம்பந்தப்பட்ட வங்கி அல்லது நிறுவனத்தை அதன் அதிகாரப்பூர்வ செயலி அல்லது எண் மூலம் நேரடியாகத் தொடர்பு கொள்ளவும்.',
      ],
    },
    path_3_compromised: {
      heading: 'இணைப்பைக் கிளிக் செய்தீர்கள் அல்லது தகவல் பகிர்ந்தீர்கள் — கணக்கைப் பாதுகாக்கவும்',
      subheading:
        'மேலும் பாதிப்பு ஏற்படாமல் தடுக்க அதிகாரப்பூர்வ வங்கி அல்லது சேவை வழிகளைப் பயன்படுத்தவும்.',
      recommendations: [
        'மேலும் எந்தக் கூடுதல் தகவலையும் உள்ளிடவோ பகிரவோ வேண்டாம்.',
        'சம்பந்தப்பட்ட வங்கி அல்லது சேவை நிறுவனத்தை அதிகாரப்பூர்வ வழியில் தொடர்பு கொள்ளவும்.',
        'அவர்கள் வழங்கும் அதிகாரப்பூர்வ கணக்குப் பாதுகாப்பு அறிவுறுத்தல்களைப் பின்பற்றவும்.',
        'பாதிக்கப்பட்டிருக்கக்கூடிய கடவுச்சொற்களை அதிகாரப்பூர்வ சேவை மூலம் மாற்றவும்.',
        'ஸ்கிரீன்ஷாட்கள், இணைப்புகள் மற்றும் அழைப்பு எண்கள் போன்ற ஆதாரங்களைப் பாதுகாப்பாக வைக்கவும்.',
      ],
    },
    path_4_transferred: {
      heading: 'உடனடியாகச் செயல்படுங்கள்',
      subheading:
        'பணம் ஏற்கனவே அனுப்பப்பட்டிருந்தால், அதிகாரப்பூர்வ இந்திய புகார் மையங்களில் விரைவாகப் புகாரளிப்பதே மிக முக்கியமான படியாகும்.',
      recommendations: [
        '1. உடனடியாக இந்தியாவின் சைபர் குற்ற உதவி எண் 1930-க்கு அழைக்கவும்.',
        '2. உங்கள் வங்கி அல்லது கட்டண சேவை நிறுவனத்தை அதன் அதிகாரப்பூர்வ தொடர்பு வழியில் அணுகவும்.',
        '3. பரிவர்த்தனை எண்கள் (Transaction ID), ஸ்கிரீன்ஷாட்கள் மற்றும் செய்திகளைப் பாதுகாக்கவும்.',
        '4. தேசிய சைபர் குற்றப் புகார் தளத்தில் (https://cybercrime.gov.in/) புகார் பதிவு செய்யவும்.',
      ],
    },
  },
};

const SAFETY_REMINDERS: Record<SupportedLanguage, string[]> = {
  en: [
    'RUKO cannot guarantee that transferred money can be recovered or reversed.',
    'RUKO is an independent guidance tool—not a government service—and has not contacted police or blocked any bank account on your behalf.',
    'Never share OTPs, UPI PINs, passwords, or full bank account numbers with any caller or tool.',
  ],
  hi: [
    'RUKO यह वादा या गारंटी नहीं दे सकता कि भेजा गया पैसा वापस मिलेगा या लेन-देन रद्द हो जाएगा।',
    'RUKO एक स्वतंत्र सुरक्षा मार्गदर्शक है—सरकारी सेवा नहीं—और इसने आपकी ओर से पुलिस से संपर्क नहीं किया है और न ही कोई खाता ब्लॉक किया है।',
    'किसी भी कॉल करने वाले या टूल को कभी अपना OTP, UPI PIN, पासवर्ड या पूरा बैंक खाता नंबर न बताएं।',
  ],
  ta: [
    'அனுப்பப்பட்ட பணம் திரும்பக் கிடைக்கும் என்றோ பரிவர்த்தனை ரத்து செய்யப்படும் என்றோ RUKO உறுதியளிக்க முடியாது.',
    'RUKO ஒரு சுயாதீன வழிகாட்டி—அரசு சேவை அல்ல—இது உங்கள் சார்பாக காவல்துறையைத் தொடர்பு கொள்ளவில்லை அல்லது வங்கிக் கணக்கை முடக்கவில்லை.',
    'OTP, UPI PIN, கடவுச்சொல் அல்லது முழு வங்கி கணக்கு எண்களை யாரிடமும் பகிர வேண்டாம்.',
  ],
};

function mapCategoryToGuidancePath(categoryCode: SituationCategoryCode): GuidancePathId {
  switch (categoryCode) {
    case 'A':
      return 'path_1_received';
    case 'B':
      return 'path_2_pressure';
    case 'C':
    case 'D':
      return 'path_3_compromised';
    case 'E':
      return 'path_4_transferred';
  }
}

function buildContextNotes(params: {
  analysis: AnalysisResult;
  answers: AssessmentAnswerRecord[];
  hasUncertainty: boolean;
  scenario: string;
  language: SupportedLanguage;
}): string[] {
  const { analysis, answers, hasUncertainty, scenario, language } = params;
  const notes: string[] = [];

  if (scenario === 'digital_arrest') {
    if (language === 'hi') {
      notes.push(
        'भारतीय पुलिस, सीबीआई, कस्टम्स या अदालतें वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करतीं और न ही जांच के नाम पर पैसे जमा करने को कहती हैं।',
      );
    } else if (language === 'ta') {
      notes.push(
        'இந்திய காவல்துறை, சிபிஐ அல்லது நீதிமன்றங்கள் வீடியோ அழைப்பில் "டிஜிட்டல் கைது" செய்வதில்லை; விசாரணையை முடிக்க பணம் கேட்பதில்லை.',
      );
    } else {
      notes.push(
        'Indian police, CBI, Customs, and courts do not place citizens under "digital arrest" on video calls or ask for money transfers to clear cases.',
      );
    }
  }

  if (hasUncertainty) {
    if (language === 'hi') {
      notes.push(
        'चूंकि आपने कुछ प्रश्नों में "पक्का नहीं है" चुना है, इसलिए अपने बैंक के आधिकारिक ऐप से हाल के लेन-देन जांचना सुरक्षित रहेगा।',
      );
    } else if (language === 'ta') {
      notes.push(
        'சில கேள்விகளுக்கு "உறுதியாகத் தெரியவில்லை" எனப் பதிலளித்ததால், உங்கள் வங்கியின் அதிகாரப்பூர்வ செயலியில் சமீபத்திய பரிவர்த்தனைகளைச் சரிபார்ப்பது நல்லது.',
      );
    } else {
      notes.push(
        'Because you answered "Not sure" to at least one question, check your official bank or UPI transaction history directly to confirm nothing changed.',
      );
    }
  }

  if (
    analysis.highRiskRequests.some((r) => /screen-sharing|anydesk|teamviewer/i.test(r)) ||
    answers.some((a) => a.signalRole === 'link_clicked' && a.answer === 'yes')
  ) {
    if (language === 'hi') {
      notes.push(
        'यदि कोई अनजान रिमोट-एक्सेस ऐप (जैसे AnyDesk या TeamViewer) इंस्टॉल किया गया है, तो तुरंत इंटरनेट बंद करके उसे अनइंस्टॉल करें और बैंक को सूचित करें।',
      );
    } else if (language === 'ta') {
      notes.push(
        'தெரியாத திரை-பகிர்வு செயலி (AnyDesk / TeamViewer போன்றவை) நிறுவப்பட்டிருந்தால், உடனடியாக அதை நீக்கிவிட்டு வங்கிக்குத் தெரிவிக்கவும்.',
      );
    } else {
      notes.push(
        'If an unfamiliar screen-sharing app was installed or a link opened a download, uninstall the app, disconnect untrusted remote sessions, and inform your bank.',
      );
    }
  }

  return notes;
}

export function buildSafetyGuidance(params: {
  assessmentId?: string;
  analysis: AnalysisResult;
  answers: AssessmentAnswerRecord[];
  language: SupportedLanguage;
  createdAt?: string;
}): SafetyGuidanceResult {
  const { analysis, answers, language } = params;
  const classification = classifySituation({ analysis, answers, language });
  const guidancePath = mapCategoryToGuidancePath(classification.categoryCode);
  const langTemplates = GUIDANCE_TEMPLATES[language] || GUIDANCE_TEMPLATES.en;
  const template = langTemplates[guidancePath];

  // Clean small typo safeguard in English Path 2 last item
  const cleanedRecommendations = template.recommendations.map((item) =>
    item.replace('Indently—independently contact', 'Independently contact'),
  );

  return {
    assessmentId: params.assessmentId || crypto.randomUUID(),
    analysisId: analysis.analysisId,
    language,
    classification,
    guidancePath,
    isEmergency: guidancePath === 'path_4_transferred',
    heading: template.heading,
    subheading: template.subheading,
    recommendations: cleanedRecommendations,
    contextNotes: buildContextNotes({
      analysis,
      answers,
      hasUncertainty: classification.hasUncertainty,
      scenario: classification.scenario,
      language,
    }),
    safetyReminders: SAFETY_REMINDERS[language] || SAFETY_REMINDERS.en,
    officialResources: getOfficialIndiaResources(language),
    createdAt: params.createdAt || new Date().toISOString(),
  };
}
