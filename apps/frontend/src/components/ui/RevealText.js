import { jsx as _jsx } from "react/jsx-runtime";
import { motion } from "framer-motion";
const RevealText = ({ text, className = "", delay = 0 }) => {
    const words = text.split(" ");
    const container = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.12, delayChildren: 0.04 * i + delay },
        }),
    };
    const child = {
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
                duration: 0.5,
            },
        },
        hidden: {
            opacity: 0,
            y: 20,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
    };
    return (_jsx(motion.div, { style: { overflow: "hidden", display: "flex", flexWrap: "wrap" }, variants: container, initial: "hidden", whileInView: "visible", viewport: { once: true }, className: className, children: words.map((word, index) => (_jsx(motion.span, { variants: child, style: { marginRight: "0.25em" }, children: word }, index))) }));
};
export default RevealText;
