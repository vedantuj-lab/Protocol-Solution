import React from 'react';
import { BookOpen, ExternalLink, Info, ShieldAlert } from 'lucide-react';

interface SolutionRow {
  name: string;
  focus: string;
  documentedCapabilities: string;
  structuralGapAddressedByRuko: string;
}

const EXISTING_SOLUTIONS: SolutionRow[] = [
  {
    name: 'RakshaLink',
    focus: 'India-focused Android app',
    documentedCapabilities:
      'On-device Conv1D/TinyBERT notification-preview detection, QR/APK safety checks, active-call SOS, and family risk alerts.',
    structuralGapAddressedByRuko:
      'Requires installing an Android application with notification access; browser users and cross-platform households still lack a zero-install explanation tool.',
  },
  {
    name: 'AskFirst Family',
    focus: 'Global family scam assistant',
    documentedCapabilities:
      'Interactive scam-check wizard, "I\'m on a call right now" SOS mode, voice-cloning family code word, and family-helper dashboard alerts.',
    structuralGapAddressedByRuko:
      'Primarily built for Western elder-care contexts rather than India-specific digital arrest workflows, 1930/NCRP helplines, and Hinglish/Tanglish SMS patterns.',
  },
  {
    name: 'Malwarebytes Scam Guard',
    focus: 'Global consumer security companion',
    documentedCapabilities:
      'Conversational AI assistant inside Malwarebytes Security checking texts, emails, screenshots, and shortened links against threat databases.',
    structuralGapAddressedByRuko:
      'Bundled as a companion feature inside a commercial antivirus suite; provides chat-style verdicts rather than structured Indian post-incident guidance.',
  },
  {
    name: 'AI Guardian',
    focus: 'India mobile threat utility',
    documentedCapabilities:
      'On-device screening of suspicious links, OTP SMS alerts, UPI QR codes, malicious APKs, and digital arrest patterns across mobile apps.',
    structuralGapAddressedByRuko:
      'Focuses on mobile app-level blocking and alerts rather than calm, plain-language tactic evidence and browser-first family review.',
  },
  {
    name: 'EnfoldAI',
    focus: 'India mobile fraud defence',
    documentedCapabilities:
      'Malicious .apk interception, SMS/DLT sender checks, fraud-pattern screening, and links to post-fraud reporting steps.',
    structuralGapAddressedByRuko:
      'Oriented toward Android interception rather than transparent, browser-accessible second-opinion explanations in English, Hindi, and Tamil.',
  },
];

interface ReferenceItem {
  id: string;
  citation: string;
  url: string;
  label: string;
}

const REFERENCES: ReferenceItem[] = [
  {
    id: 'mha-pib-2026',
    citation:
      'Ministry of Home Affairs (MHA) / Press Information Bureau (PIB) & Indian Cyber Crime Coordination Centre (I4C). Parliamentary replies & official cybercrime updates on NCRP complaints, financial losses (2021–2025), and 1930 / CFCFRMS lien savings (Dec 2025).',
    url: 'https://www.pib.gov.in/',
    label: 'pib.gov.in',
  },
  {
    id: 'ncrp-1930',
    citation:
      'National Cyber Crime Reporting Portal (NCRP) & 1930 Financial Cyber Fraud Helpline, Ministry of Home Affairs, Government of India.',
    url: 'https://cybercrime.gov.in/',
    label: 'cybercrime.gov.in',
  },
  {
    id: 'sanchar-saathi',
    citation:
      'Department of Telecommunications (DoT), Government of India — Sanchar Saathi / Chakshu Suspected Fraud Communication Reporting.',
    url: 'https://www.sancharsaathi.gov.in/',
    label: 'sancharsaathi.gov.in',
  },
  {
    id: 'ieee-sanjay',
    citation:
      'S. Sanjay, N. Krishna, G. Paramesh, and K. K. Kiran Kumar, "An LLM-Based Multilingual Phishing Detection Framework for Regional Languages," IEEE Xplore (evaluating XLM-RoBERTa across English, Hindi, Kannada, Tamil, Telugu, and Bengali).',
    url: 'https://ieeexplore.ieee.org/',
    label: 'ieeexplore.ieee.org',
  },
  {
    id: 'jhcdm-suryadarshan',
    citation:
      'Suryadarshan, Ashwin, D. Narmadha, and J. S. Merlin (Oct 2026), "Multilingual Scam Detection for English, Tamil, and Tanglish Using Traditional Machine Learning and XLM-R," Journal of Human-Centered Design for Manufacturing (JHCDM), Vol. 2, No. 3, pp. 1–11.',
    url: 'https://doi.org/10.65927/22fxrj36',
    label: 'doi.org/10.65927/22fxrj36',
  },
  {
    id: 'aging-jag',
    citation:
      'Peer-reviewed gerontology and financial-fraud vulnerability literature indexed in Journal of Applied Gerontology (SAGE), The Gerontologist, and PubMed/NIH examining cognitive/executive load, financial numeracy, social isolation, and scam susceptibility among older adults.',
    url: 'https://journals.sagepub.com/home/jag',
    label: 'Journal of Applied Gerontology',
  },
];

