import React from "react";
import { motion } from "framer-motion";

interface ButtonPremiumProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "ref"> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const ButtonPremium: React.FC<ButtonPremiumProps> = ({
  children,
  variant = "primary",
  isLoading,
  leftIcon,
  rightIcon = <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>,
  className = "",
  ...props
}) => {
  const baseStyles = "relative inline-flex items-center justify-center gap-2 px-6 py-3 font-medium overflow-hidden transition-all duration-300 rounded-none";
  
  const variants = {
    primary: "bg-primary text-white hover:bg-orange-600",
    secondary: "bg-secondary text-text hover:bg-opacity-90",
    outline: "bg-transparent border border-border text-text hover:bg-slate-50",
    ghost: "bg-transparent text-primary hover:bg-orange-50",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseStyles} ${variants[variant]} ${className} group`}
      disabled={isLoading}
      {...(props as any)}
    >
      {/* Shimmer Effect */}
      <span className="absolute inset-0 w-full h-full transform -skew-x-12 bg-white opacity-0 group-hover:animate-shimmer pointer-events-none" 
            style={{ background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)" }} />
      
      {leftIcon && <span className="relative z-10">{leftIcon}</span>}
      <span className="relative z-10">{children}</span>
      
      {rightIcon && (
        <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">
          {rightIcon}
        </span>
      )}
    </motion.button>
  );
};

export default ButtonPremium;
