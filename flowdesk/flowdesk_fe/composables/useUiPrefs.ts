/**
 * Trạng thái thuần giao diện: sidebar thu gọn, drawer mobile, light/dark.
 * Lưu vào localStorage (bọc try/catch để không lỗi ở chế độ riêng tư).
 */
const KEY_COLLAPSED = "fd-sidebar-collapsed";
const KEY_THEME = "fd-theme";

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* bỏ qua */
  }
}

export function useUiPrefs() {
  const collapsed = useState("fd-ui-collapsed", () => false);
  const mobileOpen = useState("fd-ui-mobile-open", () => false);
  const theme = useState<"light" | "dark">("fd-ui-theme", () => "light");
  const hydrated = useState("fd-ui-hydrated", () => false);

  function hydrate() {
    if (hydrated.value || !import.meta.client) return;
    collapsed.value = readStorage(KEY_COLLAPSED) === "1";
    theme.value = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    hydrated.value = true;
  }

  function toggleCollapsed() {
    collapsed.value = !collapsed.value;
    writeStorage(KEY_COLLAPSED, collapsed.value ? "1" : "0");
  }

  function toggleTheme() {
    theme.value = theme.value === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", theme.value === "dark");
    writeStorage(KEY_THEME, theme.value);
  }

  return {
    collapsed,
    mobileOpen,
    theme,
    hydrate,
    toggleCollapsed,
    toggleTheme,
  };
}
