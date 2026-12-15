/**
 * Đường dẫn của ứng dụng.
 * "/" là trang giới thiệu công khai; mọi màn quản trị nằm dưới "/admin".
 */
export const ROUTES = {
  home: "/",
  login: "/admin/login",
  register: "/admin/register",
  setupWorkspace: "/admin/setup-workspace",
  dashboard: "/admin",
  workspaces: "/admin/workspaces",
  customers: "/admin/customers",
  chat: "/admin/chat",
  users: "/admin/users",
  workspace: (id: string | number) => `/admin/workspaces/${id}`,
  branch: (workspaceId: string | number, branchId: string | number) =>
    `/admin/workspaces/${workspaceId}/branches/${branchId}`,
} as const;
