import { extendTheme } from "@chakra-ui/react";
import { mode } from "@chakra-ui/theme-tools";

const subtleButtonVariant = (props: any) => {
  if (!props.colorScheme || props.colorScheme === "blue" || props.colorScheme === "gray") {
    return {
      bg: "var(--md-sys-color-secondary-container)",
      color: "var(--md-sys-color-on-secondary-container)",
      _hover: {
        bg: "color-mix(in srgb, var(--md-sys-color-on-secondary-container) 8%, var(--md-sys-color-secondary-container))",
        boxShadow: "var(--md-sys-elevation-level1)",
      },
      _active: {
        bg: "color-mix(in srgb, var(--md-sys-color-on-secondary-container) 12%, var(--md-sys-color-secondary-container))",
      },
      _disabled: {
        opacity: 0.38,
        cursor: "not-allowed",
        boxShadow: "none",
      },
    };
  }
  return {
    bg: mode(`${props.colorScheme}.100`, `${props.colorScheme}.700`)(props),
    color: mode(`${props.colorScheme}.700`, `${props.colorScheme}.100`)(props),
    _hover: {
      bg: mode(`${props.colorScheme}.200`, `${props.colorScheme}.600`)(props),
    },
    _active: {
      bg: mode(`${props.colorScheme}.300`, `${props.colorScheme}.500`)(props),
    },
    _disabled: {
      bg: mode(`${props.colorScheme}.100`, `${props.colorScheme}.700`)(props),
      color: mode(`${props.colorScheme}.500`, `${props.colorScheme}.300`)(props),
      cursor: "not-allowed",
      opacity: 0.38,
    },
  };
};

const customGraySolidButtonTheme = {
  bg: "var(--md-sys-color-surface-container-highest)",
  color: "var(--md-sys-color-on-surface)",
  _hover: {
    bg: "color-mix(in srgb, var(--md-sys-color-on-surface) 8%, var(--md-sys-color-surface-container-highest))",
  },
  _active: {
    bg: "color-mix(in srgb, var(--md-sys-color-on-surface) 12%, var(--md-sys-color-surface-container-highest))",
  },
  _focus: { boxShadow: "none" },
  _disabled: {
    opacity: 0.38,
    cursor: "not-allowed",
  },
};

