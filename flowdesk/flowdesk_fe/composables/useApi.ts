import axios from "axios";

export const useApi = () => {
  const config = useRuntimeConfig();

  const api = axios.create({
    baseURL: config.public.apiBase as string,
    timeout: 10000,
    headers: { "Content-Type": "application/json" },
  });

  // Đính kèm access token vào mọi request.
  // Trên trình duyệt: token hết hạn thì refresh TRƯỚC khi gửi (backend trả 403
  // cho token hết hạn nên không thể chờ lỗi 401 mới refresh).
  api.interceptors.request.use(async (req) => {
    let token = useAccessTokenCookie().value;
    if (
      import.meta.client &&
      token &&
      !req.url?.startsWith("/api/auth/") && // login/refresh/logout tự quản token
      isAccessTokenExpired(token) &&
      useRefreshTokenCookie().value
    ) {
      const refreshed = await refreshAuthTokens();
      token = refreshed?.accessToken ?? null;
    }
    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  });

  // 401: thử refresh một lần (dùng chung lệnh refresh, xem utils/authRefresh.ts)
  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      const originalRequest = error.config;
      if (
        import.meta.client &&
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry
      ) {
        originalRequest._retry = true;
        const refreshed = await refreshAuthTokens();
        if (refreshed) {
          originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
          return api(originalRequest);
        }
        clearAuthCookies();
        useAuthStore().user = null;
      }
      return Promise.reject(error);
    },
  );

  return api;
};
