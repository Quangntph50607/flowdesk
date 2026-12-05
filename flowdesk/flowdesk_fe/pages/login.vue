<template>
  <div class="fd-auth-card">
    <header class="mb-8">
      <span class="fd-brand-mark !flex !w-10 !h-10 !text-xl mb-8" aria-hidden="true">F</span>
      <h1 class="fd-serif text-3xl text-fd-ink">Chào mừng trở lại</h1>
      <p class="text-sm text-fd-muted mt-2">
        Đăng nhập để tiếp tục làm việc cùng đội ngũ của bạn.
      </p>
    </header>

    <div>
      <form class="flex flex-col gap-4" @submit.prevent="handleLogin">
        <div class="fd-field">
          <label class="fd-label">Email</label>
          <InputText
            v-model="form.email"
            type="email"
            placeholder="ban@congty.vn"
            :invalid="!!errors.email"
            fluid
          />
          <small v-if="errors.email" class="fd-error">{{
            errors.email
          }}</small>
        </div>

        <div class="fd-field">
          <label class="fd-label">Mật khẩu</label>
          <Password
            v-model="form.password"
            placeholder="Nhập mật khẩu"
            :feedback="false"
            toggle-mask
            :invalid="!!errors.password"
            fluid
          />
          <small v-if="errors.password" class="fd-error">{{
            errors.password
          }}</small>
        </div>

        <AppInlineAlert v-if="errorMsg" severity="error">
          {{ errorMsg }}
        </AppInlineAlert>

        <Button
          type="submit"
          label="Đăng nhập"
          :loading="loading"
          fluid
        />
      </form>

      <div class="text-center mt-8 text-sm">
        <span class="text-fd-muted">Chưa có tài khoản? </span>
        <NuxtLink
          to="/register"
          class="fd-link"
        >
          Đăng ký
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "auth", middleware: "guest" });

const authStore = useAuthStore();
const router = useRouter();

const form = reactive({ email: "", password: "" });
const errors = reactive({ email: "", password: "" });
const errorMsg = ref("");
const loading = ref(false);

function validate() {
  errors.email = "";
  errors.password = "";
  let ok = true;
  if (!form.email) {
    errors.email = "Email không được để trống";
    ok = false;
  }
  if (!form.password) {
    errors.password = "Mật khẩu không được để trống";
    ok = false;
  }
  return ok;
}

async function handleLogin() {
  if (!validate()) return;
  loading.value = true;
  errorMsg.value = "";
  try {
    await authStore.login(form.email, form.password);
    await router.push("/dashboard");
  } catch (err: any) {
    errorMsg.value =
      err.response?.data?.message || "Email hoặc mật khẩu không đúng";
  } finally {
    loading.value = false;
  }
}
</script>
