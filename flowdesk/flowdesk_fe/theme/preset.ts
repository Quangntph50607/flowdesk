import { definePreset } from "@primevue/themes";
import Aura from "@primevue/themes/aura";

/**
 * FlowDesk — "quiet luxury" · Sage
 * Giá trị hex ở đây khớp với CSS variables trong assets/css/main.css.
 * PrimeVue cần giá trị tĩnh để sinh color-mix, nên preset giữ hex.
 */

const sage = {
  50: "#F3F6F1",
  100: "#E4EBE0",
  200: "#CFDCC8",
  300: "#9CB59A",
  400: "#7A9777",
  500: "#5E7B5A",
  600: "#4A6346",
  700: "#3E553B",
  800: "#334730",
  900: "#2A3A28",
  950: "#1A2419",
};

const mossLight = {
  0: "#FFFFFF",
  50: "#F5F7F2",
  100: "#EEF1EA",
  200: "#E1E6DC",
  300: "#C9D2C2",
  400: "#A3ABA0",
  500: "#8A9486",
  600: "#5F695B",
  700: "#4F5A4A",
  800: "#3A4336",
  900: "#23291F",
  950: "#171B14",
};

const mossDark = {
  0: "#FFFFFF",
  50: "#E9EDE5",
  100: "#CDD4C8",
  200: "#B9C2B4",
  300: "#8E998A",
  400: "#737E6F",
  500: "#525C4F",
  600: "#3A4536",
  700: "#2C3529",
  800: "#1F261E",
  900: "#181D17",
  950: "#121611",
};

/** Thang trạng thái hài hoà với Sage (thay green/red/orange/sky của Aura). */
const tone = (bg: string, mid: string, ink: string, deep: string) => ({
  50: bg,
  100: bg,
  200: mid,
  300: mid,
  400: ink,
  500: ink,
  600: ink,
  700: deep,
  800: deep,
  900: deep,
  950: deep,
});

const shadowSm = "0 1px 2px rgba(35,41,31,.05)";
const shadowMd = "0 4px 16px rgba(35,41,31,.07)";
const shadowLg = "0 16px 48px rgba(35,41,31,.12)";

