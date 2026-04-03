import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface MultiDirScrollTitleProps {
  lines: string[];
  variant?: "light" | "dark";
}

export function MultiDirScrollTitle({ lines, variant = "light" }: MultiDirScrollTitleProps) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const xRight = useSpring(useTransform(scrollYProgress, [0, 1], [-400, 400]), { stiffness: 100, damping: 30 });
  const xLeft = useSpring(useTransform(scrollYProgress, [0, 1], [400, -400]), { stiffness: 100, damping: 30 });
  
  return (
    <div ref={ref} className="space-y-1 overflow-hidden py-5 w-full">
      {lines.map((text, i) => (
        <motion.h2 key={i} style={{ x: i % 2 === 0 ? xRight : xLeft }} className="text-[10vw] font-['Bebas_Neue'] leading-[0.75] uppercase whitespace-nowrap tracking-tighter">
          <span className="text-[#FF7F11] font-black">{text.split(" ")[0]}</span>{" "}
          <span className={`${variant === "dark" ? "text-white" : "text-[#262626] font-light"}`}>{text.split(" ").slice(1).join(" ")}</span>
        </motion.h2>
      ))}
    </div>
  );
}
