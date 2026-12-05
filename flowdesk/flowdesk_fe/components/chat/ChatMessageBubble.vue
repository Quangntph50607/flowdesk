<template>
  <div :data-chat-message-id="message.id">
    <!-- System message -->
    <div
      v-if="message.type === 'SYSTEM'"
      class="flex justify-center py-1.5 px-4"
    >
      <span class="text-xs px-3 py-1 text-fd-muted text-center">
        {{ message.content }}
      </span>
    </div>

    <!-- Normal message -->
    <div
      v-else
      class="group/message flex items-end gap-2 px-1"
      :class="[
        isMine ? 'flex-row-reverse' : 'flex-row',
        isLastInGroup ? 'mb-0.5' : 'mb-[2px]',
        isFirstInGroup ? 'mt-1' : 'mt-0',
      ]"
    >
      <!-- Avatar người khác — chỉ hiện ở bubble cuối group, không chiếm chỗ khi là tin của mình -->
      <div
        v-if="!isMine"
        class="w-[30px] shrink-0 self-end"
        :class="isLastInGroup ? 'mb-[18px]' : ''"
      >
        <div
          v-if="isLastInGroup"
          class="w-[30px] h-[30px] rounded-full overflow-hidden bg-fd-sage-200 text-fd-primary text-[11px] font-semibold flex items-center justify-center"
        >
          <img
            v-if="senderAvatarUrl && !avatarError"
            :src="senderAvatarUrl"
            :alt="message.senderName"
            class="w-full h-full rounded-full object-cover"
            @error="avatarError = true"
          />
          <span v-else>{{ message.senderAvatarInitial }}</span>
        </div>
      </div>

      <!-- Bubble group -->
      <div
        class="flex flex-col max-w-[min(420px,78%)]"
        :class="isMine ? 'items-end' : 'items-start'"
      >
        <!-- Sender name — chỉ ở bubble đầu group, không phải tin của mình -->
        <span
          v-if="showSenderName && !isMine && isFirstInGroup"
          class="text-xs font-medium text-fd-muted mb-1 px-1"
        >
          {{ message.senderName }}
        </span>

        <div
          class="relative"
          :class="highlighted ? 'chat-message-jump-highlight' : ''"
        >
          <div
            v-if="!message.isRecalled"
            class="absolute top-1/2 z-10 flex -translate-y-1/2 items-center gap-1 opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100"
            :class="
              isMine
                ? 'right-full mr-2 flex-row-reverse'
                : 'left-full ml-2 flex-row'
            "
          >
            <button
              type="button"
              aria-label="Trả lời"
              class="fd-msg-action"
              @click="$emit('reply', message)"
            >
              <i class="pi pi-reply text-[11px]" aria-hidden="true" />
            </button>
            <button
              v-if="isMine && message.type === 'TEXT'"
              type="button"
              aria-label="Sửa tin nhắn"
              class="fd-msg-action"
              @click="$emit('edit', message)"
            >
              <i class="pi pi-pencil text-[11px]" aria-hidden="true" />
            </button>
            <button
              v-if="isMine"
              type="button"
              aria-label="Thu hồi tin nhắn"
              class="fd-msg-action hover:!bg-fd-danger-bg hover:!text-fd-danger"
              @click="$emit('recall', message)"
            >
              <i class="pi pi-undo text-[11px]" aria-hidden="true" />
            </button>
          </div>

          <!-- Recalled -->
          <div
            v-if="message.isRecalled"
            class="px-3.5 py-2 border border-dashed border-fd-border-strong text-fd-muted text-sm italic min-w-0"
            :class="bubbleShapeClass"
          >
            <p class="text-sm italic">Tin nhắn đã được thu hồi</p>
          </div>

          <!-- IMAGE -->
          <div v-else-if="message.type === 'IMAGE'">
            <div
              v-if="resolvedUrl === null"
              class="w-[200px] h-[150px] fd-skeleton"
              :class="imgBorderClass"
            />
            <img
              v-else-if="!imgError"
              :src="resolvedUrl"
              :alt="message.fileName ?? 'ảnh'"
              class="block cursor-pointer object-cover max-w-[260px] max-h-[300px] min-w-[80px]"
              :class="imgBorderClass"
              @click="lightboxUrl = resolvedUrl"
              @error="imgError = true"
            />
            <div
              v-if="imgError"
              class="flex items-center gap-2 px-3 py-2 text-slate-500 text-xs bg-slate-100"
              :class="imgBorderClass"
            >
              <i class="pi pi-image text-13" aria-hidden="true" />
              <span>Không tải được ảnh</span>
            </div>
          </div>

          <!-- FILE -->
          <a
            v-else-if="message.type === 'FILE'"
            :href="resolvedUrl ?? message.content ?? '#'"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-3 px-3.5 py-2.5 no-underline min-w-[200px] transition-opacity hover:opacity-80"
            :class="[
              bubbleShapeClass,
              isMine
                ? 'bg-fd-primary text-fd-on-primary'
                : 'bg-fd-subtle text-fd-ink border border-fd-border',
            ]"
          >
            <div
              class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              :class="isMine ? 'bg-fd-on-primary/15' : 'bg-fd-surface'"
            >
              <i
                class="pi pi-file text-[16px]"
                :class="isMine ? 'text-fd-on-primary' : 'text-fd-ink-2'"
              />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-medium truncate max-w-[180px]">
                {{ message.fileName ?? "Tải xuống" }}
              </p>
              <p class="text-xs opacity-60">
                {{ formatFileSize(message.fileSize) }}
              </p>
            </div>
            <i class="pi pi-download text-[13px] shrink-0 opacity-70" />
          </a>

          <!-- VIDEO -->
          <div
            class="overflow-hidden max-w-[260px]"
            :class="imgBorderClass"
            v-else-if="message.type === 'VIDEO'"
          >
            <video
              v-if="resolvedUrl"
              :src="resolvedUrl"
              controls
              class="block max-w-full max-h-[260px]"
            />
            <div
              v-else
              class="w-[200px] h-[120px] fd-skeleton"
            />
          </div>

          <!-- AUDIO -->
          <div
            v-else-if="message.type === 'AUDIO'"
            class="px-3 py-2"
            :class="[
              bubbleShapeClass,
              isMine
                ? 'bg-fd-primary'
                : 'bg-fd-subtle border border-fd-border',
            ]"
          >
            <audio
              v-if="resolvedUrl"
              :src="resolvedUrl"
              controls
              class="max-w-[240px]"
            />
            <div
              v-else
              class="w-[200px] h-8 fd-skeleton"
            />
          </div>

          <!-- TEXT -->
          <div
            v-else
            class="px-3.5 py-2 leading-relaxed break-words min-w-0"
            :class="[
              bubbleShapeClass,
              isMine
                ? 'bg-fd-primary text-fd-on-primary'
                : 'bg-fd-subtle text-fd-ink border border-fd-border',
            ]"
          >
            <div
              v-if="message.replyTo"
              role="button"
              tabindex="0"
              class="mb-1.5 flex cursor-pointer items-center gap-2 overflow-hidden rounded-[10px] border-l-[3px] px-2 py-1.5 text-xs transition-colors"
              :class="
                isMine
                  ? 'border-fd-on-primary/60 bg-fd-on-primary/10 text-fd-on-primary/80 hover:bg-fd-on-primary/15'
                  : 'border-fd-primary bg-fd-surface text-fd-muted hover:bg-fd-sunken'
              "
              @click="emit('jumpToMessage', message.replyTo.id)"
              @keydown.enter.prevent="emit('jumpToMessage', message.replyTo.id)"
              @keydown.space.prevent="emit('jumpToMessage', message.replyTo.id)"
            >
              <img
                v-if="replyPreviewImageUrl"
                :src="replyPreviewImageUrl"
                alt="Ảnh được trả lời"
                class="h-9 w-10 shrink-0 rounded object-cover bg-fd-surface"
              />
              <div
                v-else-if="message.replyTo.type !== 'TEXT'"
                class="h-9 w-10 shrink-0 rounded bg-fd-surface flex items-center justify-center text-fd-muted"
              >
                <i :class="replyPreviewIcon" />
              </div>
              <div class="min-w-0">
                <p
                  class="truncate font-semibold"
                  :class="isMine ? 'text-fd-on-primary' : 'text-fd-ink'"
                >
                  {{ message.replyTo.senderName }}
                </p>
                <p
                  class="mt-0.5 truncate"
                  :class="isMine ? 'text-fd-on-primary/75' : 'text-fd-muted'"
                >
                  {{ replyPreviewText }}
                </p>
              </div>
            </div>
            <p class="text-sm">{{ message.content }}</p>
          </div>
          <div
            v-if="isMine && isLastInGroup && readReceipts?.length"
            class="absolute bottom-[-40px] right-0 z-20 flex gap-0.5 py-1"
            :aria-label="`Đã xem bởi ${readReceipts.map((r) => r.fullName).join(', ')}`"
            title="Đã xem"
          >
            <div
              v-for="receipt in readReceipts.slice(0, 5)"
              :key="receipt.userId"
              class="flex h-[18px] w-[18px] items-center justify-center overflow-hidden rounded-full border border-fd-surface bg-fd-sage-300 text-[8px] text-fd-ink"
              :title="receipt.fullName"
            >
              <img
                v-if="receipt.avatarUrl"
                :src="receipt.avatarUrl"
                :alt="receipt.fullName"
                class="h-full w-full object-cover"
              />
              <span v-else>{{ receipt.avatarInitial }}</span>
            </div>
          </div>
        </div>

        <!-- Timestamp — chỉ hiện ở bubble cuối group -->
        <div v-if="isLastInGroup" class="flex items-center gap-1 mt-1 px-1">
          <span class="text-[11px] text-fd-muted fd-num">{{
            formatMessageTime(message.createdAt)
          }}</span>
          <span
            v-if="message.isEdited && !message.isRecalled"
            class="text-[11px] text-fd-muted"
          >
            · đã chỉnh sửa
          </span>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div
        v-if="lightboxUrl"
        class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center"
        @click.self="lightboxUrl = null"
      >
        <button
          type="button"
          aria-label="Đóng ảnh"
          class="absolute top-4 right-4 text-white w-10 h-10 flex items-center justify-center rounded-full hover:bg-fd-surface/10 transition-colors"
          @click="lightboxUrl = null"
        >
          <i class="pi pi-times text-xl" />
        </button>
        <img
          :src="lightboxUrl"
          alt="Ảnh phóng to"
          class="max-w-[90vw] max-h-[90vh] rounded-lg object-contain"
        />
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from "vue";
import type { ChatMessage, ReadReceipt } from "../../types/chat";
import { formatMessageTime } from "../../utils/chatFormat";

