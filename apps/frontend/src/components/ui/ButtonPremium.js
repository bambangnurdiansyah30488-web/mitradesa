import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
const ButtonPremium = ({ children, variant = "primary", isLoading, leftIcon, rightIcon = _jsxs("svg", { className: "w-4 h-4", xmlns: "http://www.w3.org/2000/svg", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M5 12h14" }), _jsx("path", { d: "m12 5 7 7-7 7" })] }), className = "", ...props }) => {
    const baseStyles = "relative inline-flex items-center justify-center gap-2 px-6 py-3 font-medium overflow-hidden transition-all duration-300 rounded-none";
    const variants = {
        primary: "bg-primary text-white hover:bg-orange-600",
        secondary: "bg-secondary text-text hover:bg-opacity-90",
        outline: "bg-transparent border border-border text-text hover:bg-slate-50",
        ghost: "bg-transparent text-primary hover:bg-orange-50",
    };
    return (_jsxs(motion.button, { whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, className: `${baseStyles} ${variants[variant]} ${className} group`, disabled: isLoading, ...props, children: [_jsx("span", { className: "absolute inset-0 w-full h-full transform -skew-x-12 bg-white opacity-0 group-hover:animate-shimmer pointer-events-none", style: { background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0) 100%)" } }), leftIcon && _jsx("span", { className: "relative z-10", children: leftIcon }), _jsx("span", { className: "relative z-10", children: children }), rightIcon && (_jsx("span", { className: "relative z-10 transition-transform duration-300 group-hover:translate-x-1", children: rightIcon }))] }));
};
export default ButtonPremium;
