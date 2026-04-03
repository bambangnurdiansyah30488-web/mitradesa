import React from "react";
import { motion } from "framer-motion";

interface PageTransitionProps {
  children: React.ReactNode;
}

const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
      transition={{
        duration: 0.45,
        ease: [0.43, 0.13, 0.23, 0.96], // SOHub Spring-ish Easing
      }}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
