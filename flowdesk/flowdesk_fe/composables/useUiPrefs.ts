/**
 * Trạng thái thuần giao diện: sidebar thu gọn, drawer/overlay, cỡ màn hình, light/dark.
 * Lưu vào localStorage (bọc try/catch để không lỗi ở chế độ riêng tư).
 */
const KEY_COLLAPSED = "fd-sidebar-collapsed";
const KEY_THEME = "fd-theme";

/**
 * mobile  < 768   : thanh điều hướng đáy, không sidebar
 * tablet  768–1023: sidebar dạng drawer mở bằng nút ☰
 * laptop  1024–1279: sidebar thu gọn 72px, mở rộng dạng overlay
 * desktop ≥ 1280  : sidebar 248px, thu gọn được (ghi nhớ)
 */
export type Viewport = "mobile" | "tablet" | "laptop" | "desktop";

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

function readViewport(): Viewport {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  if (w < 1280) return "laptop";
  return "desktop";
}

export function useUiPrefs() {
  const collapsed = useState("fd-ui-collapsed", () => false);
  const mobileOpen = useState("fd-ui-mobile-open", () => false);
  const theme = useState<"light" | "dark">("fd-ui-theme", () => "light");
  const viewport = useState<Viewport>("fd-ui-viewport", () => "desktop");
  /** Trang con (vd. cửa sổ chat trên mobile) yêu cầu ẩn thanh điều hướng đáy */
  const hideTabbar = useState("fd-ui-hide-tabbar", () => false);
  const hydrated = useState("fd-ui-hydrated", () => false);

  function hydrate() {
    if (hydrated.value || !import.meta.client) return;
    collapsed.value = readStorage(KEY_COLLAPSED) === "1";
    theme.value = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    viewport.value = readViewport();
    for (const q of ["(min-width: 768px)", "(min-width: 1024px)", "(min-width: 1280px)"]) {
      window.matchMedia(q).addEventListener("change", () => {
        viewport.value = readViewport();
        mobileOpen.value = false;
      });
    }
    hydrated.value = true;
  }

  /** Sidebar chỉ còn icon (72px) */
  const isRail = computed(
    () =>
      (viewport.value === "laptop" && !mobileOpen.value) ||
      (viewport.value === "desktop" && collapsed.value),
  );

  function toggleCollapsed() {
    collapsed.value = !collapsed.value;
    writeStorage(KEY_COLLAPSED, collapsed.value ? "1" : "0");
  }

  /** Nút thu gọn/mở rộng ở chân sidebar: desktop đổi bề rộng, laptop mở overlay */
  function toggleSidebar() {
    if (viewport.value === "desktop") toggleCollapsed();
    else mobileOpen.value = !mobileOpen.value;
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
    viewport,
    hideTabbar,
    isRail,
    hydrate,
    toggleCollapsed,
    toggleSidebar,
    toggleTheme,
  };
}
