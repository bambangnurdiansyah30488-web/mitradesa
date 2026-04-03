import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
const SectionTitle = ({ title, subtitle, align = "left", className = "" }) => {
    const words = title.split(" ");
    const alignmentClass = align === "center" ? "items-center text-center" : align === "right" ? "items-end text-end" : "items-start text-start";
    return (_jsxs("div", { className: `flex flex-col gap-2 mb-12 ${alignmentClass} ${className}`, children: [subtitle && (_jsx(motion.span, { initial: { opacity: 0, x: -20 }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true }, transition: { duration: 0.6, ease: "easeOut" }, className: "text-primary font-space text-[10px] tracking-[0.4em] uppercase font-black", children: subtitle })), _jsx(motion.h2, { className: "font-oswald text-5xl md:text-6xl font-bold uppercase leading-[0.9] flex flex-wrap gap-x-4", initial: "hidden", whileInView: "visible", viewport: { once: false, amount: 0.3 }, children: words.map((word, i) => (_jsx(motion.span, { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, transition: {
                        duration: 0.8,
                        delay: i * 0.1,
                        ease: [0.19, 1, 0.22, 1]
                    }, className: i % 2 === 1 ? "text-[#FF7F11]" : "text-inherit", children: word }, i))) })] }));
};
export default SectionTitle;
