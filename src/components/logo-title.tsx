import { BoxProps, HStack, Heading, Text } from "@chakra-ui/react";
import styles from "@/styles/logo-title.module.css";

interface LogoTitleProps extends BoxProps {}

export const LuminaMark: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0 }}
  >
    <defs>
      <linearGradient id="lumina-bg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#lumina-bg)" />
    <path d="M16 7L24 12.5L16 18L8 12.5L16 7Z" fill="#ffffff" fillOpacity="0.95" />
    <path d="M8 12.5L16 18V25.5L8 20V12.5Z" fill="#dbeafe" fillOpacity="0.9" />
    <path d="M24 12.5L16 18V25.5L24 20V12.5Z" fill="#93c5fd" fillOpacity="0.9" />
    <circle cx="22.5" cy="8.5" r="2" fill="#fbbf24" />
  </svg>
);

export const TitleShort: React.FC<LogoTitleProps> = (props) => {
  return (
    <HStack spacing={2} {...props}>
      <LuminaMark size={20} />
      <Heading size="sm" className={styles.title} letterSpacing="0.02em">
        晴屿{" "}
        <Text as="span" color="blue.500" fontWeight="bold">
          Lumina
        </Text>
      </Heading>
    </HStack>
  );
};

export const TitleFull: React.FC<LogoTitleProps> = (props) => {
  return (
    <Heading size="md" className={styles.title} {...props}>
      晴屿启动器{" "}
      <Text as="span" color="blue.500">
        Lumina Launcher
      </Text>
    </Heading>
  );
};

export const TitleFullWithLogo: React.FC<LogoTitleProps> = (props) => {
  return (
    <HStack spacing={3}>
      <LuminaMark size={32} />
      <TitleFull {...props} />
    </HStack>
  );
};
