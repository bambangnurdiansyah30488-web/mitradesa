import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
export function Highlight({ children, delay = 0.2 }) {
    return (_jsxs("span", { className: "relative inline-block px-1", children: [_jsx(motion.span, { initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: { once: true }, transition: { duration: 0.8, ease: "circOut", delay }, className: "absolute bottom-[5%] left-0 h-[30%] w-full bg-[#FF7F11]/40 origin-left -z-10" }), children] }));
}
