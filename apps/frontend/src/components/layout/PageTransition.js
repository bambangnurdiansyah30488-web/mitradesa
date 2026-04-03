import { jsx as _jsx } from "react/jsx-runtime";
import { motion } from "framer-motion";
const PageTransition = ({ children }) => {
    return (_jsx(motion.div, { initial: { opacity: 0, y: 10, filter: "blur(10px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, exit: { opacity: 0, y: -10, filter: "blur(10px)" }, transition: {
            duration: 0.45,
            ease: [0.43, 0.13, 0.23, 0.96], // SOHub Spring-ish Easing
        }, children: children }));
};
export default PageTransition;
