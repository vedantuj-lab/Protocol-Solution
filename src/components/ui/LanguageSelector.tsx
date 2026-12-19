import React from 'react';
import type { SupportedLanguage } from '../../shared/rukoTypes.ts';

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  label?: string;
}

const LANGUAGES: Array<{ code: SupportedLanguage; nativeLabel: string; ariaName: string }> = [
  { code: 'en', nativeLabel: 'English', ariaName: 'English' },
  { code: 'hi', nativeLabel: 'हिन्दी', ariaName: 'Hindi' },
  { code: 'ta', nativeLabel: 'தமிழ்', ariaName: 'Tamil' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onChange,
  label = 'Explanation language',
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="text-xs font-medium text-[#56635E]">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="inline-flex items-center gap-1 rounded-lg border border-[#DCE2DC] bg-white p-1"
      >
        {LANGUAGES.map((lang) => {
          const isSelected = value === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              aria-label={lang.ariaName}
              aria-pressed={isSelected}
              onClick={() => onChange(lang.code)}
              className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#173E3A] text-white'
                  : 'text-[#56635E] hover:bg-[#EFF2EC] hover:text-[#202A29]'
              }`}
            >
              {lang.nativeLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};
