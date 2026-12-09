import React, { useState } from "react";
import {
  Button as M3Button,
  Card as M3Card,
  CircularProgress,
  Dialog,
  Divider as M3Divider,
  IconButton as M3IconButton,
  OptionRow,
  SegmentedButton,
  Select,
  Switch as M3Switch,
  Tag as M3Tag,
  TextField,
} from "@/ui/components";
import { useM3Theme } from "@/ui/theme";

export type ButtonProps = React.ComponentProps<typeof M3Button> & Record<string, any>;
export type SystemStyleObject = React.CSSProperties & Record<string, any>;
export type ChakraProps = Record<string, any>;
export type ModalProps = Record<string, any>;
export type ToastId = string | number;
export type UseToastOptions = Record<string, any>;
export { OptionRow, SegmentedButton, Select };

export const useColorMode = () => {
  const { colorMode, toggleColorMode } = useM3Theme();
  return { colorMode, toggleColorMode };
};

export const useColorModeValue = <T,>(light: T, dark: T): T => {
  const { colorMode } = useM3Theme();
  return colorMode === "dark" ? dark : light;
};

export const useDisclosure = (initial = false) => {
  const [isOpen, setIsOpen] = useState(initial);
  return {
    isOpen,
    onOpen: () => setIsOpen(true),
    onClose: () => setIsOpen(false),
    onToggle: () => setIsOpen((v) => !v),
  };
};

export const Box: React.FC<any> = ({ children, style, ...rest }) => (
  <div style={style} {...rest}>
    {children}
  </div>
);

export const Flex: React.FC<any> = ({
  children,
  align,
  justify,
  direction,
  gap,
  style,
  ...rest
}) => (
  <div
    style={{
      display: "flex",
      alignItems: align,
      justifyContent: justify,
      flexDirection: direction,
      gap,
      ...style,
    }}
    {...rest}
  >
    {children}
  </div>
);

export const HStack: React.FC<any> = ({
  children,
  spacing = 8,
  align = "center",
  style,
  ...rest
}) => (
  <div
    style={{
      display: "flex",
      flexDirection: "row",
      alignItems: align,
      gap: typeof spacing === "number" ? spacing * 4 : spacing,
      ...style,
    }}
    {...rest}
  >
    {children}
  </div>
);

export const VStack: React.FC<any> = ({
  children,
  spacing = 8,
  align = "stretch",
  style,
  ...rest
}) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: align,
      gap: typeof spacing === "number" ? spacing * 4 : spacing,
      ...style,
    }}
    {...rest}
  >
    {children}
  </div>
);

export const Text: React.FC<any> = ({ children, style, ...rest }) => (
  <span style={style} {...rest}>
    {children}
  </span>
);

export const Button: React.FC<any> = ({
  variant = "filled",
  size = "sm",
  children,
  ...rest
}) => (
  <M3Button
    variant={variant === "subtle" ? "tonal" : variant === "solid" ? "filled" : variant}
    size={size}
    {...rest}
  >
    {children}
  </M3Button>
);

export const IconButton: React.FC<any> = ({
  "aria-label": ariaLabel = "Action",
  icon,
  ...rest
}) => <M3IconButton label={ariaLabel} icon={icon} {...rest} />;

export const Input: React.FC<any> = (props) => <TextField {...props} />;
export const Switch: React.FC<any> = ({ isChecked, onChange, ...rest }) => (
  <M3Switch
    checked={Boolean(isChecked)}
    onChange={(checked) => onChange?.({ target: { checked } })}
    {...rest}
  />
);
export const Tag: React.FC<any> = ({ children, ...rest }) => (
  <M3Tag {...rest}>{children}</M3Tag>
);
export const Card: React.FC<any> = ({ children, ...rest }) => (
  <M3Card {...rest}>{children}</M3Card>
);
export const Divider = M3Divider;
export const Spinner: React.FC<any> = () => <CircularProgress size={20} />;

export const Modal: React.FC<any> = ({ isOpen, onClose, children }) => (
  <Dialog open={Boolean(isOpen)} onClose={onClose}>
    {children}
  </Dialog>
);
export const ModalOverlay: React.FC<any> = () => null;
export const ModalContent: React.FC<any> = ({ children }) => <>{children}</>;
export const ModalHeader: React.FC<any> = ({ children }) => (
  <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>{children}</div>
);
export const ModalBody: React.FC<any> = ({ children }) => <div>{children}</div>;
export const ModalFooter: React.FC<any> = ({ children }) => (
  <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 8 }}>
    {children}
  </div>
);
export const ModalCloseButton: React.FC<any> = () => null;
export const Tooltip: React.FC<any> = ({ label, children }) => (
  <span title={label}>{children}</span>
);
