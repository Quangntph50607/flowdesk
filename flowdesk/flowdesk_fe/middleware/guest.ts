export default defineNuxtRouteMiddleware(async () => {
  // Kiểm tra phiên ở trình duyệt (xem middleware/auth.ts, utils/authRefresh.ts)
  if (import.meta.server) return;

  const authStore = useAuthStore();
  const accessToken = useAccessTokenCookie();
  const refreshToken = useRefreshTokenCookie();

  if (!accessToken.value && refreshToken.value) {
    await authStore.refreshSession();
  }

  if (accessToken.value) {
    if (!authStore.currentUser) {
      await authStore.fetchMe();
    }

    if (!authStore.currentUser) {
      clearAuthCookies();
      return;
    }

    if (
      authStore.currentUser &&
      !authStore.isSuperAdmin &&
      !authStore.hasWorkspaceAccess
    ) {
      return navigateTo(ROUTES.setupWorkspace);
    }

    return navigateTo(ROUTES.dashboard);
  }
});
