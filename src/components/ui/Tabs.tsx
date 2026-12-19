import React from 'react';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps<T extends string> {
  ariaLabel: string;
  options: Array<TabOption<T>>;
  activeId: T;
  onChange: (id: T) => void;
}

export function Tabs<T extends string>({
  ariaLabel,
  options,
  activeId,
  onChange,
}: TabsProps<T>) {
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = options[(index + 1) % options.length];
      onChange(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = options[(index - 1 + options.length) % options.length];
      onChange(prev.id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 rounded-xl border border-[#DCE2DC] bg-[#ECEAE2]/75 p-1"
    >
      {options.map((tab, index) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              isActive
                ? 'ruko-border-grad-teal ruko-shadow-teal font-semibold text-[#0F5257]'
                : 'font-medium text-[#535E63] hover:text-[#202A29]'
            }`}
          >
            {tab.icon && <span className="shrink-0" aria-hidden="true">{tab.icon}</span>}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