const props = defineProps<{
  message: ChatMessage;
  currentUserId: number;
  showSenderName?: boolean;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  highlighted?: boolean;
  readReceipts?: ReadReceipt[];
}>();

const emit = defineEmits<{
  (e: "reply", message: ChatMessage): void;
  (e: "edit", message: ChatMessage): void;
  (e: "recall", message: ChatMessage): void;
  (e: "jumpToMessage", messageId: number): void;
}>();

const config = useRuntimeConfig();
const token = useCookie("access_token");

const isMine = computed(() => props.message.senderId === props.currentUserId);
const lightboxUrl = ref<string | null>(null);
const imgError = ref(false);
const avatarError = ref(false);
const resolvedUrl = ref<string | null | undefined>(undefined);

const needsUrl = computed(
  () =>
    ["IMAGE", "FILE", "VIDEO", "AUDIO"].includes(props.message.type) &&
    !props.message.isRecalled,
);

const senderAvatarUrl = computed(() => cleanUrl(props.message.senderAvatarUrl));
const replyPreviewText = computed(() => {
  const reply = props.message.replyTo;
  if (!reply) return "";
  if (reply.isRecalled) return "Tin nhắn đã được thu hồi";
  if (reply.type === "IMAGE") return "[Hình ảnh]";
  if (reply.type === "FILE") return "File";
  if (reply.type === "VIDEO") return "Đã gửi video";
  if (reply.type === "AUDIO") return "Đã gửi audio";
  return reply.content ?? "";
});
const replyPreviewImageUrl = computed(() => {
  const reply = props.message.replyTo;
  if (!reply || reply.type !== "IMAGE" || !reply.content || reply.isRecalled) {
    return null;
  }
  return cleanUrl(reply.content);
});
const replyPreviewIcon = computed(() => {
  const type = props.message.replyTo?.type;
  if (type === "VIDEO") return "pi pi-video text-[15px]";
  if (type === "AUDIO") return "pi pi-volume-up text-[15px]";
  return "pi pi-file text-[15px]";
});

function cleanUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const markdownUrl = trimmed.match(/^\[[^\]]+\]\((https?:\/\/.+)\)$/);
  return markdownUrl?.[1] ?? trimmed;
}

// ── Border-radius theo vị trí trong group (Messenger style) ─────────────────
//
// Mine (phải):
//   first-only  → bo tròn tất cả, riêng br nhỏ hơn
//   first       → bo tròn, br = 4px (đuôi chưa nhọn vì còn message sau)
//   middle      → bo tròn, br = 4px, tr = 4px
//   last        → bo tròn, br = 4px (đuôi nhọn nhất)
//
// Other (trái): ngược lại với bl

const bubbleShapeClass = computed(() => {
  const first = props.isFirstInGroup ?? true;
  const last = props.isLastInGroup ?? true;
  const only = first && last;

  if (props.message.type === "SYSTEM") return "";

  if (isMine.value) {
    if (only) return "rounded-[18px]";
    if (first) return "rounded-[18px] rounded-br-[4px]";
    if (last) return "rounded-[18px] rounded-tr-[6px]";
    return "rounded-[18px] rounded-tr-[6px] rounded-br-[6px]";
  } else {
    if (only) return "rounded-[18px]";
    if (first) return "rounded-[18px] rounded-bl-[4px]";
    if (last) return "rounded-[18px] rounded-tl-[6px]";
    return "rounded-[18px] rounded-tl-[6px] rounded-bl-[6px]";
  }
});