export const FlowdeskPreset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: "0",
      xs: "4px",
      sm: "6px",
      md: "8px",
      lg: "10px",
      xl: "14px",
    },
    green: tone("#E4F0E3", "#A9CBAA", "#2F6B3A", "#24532D"),
    emerald: tone("#E4F0E3", "#A9CBAA", "#2F6B3A", "#24532D"),
    red: tone("#FBE8E5", "#E7B1AA", "#A3352C", "#7F2922"),
    orange: tone("#FBF1DE", "#E8CB95", "#8A5A0B", "#6B4608"),
    amber: tone("#FBF1DE", "#E8CB95", "#8A5A0B", "#6B4608"),
    sky: tone("#E5EEF4", "#A9C4D8", "#2E5B7A", "#23475F"),
    blue: tone("#E5EEF4", "#A9C4D8", "#2E5B7A", "#23475F"),
  },
  semantic: {
    primary: sage,
    transitionDuration: "150ms",
    focusRing: {
      width: "2px",
      style: "solid",
      color: "{primary.color}",
      offset: "2px",
      shadow: "none",
    },
    formField: {
      paddingX: "0.75rem",
      paddingY: "0.5625rem",
      borderRadius: "{border.radius.md}",
      focusRing: {
        width: "0",
        style: "none",
        color: "transparent",
        offset: "0",
        shadow: "0 0 0 3px color-mix(in srgb, {primary.color}, transparent 85%)",
      },
    },
    list: {
      padding: "0.375rem",
      option: { padding: "0.5rem 0.75rem", borderRadius: "{border.radius.sm}" },
    },
    navigation: {
      list: { padding: "0.375rem" },
      item: { padding: "0.5625rem 0.75rem", borderRadius: "{border.radius.sm}" },
    },
    content: { borderRadius: "{border.radius.lg}" },
    overlay: {
      select: { borderRadius: "{border.radius.lg}", shadow: shadowMd },
      popover: { borderRadius: "{border.radius.xl}", shadow: shadowMd },
      modal: { borderRadius: "20px", padding: "1.5rem", shadow: shadowLg },
      navigation: { shadow: shadowMd },
    },
    colorScheme: {
      light: {
        surface: mossLight,
        primary: {
          color: "{primary.600}",
          contrastColor: "#FFFFFF",
          hoverColor: "{primary.700}",
          activeColor: "{primary.800}",
        },
        highlight: {
          background: "{primary.200}",
          focusBackground: "{primary.300}",
          color: "{primary.800}",
          focusColor: "{primary.900}",
        },
        mask: { background: "rgba(23,27,20,0.4)", color: "{surface.200}" },
        formField: {
          background: "{surface.0}",
          disabledBackground: "{surface.100}",
          filledBackground: "{surface.50}",
          borderColor: "{surface.300}",
          hoverBorderColor: "{surface.400}",
          focusBorderColor: "{primary.color}",
          invalidBorderColor: "{red.500}",
          color: "{surface.900}",
          disabledColor: "{surface.500}",
          placeholderColor: "{surface.500}",
          iconColor: "{surface.600}",
          shadow: shadowSm,
        },
        text: {
          color: "{surface.900}",
          hoverColor: "{surface.950}",
          mutedColor: "{surface.600}",
          hoverMutedColor: "{surface.700}",
        },
        content: {
          background: "{surface.0}",
          hoverBackground: "{surface.100}",
          borderColor: "{surface.200}",
          color: "{text.color}",
          hoverColor: "{text.hover.color}",
        },
        overlay: {
          select: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" },
          popover: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" },
          modal: { background: "{surface.0}", borderColor: "{surface.200}", color: "{text.color}" },
        },
        list: {
          option: {
            focusBackground: "{surface.100}",
            selectedBackground: "{highlight.background}",
            selectedFocusBackground: "{highlight.focus.background}",
            color: "{text.color}",
            focusColor: "{text.hover.color}",
            selectedColor: "{highlight.color}",
            selectedFocusColor: "{highlight.focus.color}",
            icon: { color: "{surface.600}", focusColor: "{surface.700}" },
          },
        },
        navigation: {
          item: {
            focusBackground: "{surface.100}",
            activeBackground: "{surface.100}",
            color: "{text.color}",
            focusColor: "{text.hover.color}",
            activeColor: "{text.hover.color}",
            icon: { color: "{surface.600}", focusColor: "{surface.700}", activeColor: "{surface.700}" },
          },
        },
      },
      dark: {
        surface: mossDark,
        primary: {
          color: "#A9C2A5",
          contrastColor: "#162015",
          hoverColor: "#BCD0B8",
          activeColor: "#93AE8F",
        },
        highlight: {
          background: "#2B3628",
          focusBackground: "#34422F",
          color: "#E9EDE5",
          focusColor: "#FFFFFF",
        },
        mask: { background: "rgba(0,0,0,0.55)", color: "{surface.200}" },
        formField: {
          background: "{surface.900}",
          disabledBackground: "{surface.800}",
          filledBackground: "{surface.800}",
          borderColor: "{surface.600}",
          hoverBorderColor: "{surface.500}",
          focusBorderColor: "{primary.color}",
          invalidBorderColor: "#F0A097",
          color: "{surface.50}",
          disabledColor: "{surface.400}",
          placeholderColor: "{surface.300}",
          iconColor: "{surface.300}",
          shadow: "none",
        },
        text: {
          color: "{surface.50}",
          hoverColor: "{surface.0}",
          mutedColor: "{surface.300}",
          hoverMutedColor: "{surface.200}",
        },
        content: {
          background: "{surface.900}",
          hoverBackground: "{surface.800}",
          borderColor: "{surface.700}",
          color: "{text.color}",
          hoverColor: "{text.hover.color}",
        },
        overlay: {
          select: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" },
          popover: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" },
          modal: { background: "{surface.900}", borderColor: "{surface.700}", color: "{text.color}" },
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: "10px",
        paddingX: "1rem",
        paddingY: "0.5625rem",
        gap: "0.5rem",
        iconOnlyWidth: "2.5rem",
        label: { fontWeight: "500" },
        sm: { paddingX: "0.75rem", paddingY: "0.375rem", iconOnlyWidth: "2rem" },
      },
      colorScheme: {
        light: {
          root: {
            secondary: {
              background: "{surface.100}",
              hoverBackground: "{surface.200}",
              activeBackground: "{surface.300}",
              borderColor: "{surface.200}",
              hoverBorderColor: "{surface.300}",
              activeBorderColor: "{surface.300}",
              color: "{surface.800}",
              hoverColor: "{surface.900}",
              activeColor: "{surface.950}",
            },
          },
          outlined: {
            secondary: { borderColor: "{surface.300}", color: "{surface.800}", hoverBackground: "{surface.50}" },
          },
          text: {
            secondary: { color: "{surface.700}", hoverBackground: "{surface.100}", activeBackground: "{surface.200}" },
          },
        },
      },
    },
    card: {
      root: { borderRadius: "14px", shadow: shadowSm },
      body: { padding: "1.25rem" },
    },
    dialog: {
      header: { padding: "1.5rem 1.5rem 1rem" },
      title: { fontSize: "1.125rem", fontWeight: "600" },
    },
    drawer: {
      title: { fontSize: "1.375rem", fontWeight: "500" },
    },
    datatable: {
      headerCell: { padding: "0.75rem 1rem" },
      bodyCell: { padding: "0.875rem 1rem" },
      colorScheme: {
        light: {
          headerCell: { background: "{surface.50}", color: "{surface.600}", borderColor: "{surface.200}" },
          bodyCell: { borderColor: "{surface.200}" },
          row: { color: "{surface.800}", hoverBackground: "{surface.100}" },
        },
        dark: {
          headerCell: { background: "{surface.800}", color: "{surface.300}", borderColor: "{surface.700}" },
          bodyCell: { borderColor: "{surface.700}" },
          row: { hoverBackground: "{surface.800}" },
        },
      },
    },
    paginator: {
      root: { padding: "0.75rem 1rem", background: "transparent" },
      navButton: { borderRadius: "8px" },
    },
    tag: {
      root: {
        fontSize: "0.75rem",
        fontWeight: "500",
        padding: "0.1875rem 0.625rem",
        borderRadius: "9999px",
      },
      colorScheme: {
        light: {
          secondary: { background: "{surface.100}", color: "{surface.700}" },
          contrast: { background: "{surface.900}", color: "{surface.0}" },
        },
      },
    },
    tooltip: {
      root: { borderRadius: "8px", padding: "0.375rem 0.625rem" },
      colorScheme: {
        light: { root: { background: "{surface.900}", color: "{surface.0}" } },
        dark: { root: { background: "{surface.50}", color: "{surface.950}" } },
      },
    },
    menu: {
      root: { borderRadius: "14px" },
      list: { padding: "0.375rem" },
      item: { padding: "0.625rem 0.75rem", borderRadius: "8px" },
    },
    toggleswitch: {
      colorScheme: {
        light: {
          root: { checkedBackground: "{primary.color}", checkedHoverBackground: "{primary.hover.color}" },
        },
      },
    },
  },
});
