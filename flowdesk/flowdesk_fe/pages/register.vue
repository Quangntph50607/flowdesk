<template>
  <div class="fd-auth-card">
    <header class="mb-8">
      <span class="fd-brand-mark !flex !w-10 !h-10 !text-xl mb-8" aria-hidden="true">F</span>
      <h1 class="fd-serif text-3xl text-fd-ink">{{ step === "account" ? "Tạo tài khoản" : "Tạo workspace đầu tiên" }}</h1>
      <p class="text-sm text-fd-muted mt-2">
        {{ step === "account" ? "Bắt đầu quản lý đội ngũ và khách hàng trong vài phút." : "Workspace là nơi bạn quản lý chi nhánh, thành viên và khách hàng." }}
      </p>
    </header>

    <div>
      <form
        v-if="step === 'account'"
        class="flex flex-col gap-4"
        @submit.prevent="handleRegister"
      >
        <div class="fd-field">
          <label class="fd-label">Họ và tên</label>
          <InputText
            v-model="accountForm.fullName"
            placeholder="Nguyễn Văn A"
            :invalid="!!accountErrors.fullName"
            fluid
          />
          <small v-if="accountErrors.fullName" class="fd-error">
            {{ accountErrors.fullName }}
          </small>
        </div>

        <div class="fd-field">
          <label class="fd-label">Email</label>
          <InputText
            v-model="accountForm.email"
            type="email"
            placeholder="ban@congty.vn"
            :invalid="!!accountErrors.email"
            fluid
          />
          <small v-if="accountErrors.email" class="fd-error">
            {{ accountErrors.email }}
          </small>
        </div>

        <div class="fd-field">
          <label class="fd-label">Mật khẩu</label>
          <Password
            v-model="accountForm.password"
            placeholder="Tối thiểu 6 ký tự"
            :feedback="false"
            toggle-mask
            :invalid="!!accountErrors.password"
            fluid
          />
          <small v-if="accountErrors.password" class="fd-error">
            {{ accountErrors.password }}
          </small>
        </div>

        <AppInlineAlert v-if="errorMsg" severity="error">
          {{ errorMsg }}
        </AppInlineAlert>

        <Button
          type="submit"
          label="Tạo tài khoản"
          :loading="loading"
          fluid
        />
      </form>

      <form
        v-else
        class="flex flex-col gap-4"
        @submit.prevent="handleCreateWorkspace"
      >
        <AppInlineAlert severity="success">
          Tài khoản đã được tạo. Hãy tạo workspace để bắt đầu sử dụng FlowDesk.
        </AppInlineAlert>

        <div class="fd-field">
          <label class="fd-label">Tên workspace</label>
          <InputText
            v-model="workspaceForm.name"
            placeholder="Flowdesk Team"
            :invalid="!!workspaceErrors.name"
            fluid
          />
          <small v-if="workspaceErrors.name" class="fd-error">
            {{ workspaceErrors.name }}
          </small>
        </div>

        <div class="fd-field">
          <label class="fd-label">Slug</label>
          <InputText
            v-model="workspaceForm.slug"
            placeholder="flowdesk-team"
            :invalid="!!workspaceErrors.slug"
            fluid
          />
          <small v-if="workspaceErrors.slug" class="fd-error">
            {{ workspaceErrors.slug }}
          </small>
          <span v-else class="fd-hint">
            Slug chỉ gồm chữ thường, số và dấu gạch ngang.
          </span>
        </div>

        <AppInlineAlert v-if="errorMsg" severity="error">
          {{ errorMsg }}
        </AppInlineAlert>

        <Button
          type="submit"
          label="Tạo workspace"
          :loading="loading"
          fluid
        />
      </form>

      <div v-if="step === 'account'" class="text-center mt-8 text-sm">
        <span class="text-fd-muted">Đã có tài khoản? </span>
        <NuxtLink
          to="/login"
          class="fd-link"
        >
          Đăng nhập
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "auth", middleware: "guest" });

const authStore = useAuthStore();
const api = useApi();
const router = useRouter();

const step = ref<"account" | "workspace">("account");
const accountForm = reactive({ fullName: "", email: "", password: "" });
const accountErrors = reactive({ fullName: "", email: "", password: "" });
const workspaceForm = reactive({ name: "", slug: "" });
const workspaceErrors = reactive({ name: "", slug: "" });
const errorMsg = ref("");
const loading = ref(false);

function toSlug(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

watch(
  () => workspaceForm.name,
  (value) => {
    workspaceForm.slug = toSlug(value);
  },
);

function validateAccount() {
  accountErrors.fullName = "";
  accountErrors.email = "";
  accountErrors.password = "";
  let ok = true;

  if (!accountForm.fullName.trim()) {
    accountErrors.fullName = "Họ tên không được để trống";
    ok = false;
  }
  if (!accountForm.email.trim()) {
    accountErrors.email = "Email không được để trống";
    ok = false;
  }
  if (!accountForm.password || accountForm.password.length < 6) {
    accountErrors.password = "Mật khẩu tối thiểu 6 ký tự";
    ok = false;
  }

  return ok;
}

function validateWorkspace() {
  workspaceErrors.name = "";
  workspaceErrors.slug = "";
  let ok = true;

  if (!workspaceForm.name.trim()) {
    workspaceErrors.name = "Tên workspace không được để trống";
    ok = false;
  }
  if (!workspaceForm.slug.trim()) {
    workspaceErrors.slug = "Slug không được để trống";
    ok = false;
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(workspaceForm.slug)) {
    workspaceErrors.slug = "Slug chỉ gồm chữ thường, số và dấu gạch ngang";
    ok = false;
  }

  return ok;
}

async function handleRegister() {
  if (!validateAccount()) return;
  loading.value = true;
  errorMsg.value = "";

  try {
    await authStore.register(accountForm);
    workspaceForm.name = `${accountForm.fullName.trim()}'s Workspace`;
    step.value = "workspace";
  } catch (err: any) {
    errorMsg.value = err.response?.data?.message || "Đăng ký thất bại";
  } finally {
    loading.value = false;
  }
}

async function handleCreateWorkspace() {
  if (!validateWorkspace()) return;
  loading.value = true;
  errorMsg.value = "";

  try {
    await api.post("/api/workspaces", {
      name: workspaceForm.name.trim(),
      slug: workspaceForm.slug.trim(),
    });
    await authStore.fetchMe();
    await router.push("/dashboard");
  } catch (err: any) {
    errorMsg.value = err.response?.data?.message || "Tạo workspace thất bại";
  } finally {
    loading.value = false;
  }
}
</script>
