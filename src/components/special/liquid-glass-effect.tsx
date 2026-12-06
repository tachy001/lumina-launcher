import styles from "@/styles/liquid-glass.module.css";

type LiquidGlassEffectProps = {
  isDark?: boolean;
};

const LiquidGlassEffect = ({ isDark }: LiquidGlassEffectProps) => (
  <>
    <div className={styles.effect} aria-hidden="true" />
    <div
      className={styles.shine}
      data-theme={isDark ? "dark" : undefined}
      aria-hidden="true"
    />
  </>
);

export default LiquidGlassEffect;
