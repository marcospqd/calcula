import React from 'react';

interface ButtonProps {
  label: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'secondary' | 'accent' | 'ghost';
  className?: string;
  doubleWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  label, 
  onClick, 
  variant = 'default', 
  className = '',
  doubleWidth = false
}) => {
  const baseStyles = "relative overflow-hidden rounded-2xl text-xl font-medium transition-all duration-200 active:scale-95 flex items-center justify-center select-none";
  
  const variants = {
    default: "bg-surface hover:bg-slate-700 text-slate-200",
    primary: "bg-primary text-slate-900 hover:bg-sky-300 font-semibold",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-100",
    accent: "bg-accent/20 text-accent hover:bg-accent/30",
    ghost: "bg-transparent hover:bg-slate-800/50 text-slate-400 text-sm",
  };

  const widthClass = doubleWidth ? "col-span-2 aspect-[2.1/1]" : "aspect-square";

  return (
    <button
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
    >
      {label}
    </button>
  );
};