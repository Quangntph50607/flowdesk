<template>
  <div class="fd-auth-card">
    <header class="mb-8">
      <span class="fd-brand-mark !flex !w-10 !h-10 !text-xl mb-8" aria-hidden="true">F</span>
      <h1 class="fd-serif text-3xl text-fd-ink">Tạo workspace</h1>
      <p class="text-sm text-fd-muted mt-2">
        Bạn cần tạo workspace đầu tiên để tiếp tục vào FlowDesk.
      </p>
    </header>

    <div>
      <form class="flex flex-col gap-4" @submit.prevent="handleCreateWorkspace">
        <div class="fd-field">
          <label class="fd-label">Tên workspace</label>
          <InputText
            v-model="form.name"
            placeholder="Flowdesk Team"
            :invalid="!!errors.name"
            fluid
          />
          <small v-if="errors.name" class="fd-error">
            {{ errors.name }}
          </small>
        </div>

        <div class="fd-field">
          <label class="fd-label">Slug</label>
          <InputText
            v-model="form.slug"
            placeholder="flowdesk-team"
            :invalid="!!errors.slug"
            fluid
          />
          <small v-if="errors.slug" class="fd-error">
            {{ errors.slug }}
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

      <Button
        label="Đăng xuất"
        severity="secondary"
        text
        fluid
        class="!mt-3"
        @click="authStore.logout"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "auth", middleware: "auth" });

const api = useApi();
const authStore = useAuthStore();
const router = useRouter();

const form = reactive({ name: "", slug: "" });
const errors = reactive({ name: "", slug: "" });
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
  () => form.name,
  (value) => {
    form.slug = toSlug(value);
  },
);

function validate() {
  errors.name = "";
  errors.slug = "";
  let ok = true;

  if (!form.name.trim()) {
    errors.name = "Tên workspace không được để trống";
    ok = false;
  }
  if (!form.slug.trim()) {
    errors.slug = "Slug không được để trống";
    ok = false;
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
    errors.slug = "Slug chỉ gồm chữ thường, số và dấu gạch ngang";
    ok = false;
  }

  return ok;
}

async function handleCreateWorkspace() {
  if (!validate()) return;
  loading.value = true;
  errorMsg.value = "";

  try {
    await api.post("/api/workspaces", {
      name: form.name.trim(),
      slug: form.slug.trim(),
    });
    await authStore.fetchMe();
    await router.push("/dashboard");
  } catch (err: any) {
    errorMsg.value = err.response?.data?.message || "Tạo workspace thất bại";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  const fullName = authStore.currentUser?.fullName?.trim();
  if (fullName && !form.name) {
    form.name = `${fullName}'s Workspace`;
  }
});
</script>
