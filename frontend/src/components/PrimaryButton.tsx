import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PrimaryButtonProps {
  children: ReactNode;
  onClick?: () => void;
  to?: string;
  href?: string;
  className?: string;
  variant?: 'primary' | 'secondary';
}

export function PrimaryButton({ children, onClick, to, href, className = '', variant = 'primary' }: PrimaryButtonProps) {
  const baseClasses = 'font-bold text-lg tracking-tight rounded-lg transition-all duration-200 inline-flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary/50';
  
  const variantClasses = {
    primary: 'primary-gradient text-black px-10 py-4 hover:brightness-90 active:scale-95 hover:shadow-lg shadow-primary/25',
    secondary: 'bg-surface-bright/40 backdrop-blur-xl border border-white/10 text-white px-10 py-4 hover:bg-surface-bright/60 hover:border-white/20 active:scale-95 hover:shadow-md',
  };

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${className}`;

  if (to) {
    return <Link to={to} className={combinedClasses} onClick={onClick}>{children}</Link>;
  }

  if (href) {
    return <a href={href} className={combinedClasses} onClick={onClick}>{children}</a>;
  }

  return (
    <button className={combinedClasses} onClick={onClick}>
      {children}
    </button>
  );
}
