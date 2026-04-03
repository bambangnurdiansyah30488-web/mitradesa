import { jsx as _jsx } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";
export function CustomCursor() {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const [isHovered, setIsHovered] = useState(false);
    useEffect(() => {
        const handleMouseMove = (e) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };
        const handleHover = () => setIsHovered(true);
        const handleLeave = () => setIsHovered(false);
        window.addEventListener("mousemove", handleMouseMove);
        const interactables = document.querySelectorAll("a, button, input, textarea, .group");
        interactables.forEach((el) => {
            el.addEventListener("mouseenter", handleHover);
            el.addEventListener("mouseleave", handleLeave);
        });
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            interactables.forEach((el) => {
                el.removeEventListener("mouseenter", handleHover);
                el.removeEventListener("mouseleave", handleLeave);
            });
        };
    }, [mouseX, mouseY]);
    const springX = useSpring(mouseX, { stiffness: 150, damping: 20 });
    const springY = useSpring(mouseY, { stiffness: 150, damping: 20 });
    return (_jsx(motion.div, { style: {
            left: springX,
            top: springY,
            translateX: "-50%",
            translateY: "-50%",
        }, className: `fixed w-6 h-6 border-2 border-[#FF7F11] rounded-full z-[1000] pointer-events-none mix-blend-difference transition-all duration-300 ${isHovered ? 'scale-[3] bg-[#FF7F11]' : 'scale-100 bg-transparent'}` }));
}
