import React from 'react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  gradient?: 'emerald' | 'blue' | 'orange' | 'none';
  className?: string;
  key?: React.Key;
  onClick?: () => void;
}

export const Card = ({ children, className, gradient = 'none', ...props }: CardProps) => {
  const gradientClasses = {
    emerald: 'gradient-emerald text-white',
    blue: 'gradient-blue text-white',
    orange: 'gradient-orange text-white',
    none: 'card-base',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('rounded-2xl p-6', gradientClasses[gradient], className)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const Button = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger',
  size?: 'sm' | 'md' | 'lg'
}) => {
  const variants = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
    secondary: 'bg-[var(--color-border-main)] text-[var(--color-text-main)] hover:opacity-80',
    outline: 'border border-[var(--color-border-main)] text-[var(--color-text-main)] hover:bg-[var(--color-border-main)]',
    ghost: 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-main)]',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={cn(
        'rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      'w-full px-4 py-2 rounded-xl border border-[var(--color-border-main)] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-[var(--color-bg-card)] text-[var(--color-text-main)]',
      className
    )}
    {...props}
  />
);

export const Select = ({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    className={cn(
      'w-full px-4 py-2 rounded-xl border border-[var(--color-border-main)] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-[var(--color-bg-card)] text-[var(--color-text-main)]',
      className
    )}
    {...props}
  >
    {children}
  </select>
);

export const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  variant = 'default'
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode;
  variant?: 'default' | 'purple-blue'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[var(--color-bg-card)] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-[var(--color-border-main)]"
      >
        <div className={cn(
          "px-6 py-4 flex items-center justify-between",
          variant === 'purple-blue' ? "gradient-purple-blue text-white" : "bg-[var(--color-bg-main)] border-b border-[var(--color-border-main)] text-[var(--color-text-main)]"
        )}>
          <h3 className="text-lg font-semibold">{title}</h3>
          <button 
            onClick={onClose} 
            className={cn(
              "p-2 rounded-full transition-colors",
              variant === 'purple-blue' ? "hover:bg-white/20" : "hover:bg-[var(--color-border-main)]"
            )}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 text-[var(--color-text-main)]">{children}</div>
      </motion.div>
    </div>
  );
};
