import { useColorModeValue, useToken } from "@chakra-ui/react";
import { CSSProperties, SVGProps, useId } from "react";
import styles from "@/styles/logo-loader.module.css";

export interface LogoLoaderProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  colorScheme?: string;
  loading?: boolean;
  speedMultiplier?: number;
}

const LogoLoader = ({
  size = 48,
  colorScheme,
  loading = true,
  speedMultiplier = 1,
  className = "",
  style,
  ...props
}: LogoLoaderProps) => {
  const id = useId();
  const colorToken = useColorModeValue(
    colorScheme ? `${colorScheme}.500` : "teal.500",
    colorScheme ? `${colorScheme}.300` : "teal.300"
  );
  const [loaderColor] = useToken("colors", [props.color ?? colorToken]);

  if (!loading) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-hidden={!props["aria-label"] && !props["aria-labelledby"]}
      className={`${styles.loader} ${className}`}
      style={
        {
          color: loaderColor,
          "--logo-loader-duration": `${1.4 / speedMultiplier}s`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-grad`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <circle
        className={styles.orbitOuter}
        cx="24"
        cy="24"
        r="19"
        stroke={`url(#${id}-grad)`}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="44 76"
      />
      <circle
        className={styles.orbitInner}
        cx="24"
        cy="24"
        r="13"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="24 58"
      />
      <path
        className={styles.star}
        d="M24 14.5L26.4 21.6L33.5 24L26.4 26.4L24 33.5L21.6 26.4L14.5 24L21.6 21.6L24 14.5Z"
        fill={`url(#${id}-grad)`}
      />
    </svg>
  );
};

export default LogoLoader;
