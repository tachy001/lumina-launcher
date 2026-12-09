import type { Variants } from "framer-motion";

export const M3_SPRING_SPATIAL = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

export const M3_SPRING_FAST = {
  type: "spring" as const,
  stiffness: 520,
  damping: 34,
  mass: 0.7,
};

export const M3_TRANSITION_PAGE = {
  duration: 0.24,
  ease: [0.05, 0.7, 0.1, 1] as const,
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.028,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: M3_SPRING_SPATIAL,
  },
};