const chakraExtendTheme = extendTheme({
  initialColorMode: "light",
  useSystemColorMode: false,
  components: {
    Alert: {
      baseStyle: {
        container: {
          paddingY: 2,
          borderRadius: "var(--md-sys-shape-corner-medium)",
        },
        title: {
          fontSize: "sm",
        },
        description: {
          fontSize: "xs-sm",
          lineHeight: 4,
        },
        icon: {
          alignSelf: "center",
        },
      },
    },
    Button: {
      baseStyle: {
        fontWeight: "500",
        letterSpacing: "0.01em",
        borderRadius: "var(--md-sys-shape-corner-full)",
        transition:
          "background-color 180ms var(--md-sys-motion-easing-standard), box-shadow 180ms var(--md-sys-motion-easing-standard), transform 120ms var(--md-sys-motion-easing-emphasized)",
        _active: {
          transform: "scale(0.98)",
        },
      },
      defaultProps: {
        size: "sm",
      },
      variants: {
        subtle: subtleButtonVariant,
        solid: (props: any) => {
          if (props.colorScheme === "gray") {
            return customGraySolidButtonTheme;
          }
          if (!props.colorScheme || props.colorScheme === "blue") {
            return {
              bg: "var(--md-sys-color-primary)",
              color: "var(--md-sys-color-on-primary)",
              _hover: {
                bg: "color-mix(in srgb, var(--md-sys-color-on-primary) 8%, var(--md-sys-color-primary))",
                boxShadow: "var(--md-sys-elevation-level1)",
              },
              _active: {
                bg: "color-mix(in srgb, var(--md-sys-color-on-primary) 12%, var(--md-sys-color-primary))",
              },
            };
          }
          return {};
        },
        outline: (props: any) => {
          if (!props.colorScheme || props.colorScheme === "blue" || props.colorScheme === "gray") {
            return {
              borderColor: "var(--md-sys-color-outline)",
              color: "var(--md-sys-color-primary)",
              _hover: {
                bg: "color-mix(in srgb, var(--md-sys-color-primary) 8%, transparent)",
              },
              _active: {
                bg: "color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)",
              },
            };
          }
          return {};
        },
      },
    },
    Card: {
      baseStyle: {
        container: {
          borderRadius: "var(--md-sys-shape-corner-large)",
          bg: "var(--md-sys-color-surface-container-low)",
          color: "var(--md-sys-color-on-surface)",
          boxShadow: "var(--md-sys-elevation-level1)",
        },
      },
    },
    Divider: {
      baseStyle: {
        borderColor: "var(--chakra-colors-chakra-border-color)", // prevent overwrite
      },
    },
    FormLabel: {
      baseStyle: {
        fontSize: "sm",
      },
    },
    Input: {
      defaultProps: {
        size: "sm",
      },
      variants: {
        outline: {
          field: {
            borderRadius: "var(--md-sys-shape-corner-medium)",
            borderColor: "var(--md-sys-color-outline)",
            _focusVisible: {
              borderColor: "var(--md-sys-color-primary)",
              boxShadow: "0 0 0 1px var(--md-sys-color-primary)",
            },
          },
        },
      },
    },
    Menu: {
      baseStyle: {
        groupTitle: {
          fontSize: "xs",
        },
        list: {
          minWidth: "auto",
          py: 1,
          borderRadius: "var(--md-sys-shape-corner-medium)",
          bg: "var(--md-sys-color-surface-container)",
          borderColor: "var(--md-sys-color-outline-variant)",
          boxShadow: "var(--md-sys-elevation-level2)",
        },
        item: {
          borderRadius: "var(--md-sys-shape-corner-small)",
          mx: 1,
          bg: "transparent",
          _hover: {
            bg: "color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent)",
          },
          _focus: {
            bg: "color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)",
          },
        },
      },
    },
    Modal: {
      baseStyle: {
        overlay: {
          bg: "var(--md-sys-color-scrim)",
          backdropFilter: "blur(6px)",
        },
        dialog: {
          borderRadius: "var(--md-sys-shape-corner-extra-large)",
          bg: "var(--md-sys-color-surface-container-high)",
          color: "var(--md-sys-color-on-surface)",
          boxShadow: "var(--md-sys-elevation-level3)",
          header: {
            fontSize: "md",
            paddingLeft: 4,
            paddingRight: 8, // reserve space for close button (issue#1312)
            paddingTop: 3,
            paddingBottom: 2,
            userSelect: "none",
            cursor: "default",
          },
          footer: {
            fontSize: "sm",
            gap: 3,
            marginTop: "auto",
            paddingX: 4,
            paddingTop: 2,
            paddingBottom: 4,
            userSelect: "none",
          },
        },
        closeButton: {
          top: 2,
          right: 2,
          width: 6,
          height: 6,
          fontSize: "2xs",
        },
        body: {
          fontSize: "sm",
          paddingX: 4,
          userSelect: "none",
        },
      },
      defaultProps: {
        isCentered: true,
      },
    },
    Popover: {
      baseStyle: {
        content: {
          borderRadius: "var(--md-sys-shape-corner-large)",
          bg: "var(--md-sys-color-surface-container-high)",
          borderColor: "var(--md-sys-color-outline-variant)",
          boxShadow: "var(--md-sys-elevation-level2)",
        },
      },
    },
    Switch: {
      defaultProps: {
        size: "sm",
      },
    },
    Tag: {
      baseStyle: {
        container: {
          borderRadius: "var(--md-sys-shape-corner-small)",
          fontWeight: "500",
        },
      },
      defaultProps: {
        size: "sm",
        whiteSpace: "nowrap",
      },
    },
    Tooltip: {
      baseStyle: {
        userSelect: "none",
        fontSize: "xs-sm",
        borderRadius: "var(--md-sys-shape-corner-small)",
        bg: "var(--md-sys-color-on-surface)",
        color: "var(--md-sys-color-surface)",
      },
    },
  },
  fontSizes: {
    "xs-sm": "0.8rem",
  },
});

export default chakraExtendTheme;
