import axios from "axios";

/**
 * Refresh token dùng chung cho toàn app — CHỈ chạy trên trình duyệt.
 *
 * Backend xoay vòng refresh token: mỗi token chỉ dùng được MỘT lần
 * (AuthServiceImpl.refresh thu hồi token cũ). Nếu nhiều nơi cùng refresh bằng
 * một token, chỉ lệnh đầu thành công, các lệnh sau lỗi và làm mất phiên.
 *
 * Vì sao không refresh trên server (SSR):
 *  - useCookie trên server luôn đọc cookie gốc của request, nên sau khi refresh
 *    các lệnh gọi API tiếp theo vẫn gửi token cũ;
 *  - nếu request SSR kết thúc bằng chuyển hướng, cookie mới có thể không tới được
 *    trình duyệt trong khi token cũ đã bị thu hồi → mất phiên.
 *
 * Chống trùng trên trình duyệt:
 *  1. Trong một tab: mọi lời gọi dùng chung một promise (inflight).
 *  2. Giữa các tab/iframe: xếp hàng bằng Web Locks; vào khoá rồi thì đọc lại
 *     cookie — nếu tab khác đã refresh xong thì dùng luôn token mới.
 *  3. Refresh lỗi nhưng cookie đã có token mới → dùng token mới, không coi là hết phiên.
 */

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
  /** Payload đầy đủ từ /api/auth/refresh (có thông tin user); null nếu lấy từ cookie */
  session: any | null;
}

const LOCK_NAME = "fd-auth-refresh";
/** Coi như hết hạn sớm hơn 15 giây để không gửi token sắp hết hạn */
const EXPIRY_SKEW_MS = 15_000;

let inflight: Promise<RefreshResult | null> | null = null;

/** Đọc cookie thật trong trình duyệt (useCookie giữ bản sao riêng theo từng app) */
function readBrowserCookie(name: string): string | null {
  const hit = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
}

/** Access token (JWT) đã hết hạn, sắp hết hạn hoặc không đọc được */
export function isAccessTokenExpired(token: string | null | undefined): boolean {
  if (!token) return true;
  try {
    const part = token.split(".")[1];
    if (!part) return true;
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const exp = Number(JSON.parse(json).exp);
    if (!Number.isFinite(exp)) return false; // không có exp: để backend quyết định
    return exp * 1000 - EXPIRY_SKEW_MS <= Date.now();
  } catch {
    return true;
  }
}

export async function refreshAuthTokens(): Promise<RefreshResult | null> {
  if (!import.meta.client) return null;
  if (inflight) return inflight;

  const apiBase = useRuntimeConfig().public.apiBase as string;
  const accessCookie = useAccessTokenCookie();
  const refreshCookie = useRefreshTokenCookie();

  const apply = (result: RefreshResult) => {
    accessCookie.value = result.accessToken;
    refreshCookie.value = result.refreshToken;
    return result;
  };

  /** Tab khác đã ghi token mới (khác token `known`) và token đó còn hạn */
  const adoptFromBrowser = (known: string | null): RefreshResult | null => {
    const refreshToken = readBrowserCookie("refresh_token");
    const accessToken = readBrowserCookie("access_token");
    if (
      refreshToken &&
      accessToken &&
      refreshToken !== known &&
      !isAccessTokenExpired(accessToken)
    ) {
      return apply({ accessToken, refreshToken, session: null });
    }
    return null;
  };

  const run = async (): Promise<RefreshResult | null> => {
    const known = refreshCookie.value ?? null;
    const adopted = adoptFromBrowser(known);
    if (adopted) return adopted;

    // Lấy token mới nhất trong cookie (có thể đã đổi trong lúc chờ khoá)
    const used = readBrowserCookie("refresh_token") ?? known;
    if (!used) return null;

    try {
      const res = await axios.post(`${apiBase}/api/auth/refresh`, {
        refreshToken: used,
      });
      const data = res.data.data;
      return apply({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        session: data,
      });
    } catch {
      return adoptFromBrowser(used);
    }
  };

  inflight = (
    typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request(LOCK_NAME, run)
      : run()
  ).finally(() => {
    inflight = null;
  });

  return inflight;
}
