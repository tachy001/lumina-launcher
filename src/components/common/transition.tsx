import { FadeProps } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { forwardRef } from "react";

export const Fade = forwardRef<HTMLDivElement, FadeProps>(
  ({ children, style }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 10, scale: 0.992 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.996 }}
        transition={{
          duration: 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{
          height: "100%",
          width: "100%",
          willChange: "transform, opacity",
          ...style,
        }}
      >
        {children}
      </motion.div>
    );
  }
);

Fade.displayName = "Fade";
