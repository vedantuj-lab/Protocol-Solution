import React from 'react';
import { RukoLogo } from './RukoLogo.tsx';

interface RukoWordmarkProps {
  size?: 'sm' | 'md';
  tone?: 'dark' | 'light';
}

export const RukoWordmark: React.FC<RukoWordmarkProps> = ({
  size = 'md',
  tone = 'dark',
}) => {
  return (
    <RukoLogo
      variant={size === 'sm' ? 'compact' : 'horizontal'}
      surface={tone === 'dark' ? 'light' : 'dark'}
      size={size}
    />
  );
};