// Border-radius cho ảnh/video (không có padding)
const imgBorderClass = computed(() => {
  const first = props.isFirstInGroup ?? true;
  const last = props.isLastInGroup ?? true;
  const only = first && last;

  if (isMine.value) {
    if (only) return "rounded-[14px] rounded-br-[4px]";
    if (first) return "rounded-[14px] rounded-br-[4px]";
    if (last) return "rounded-[14px] rounded-tr-[6px] rounded-br-[4px]";
    return "rounded-[14px] rounded-tr-[6px] rounded-br-[6px]";
  } else {
    if (only) return "rounded-[14px] rounded-bl-[4px]";
    if (first) return "rounded-[14px] rounded-bl-[4px]";
    if (last) return "rounded-[14px] rounded-tl-[6px] rounded-bl-[4px]";
    return "rounded-[14px] rounded-tl-[6px] rounded-bl-[6px]";
  }
});

// ── Resolve file URL (presign nếu cần) ───────────────────────────────────────

async function resolveFileUrl() {
  if (!needsUrl.value || !props.message.content) {
    resolvedUrl.value = props.message.content ?? undefined;
    return;
  }

  const rawUrl = props.message.content;
  const isB2Url = rawUrl.includes("backblazeb2.com");
  const isAlreadySigned =
    rawUrl.includes("X-Amz-Signature") || rawUrl.includes("x-amz-signature");

  if (isB2Url && !isAlreadySigned) {
    resolvedUrl.value = null; // skeleton
    try {
      const url = new URL(rawUrl);
      const fileKey = url.pathname.split("/").slice(2).join("/");
      const res = await fetch(
        `${config.public.apiBase}/api/upload/presign?key=${encodeURIComponent(fileKey)}`,
        { headers: { Authorization: `Bearer ${token.value ?? ""}` } },
      );
      resolvedUrl.value = res.ok ? (await res.json()).data : rawUrl;
    } catch {
      resolvedUrl.value = rawUrl;
    }
  } else {
    resolvedUrl.value = rawUrl;
  }
}

onMounted(() => {
  if (needsUrl.value) resolveFileUrl();
});
watch(
  () => props.message.content,
  () => {
    imgError.value = false;
    if (needsUrl.value) resolveFileUrl();
  },
);
watch(
  () => props.message.senderAvatarUrl,
  () => {
    avatarError.value = false;
  },
);

function formatFileSize(bytes?: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
</script>

<style scoped>
.chat-message-jump-highlight {
  animation: chat-message-jump-highlight 1.4s ease;
  border-radius: 18px;
  padding: 4px 4px;
}

@keyframes chat-message-jump-highlight {
  0%,
  100% {
    background: transparent;
    box-shadow: none;
  }

  18%,
  70% {
    background: rgb(var(--fd-sage-200) / 0.45);
    box-shadow: inset 0 0 0 2px rgb(var(--fd-primary) / 0.35);
  }
}
</style>