export const ProductRationaleSection: React.FC = () => {
  return (
    <section
      id="research-rationale"
      data-page-theme="research"
      aria-labelledby="research-rationale-heading"
      className="border-t border-[#D2CEE5] bg-[#F5F3FA] ruko-page-wash py-14 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        {/* Intro Header */}
        <div className="max-w-3xl">
          <p className="font-mono-tabular text-xs font-semibold text-[#4E347A]">
            Research &amp; Product Rationale · Midnight Indigo, Dusty Lavender &amp; Rose
          </p>
          <h2
            id="research-rationale-heading"
            className="mt-2 font-editorial text-3xl tracking-tight ruko-text-grad-indigo sm:text-4xl"
          >
            Why RUKO Is Built Around Calm Second Opinions, Not Binary Spam Alerts
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#56635E]">
            This section documents the verified Indian cybercrime context, published academic
            findings, and public ecosystem landscape behind RUKO&apos;s architecture. External
            statistics and academic literature are kept distinct from RUKO&apos;s own product
            design choices, and no primary user interviews or hands-on competitor product testing
            were conducted to produce these notes.
          </p>
        </div>

        {/* 1. Problem Background & 2. Indian Cyber-Fraud Context */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article className="lg:col-span-6 rounded-2xl border border-[#D4CFE6] bg-[#FDFCF8] ruko-shadow-indigo p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#1D2448]">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#1D2448]">1. Problem Background</h3>
            </div>
            <p className="text-sm leading-relaxed text-[#535E63]">
              Modern digital fraud succeeds less through technical software exploits than through
              deliberate social engineering—combining authority impersonation, legal or arrest
              intimidation, short countdown deadlines, secrecy demands, and financial urgency. When a
              recipient is frightened or rushed, a one-word &ldquo;spam&rdquo; banner or generic
              chatbot reply rarely explains <em>which</em> phrase is manipulative or what safe steps
              apply if they have already shared a code or sent money.
            </p>
          </article>

          <article className="lg:col-span-6 ruko-border-grad-indigo ruko-shadow-indigo rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#1D2448]">
              2. Indian Cyber-Fraud Context
            </h3>
            <p className="text-sm leading-relaxed text-[#535E63]">
              Official disclosures from India&apos;s Ministry of Home Affairs (MHA) and Indian Cyber
              Crime Coordination Centre (I4C) via the Press Information Bureau (PIB) highlight the
              scale of both reported complaints and distinct financial losses across the National
              Cyber Crime Reporting Portal (NCRP):
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-1">
              <div className="rounded-xl border border-[#D7CBEA] bg-[#F5F1FA] p-3.5">
                <p className="font-mono-tabular text-[11px] font-medium text-[#4E347A]">
                  CALENDAR YEAR 2024
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1D2448]">
                  19,18,835 reported complaints
                </p>
                <p className="mt-0.5 text-xs text-[#535E63]">
                  ₹22,848 crore reported financial loss (separate loss metric)
                </p>
              </div>
              <div className="rounded-xl border border-[#E7CBD3] bg-[#FCF2F5] p-3.5">
                <p className="font-mono-tabular text-[11px] font-medium text-[#9E2E6B]">
                  CALENDAR YEAR 2025
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1D2448]">
                  24,02,579 reported complaints
                </p>
                <p className="mt-0.5 text-xs text-[#535E63]">
                  ₹22,495 crore reported financial loss (separate loss metric)
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#56635E]">
              Cumulatively across 2021–2025, NCRP recorded over <strong>65.8 lakh complaints</strong>{' '}
              representing over <strong>₹55,050 crore</strong> in reported financial losses (with over
              1.95 lakh FIRs). Through the <strong>1930 helpline</strong> and Citizen Financial Cyber
              Fraud Reporting and Management System (CFCFRMS), cumulative funds saved or marked as
              lien crossed <strong>₹8,189 crore</strong> across more than{' '}
              <strong>23.61 lakh complaints</strong> by December 2025.
            </p>
          </article>
        </div>

        {/* 3. Existing Solutions */}
        <article className="rounded-2xl border border-[#DCE2DC] bg-white p-6 space-y-4">
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#202A29]">
              3. Existing Solutions (Publicly Documented Capabilities)
            </h3>
            <p className="text-xs leading-relaxed text-[#56635E]">
              Summary based strictly on publicly available product documentation and published
              descriptions. No hands-on comparative testing or benchmarking of external tools was
              performed.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE2DC] text-[#2F5D4E] font-mono-tabular">
                  <th className="py-2.5 pr-4 font-medium">Tool</th>
                  <th className="py-2.5 pr-4 font-medium">Primary Focus</th>
                  <th className="py-2.5 pr-4 font-medium">Documented Capabilities</th>
                  <th className="py-2.5 font-medium">Complementing Gap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2DC]">
                {EXISTING_SOLUTIONS.map((item) => (
                  <tr key={item.name} className="align-top">
                    <td className="py-3 pr-4 font-semibold text-[#202A29] whitespace-nowrap">
                      {item.name}
                    </td>
                    <td className="py-3 pr-4 text-[#56635E]">{item.focus}</td>
                    <td className="py-3 pr-4 leading-relaxed text-[#56635E]">
                      {item.documentedCapabilities}
                    </td>
                    <td className="py-3 leading-relaxed text-[#202A29]">
                      {item.structuralGapAddressedByRuko}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* 4. Research Observations & 5. Identified Product Opportunity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article className="lg:col-span-7 rounded-2xl border border-[#DCE2DC] bg-white p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#202A29]">
              4. Research Observations from Published Literature
            </h3>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[#56635E]">
              <li>
                <strong className="text-[#202A29]">
                  Regional &amp; Code-Mixed Indian Language Gaps:
                </strong>{' '}
                Published NLP research—including <em>Sanjay et al.</em> (IEEE Xplore, evaluating
                XLM-RoBERTa across English, Hindi, Kannada, Tamil, Telugu, and Bengali) and{' '}
                <em>Suryadarshan et al.</em> (Oct 2026, JHCDM, 2,120-message dataset across
                English, Tamil, and Tanglish)—demonstrates that Indian scam communications routinely
                mix English banking/legal vocabulary with Hindi, Tamil, Hinglish, and Tanglish
                romanised phrasing, causing English-only filters to miss contextual cues.
              </li>
              <li>
                <strong className="text-[#202A29]">
                  Older-Adult &amp; High-Pressure Vulnerability:
                </strong>{' '}
                Peer-reviewed gerontology studies indexed in the{' '}
                <em>Journal of Applied Gerontology</em>, <em>The Gerontologist</em>, and NIH
                archives associate higher fraud susceptibility among older adults with executive
                load under sudden pressure, lower domain financial literacy/numeracy, social
                isolation, and the absence of a calm, trusted second opinion before acting.
              </li>
              <li>
                <strong className="text-[#202A29]">
                  No Unverified Primary Claims:
                </strong>{' '}
                RUKO&apos;s current design draws strictly from these published studies and official
                Indian advisories rather than internal user interviews.
              </li>
            </ul>
          </article>

          <article className="lg:col-span-5 rounded-2xl border border-[#DCE2DC] bg-white p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#202A29]">
              5. Identified Product Opportunity
            </h3>
            <p className="text-sm leading-relaxed text-[#56635E]">
              There is a practical gap between silent OS-level spam filters and emergency 1930/NCRP
              reporting portals: an everyday, browser-accessible workspace where a cautious user—or
              a younger family member assisting an older relative—can pause, inspect exact quoted
              manipulation phrases in English, Hindi, or Tamil, clarify whether money or an OTP has
              already been shared, and immediately see the right Indian reporting pathway without
              fearful jargon.
            </p>
          </article>
        </div>

        {/* 6. RUKO's Proposed Approach & 7. Product Limitations */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <article className="lg:col-span-6 rounded-2xl border border-[#DCE2DC] bg-white p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#202A29]">
              6. RUKO&apos;s Proposed Approach (Product Design)
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-[#56635E]">
              <li>
                <strong className="text-[#202A29]">Hybrid Evidence Engine:</strong> Combines a
                deterministic social-engineering rules engine covering 7 tactic families (with
                English, Hindi, Tamil, Hinglish, and Tanglish patterns) with optional schema-validated
                AI contextualization—always quoting the exact phrase matched.
              </li>
              <li>
                <strong className="text-[#202A29]">Multi-Input Safety Workflow:</strong> Supports
                text messages, uploaded screenshots (Tesseract.js OCR + verification), and URL
                reputation checks before flowing into a 5-question Situation Assessment and
                actionable guidance.
              </li>
              <li>
                <strong className="text-[#202A29]">Privacy &amp; Safety Guardrails:</strong> Prompts
                never request OTPs/UPI PINs/passwords, AI output guards forbid guaranteed-safe
                verdicts, temporary OCR uploads are deleted after processing, and records expire
                after 24 hours or on immediate user deletion.
              </li>
            </ul>
          </article>

          <article className="lg:col-span-6 rounded-2xl border border-[#ECCD94] bg-[#FDF7EA] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#7B520D]">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[#202A29]">7. Product Limitations</h3>
            </div>
            <ul className="space-y-2 text-sm leading-relaxed text-[#56635E]">
              <li>
                <strong className="text-[#202A29]">Not a Guarantee of Safety:</strong> RUKO
                highlights psychological indicators and URL reputation signals, never certifies a
                message as 100% legitimate, and cannot inspect live bank balances or recover stolen
                funds itself.
              </li>
              <li>
                <strong className="text-[#202A29]">Language &amp; OCR Constraints:</strong> Blurry,
                heavily cropped, or unseen regional script screenshots can yield incomplete OCR text;
                romanised code-mixing (Hinglish/Tanglish) beyond matched rules relies on AI context
                when configured.
              </li>
              <li>
                <strong className="text-[#202A29]">External Dependency Scope:</strong> When external
                AI or Safe Browsing services are unconfigured or unreachable, RUKO falls back to
                local deterministic rules and structural URL validation.
              </li>
            </ul>
          </article>
        </div>

        {/* 8. References */}
        <article className="rounded-2xl border border-[#DCE2DC] bg-white p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#173E3A]">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#202A29]">8. Verified References</h3>
          </div>
          <ol className="list-decimal pl-5 space-y-2 text-xs leading-relaxed text-[#56635E]">
            {REFERENCES.map((ref) => (
              <li key={ref.id} className="break-words">
                <span>{ref.citation} </span>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#173E3A] underline underline-offset-2 hover:text-[#2F5D4E]"
                >
                  <span>{ref.label}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </section>
  );
};
