import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
export function MultiDirScrollTitle({ lines, variant = "light" }) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const xRight = useSpring(useTransform(scrollYProgress, [0, 1], [-400, 400]), { stiffness: 100, damping: 30 });
    const xLeft = useSpring(useTransform(scrollYProgress, [0, 1], [400, -400]), { stiffness: 100, damping: 30 });
    return (_jsx("div", { ref: ref, className: "space-y-1 overflow-hidden py-5 w-full", children: lines.map((text, i) => (_jsxs(motion.h2, { style: { x: i % 2 === 0 ? xRight : xLeft }, className: "text-[10vw] font-['Bebas_Neue'] leading-[0.75] uppercase whitespace-nowrap tracking-tighter", children: [_jsx("span", { className: "text-[#FF7F11] font-black", children: text.split(" ")[0] }), " ", _jsx("span", { className: `${variant === "dark" ? "text-white" : "text-[#262626] font-light"}`, children: text.split(" ").slice(1).join(" ") })] }, i))) }));
}
