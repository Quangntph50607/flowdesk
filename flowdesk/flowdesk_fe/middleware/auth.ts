export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();
  const accessToken = useAccessTokenCookie();
  const refreshToken = useRefreshTokenCookie();

  // Trên server: chỉ chặn khi không có token nào. Việc kiểm tra/refresh phiên
  // chạy ở trình duyệt (middleware chạy lại khi hydrate) để tránh xoay vòng
  // refresh token trong SSR — xem utils/authRefresh.ts.
  if (import.meta.server) {
    if (!accessToken.value && !refreshToken.value) return navigateTo(ROUTES.login);
    return;
  }

  if (!accessToken.value && refreshToken.value) {
    await authStore.refreshSession();
  }

  // Đọc lại cookie: refreshSession vừa có thể ghi token mới
  if (!useAccessTokenCookie().value) {
    return navigateTo(ROUTES.login);
  }

  if (!authStore.currentUser) {
    const fetched = await authStore.fetchMe();
    if (!fetched && useRefreshTokenCookie().value) {
      const refreshed = await authStore.refreshSession();
      if (refreshed) {
        await authStore.fetchMe();
      }
    }
  }

  if (!authStore.currentUser) {
    return navigateTo(ROUTES.login);
  }

  const needsWorkspace =
    !authStore.isSuperAdmin && !authStore.hasWorkspaceAccess;

  if (needsWorkspace && to.path !== ROUTES.setupWorkspace) {
    return navigateTo(ROUTES.setupWorkspace);
  }

  if (!needsWorkspace && to.path === ROUTES.setupWorkspace) {
    return navigateTo(ROUTES.dashboard);
  }
});
