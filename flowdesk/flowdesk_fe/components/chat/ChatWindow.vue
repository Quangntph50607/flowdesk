<template>
  <div class="flex flex-col h-full overflow-hidden bg-fd-bg">
    <!-- ── Header ──────────────────────────────────────────────────── -->
    <div
      class="flex items-center justify-between px-4 sm:px-5 h-16 bg-fd-surface border-b border-fd-border shrink-0 gap-3"
    >
      <div class="flex items-center gap-3 min-w-0">
        <slot name="leading" />
        <!-- Avatar -->
        <div class="relative shrink-0">
          <span class="fd-avatar !w-10 !h-10 !text-sm">
            <img v-if="room.avatarUrl" :src="room.avatarUrl" :alt="room.name" />
            <template v-else>{{ room.avatarInitial }}</template>
          </span>
          <span
            v-if="room.type === 'DIRECT'"
            class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-fd-surface"
            :class="isOnline ? 'bg-fd-success' : 'bg-fd-border-strong'"
            :aria-label="isOnline ? 'Trực tuyến' : 'Ngoại tuyến'"
          />
        </div>
        <div class="min-w-0">
          <p class="font-semibold text-sm text-fd-ink truncate leading-tight">
            {{ room.name }}
          </p>
          <p
            class="text-xs mt-0.5"
            :class="
              room.type === 'DIRECT' && isOnline
                ? 'text-fd-success'
                : 'text-fd-muted'
            "
          >
            {{
              room.type === "GROUP"
                ? `${room.memberCount ?? ""} thành viên`
                : isOnline
                  ? "Đang hoạt động"
                  : lastSeenLabel
            }}
          </p>
        </div>
      </div>

      <!-- Header actions -->
      <div class="flex items-center gap-1 shrink-0">
        <button
          type="button"
          class="fd-icon-btn"
          :class="searchOpen && '!bg-fd-primary-soft !text-fd-primary'"
          :aria-label="
            searchOpen ? 'Đóng tìm kiếm' : 'Tìm trong cuộc trò chuyện'
          "
          :aria-pressed="searchOpen"
          v-tooltip.bottom="
            searchOpen ? 'Đóng tìm kiếm' : 'Tìm trong cuộc trò chuyện'
          "
          @click="toggleSearch"
        >
          <i class="pi pi-search" />
        </button>
        <button
          type="button"
          class="fd-icon-btn"
          :class="infoOpen && '!bg-fd-primary-soft !text-fd-primary'"
          :aria-label="infoOpen ? 'Ẩn thông tin' : 'Xem thông tin'"
          :aria-pressed="infoOpen"
          v-tooltip.bottom="infoOpen ? 'Ẩn thông tin' : 'Thông tin'"
          @click="$emit('toggleInfo')"
        >
          <i class="pi pi-info-circle" />
        </button>
      </div>
    </div>

    <!-- ── Search panel ─────────────────────────────────────────────── -->
    <Transition
      enter-active-class="transition-all duration-base ease-fd"
      leave-active-class="transition-all duration-base ease-fd"
      enter-from-class="max-h-0 opacity-0"
      leave-to-class="max-h-0 opacity-0"
      enter-to-class="max-h-64 opacity-100"
      leave-from-class="max-h-64 opacity-100"
    >
      <div
        v-if="searchOpen"
        class="bg-fd-surface border-b border-fd-border overflow-hidden shrink-0"
      >
        <div class="px-4 py-3">
          <div class="fd-search !h-9">
            <i
              class="pi shrink-0 text-xs"
              :class="searchingMessages ? 'pi-spin pi-spinner' : 'pi-search'"
              aria-hidden="true"
            />
            <input
              v-model="searchKeyword"
              placeholder="Tìm tin nhắn trong cuộc trò chuyện…"
              aria-label="Tìm tin nhắn trong cuộc trò chuyện"
              class="!text-13"
              autofocus
            />
            <button
              v-if="searchKeyword"
              type="button"
              class="shrink-0 bg-transparent border-0 cursor-pointer text-fd-muted hover:text-fd-ink"
              aria-label="Xoá tìm kiếm"
              @click="searchKeyword = ''"
            >
              <i class="pi pi-times text-[11px]" />
            </button>
          </div>

          <!-- Results -->
          <div
            v-if="searchKeyword.trim()"
            class="mt-2 overflow-y-auto max-h-[180px] chat-messages-area"
          >
            <div
              v-if="!searchingMessages && searchResults.length === 0"
              class="py-4 text-center text-xs text-fd-muted"
            >
              Không tìm thấy tin nhắn phù hợp
            </div>
            <button
              v-for="msg in searchResults"
              :key="msg.id"
              type="button"
              class="w-full flex flex-col gap-0.5 px-3 py-2 rounded-fd-md bg-transparent border-0 cursor-pointer hover:bg-fd-subtle text-left transition-colors duration-fast"
              @click="jumpToSearchResult(msg.id)"
            >
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-fd-ink">
                  {{ msg.senderName }}
                </span>
                <span class="text-[11px] text-fd-muted fd-num">
                  {{ formatChatTime(msg.createdAt) }}
                </span>
              </div>
              <p class="text-xs text-fd-muted line-clamp-2">
                {{ msg.content ?? "Tin nhắn đã được thu hồi" }}
              </p>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ── Messages ─────────────────────────────────────────────────── -->
    <div
      ref="messagesContainerRef"
      class="flex-1 overflow-y-auto px-2 sm:px-4 py-4 flex flex-col bg-fd-surface chat-messages-area"
      @scroll="onScroll"
    >
      <div v-if="loadingMore" class="flex justify-center py-2 shrink-0">
        <ProgressSpinner class="!w-5 !h-5" stroke-width="4" />
      </div>

      <template v-for="item in enrichedMessages" :key="item.msg.id">
        <!-- Date separator -->
        <div
          v-if="item.showTimeSeparator"
          class="flex items-center gap-3 px-2 py-4 shrink-0"
          role="separator"
        >
          <div class="flex-1 h-px bg-fd-border" />
          <span class="fd-eyebrow !text-[11px] shrink-0 px-1">
            {{ formatSeparatorTime(item.msg.createdAt) }}
          </span>
          <div class="flex-1 h-px bg-fd-border" />
        </div>

        <ChatMessageBubble
          :message="item.msg"
          :current-user-id="currentUserId"
          :show-sender-name="room.type === 'GROUP'"
          :is-first-in-group="item.isFirst"
          :is-last-in-group="item.isLast"
          :read-receipts="
            item.msg.id === messages[messages.length - 1]?.id
              ? lastMessageReadBy
              : []
          "
          :highlighted="highlightedMessageId === item.msg.id"
          @reply="startReply"
          @edit="startEdit"
          @recall="$emit('recallMessage', $event.id)"
          @jump-to-message="jumpToMessage"
        />
      </template>

      <div
        v-if="messages.length === 0 && !loadingMore"
        class="flex-1 flex items-center justify-center"
      >
        <AppEmptyState
          icon="pi pi-comments"
          message="Hãy bắt đầu cuộc trò chuyện"
          description="Gửi lời chào đầu tiên tới mọi người."
        />
      </div>
    </div>

    <p
      v-if="typingLabel"
      class="h-4 mt-1 px-3 text-[11px] text-fd-muted truncate"
      aria-live="polite"
    >
      {{ typingLabel }}
    </p>

    <!-- ── Composer (nổi nhẹ) ────────────────────────────────────────── -->
    <div class="shrink-0">
      <div
        class="border border-fd-border bg-fd-surface shadow-fd-md overflow-hidden"
      >
        <!-- File preview -->
        <Transition
          enter-active-class="transition-all duration-base ease-fd"
          leave-active-class="transition-all duration-base ease-fd"
          enter-from-class="translate-y-2 opacity-0"
          leave-to-class="translate-y-2 opacity-0"
        >
          <div
            v-if="pendingFile"
            class="px-3 py-2.5 border-b border-fd-border flex items-center gap-3"
          >
            <img
              v-if="pendingFilePreview && isImageFile(pendingFile)"
              :src="pendingFilePreview"
              alt="Xem trước tệp"
              class="w-14 h-14 object-cover rounded-fd-md border border-fd-border shrink-0"
            />
            <div
              v-else
              class="w-14 h-14 rounded-fd-md bg-fd-subtle flex flex-col items-center justify-center shrink-0 border border-fd-border"
            >
              <i class="pi pi-file text-lg text-fd-muted" aria-hidden="true" />
              <span
                class="text-[9px] text-fd-muted mt-0.5 uppercase font-medium"
                >{{ fileExtension(pendingFile.name) }}</span
              >
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-fd-ink truncate">
                {{ pendingFile.name }}
              </p>
              <p class="text-xs text-fd-muted mt-0.5 fd-num">
                {{ formatFileSize(pendingFile.size) }}
              </p>
              <div
                v-if="uploading"
                class="mt-1.5 h-1 rounded-full bg-fd-subtle overflow-hidden"
                role="progressbar"
                :aria-valuenow="uploadProgress"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  class="h-full bg-fd-primary rounded-full transition-all"
                  :style="{ width: uploadProgress + '%' }"
                />
              </div>
            </div>
            <button
              type="button"
              class="fd-icon-btn !w-8 !h-8 hover:!text-fd-danger"
              aria-label="Bỏ tệp đính kèm"
              @click="clearPendingFile"
            >
              <i class="pi pi-times !text-xs" />
            </button>
            <Button
              :label="uploading ? uploadProgress + '%' : 'Gửi tệp'"
              :icon="uploading ? 'pi pi-spin pi-spinner' : 'pi pi-send'"
              size="small"
              :disabled="uploading"
              @click="handleSendFile"
            />
          </div>
        </Transition>

        <!-- Reply / edit -->
        <Transition
          enter-active-class="transition-all duration-base ease-fd"
          leave-active-class="transition-all duration-base ease-fd"
          enter-from-class="translate-y-2 opacity-0"
          leave-to-class="translate-y-2 opacity-0"
        >
          <div
            v-if="replyTarget || editingMessage"
            class="px-3 py-2 border-b border-fd-border flex items-center gap-3 bg-fd-subtle/60"
          >
            <span
              class="w-1 self-stretch rounded-full bg-fd-primary shrink-0"
              aria-hidden="true"
            />
            <i
              :class="editingMessage ? 'pi pi-pencil' : 'pi pi-reply'"
              class="text-13 text-fd-primary"
              aria-hidden="true"
            />
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold text-fd-ink">
                {{
                  editingMessage
                    ? "Sửa tin nhắn"
                    : `Trả lời ${replyTarget?.senderName}`
                }}
              </p>
              <p class="text-xs text-fd-muted truncate">
                {{
                  editingMessage
                    ? editingMessage.content
                    : previewMessage(replyTarget)
                }}
              </p>
            </div>
            <button
              type="button"
              class="fd-icon-btn !w-8 !h-8"
              aria-label="Huỷ"
              @click="clearComposerMode"
            >
              <i class="pi pi-times !text-xs" />
            </button>
          </div>
        </Transition>

        <!-- Input bar -->
        <div class="flex items-center gap-1 px-2 py-2">
          <input
            ref="fileInputRef"
            type="file"
            class="hidden"
            accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.csv"
            @change="onFileSelected"
          />

          <button
            type="button"
            class="fd-icon-btn"
            aria-label="Biểu tượng cảm xúc"
          >
            <i class="pi pi-face-smile !text-lg" />
          </button>

          <button
            type="button"
            class="fd-icon-btn"
            :class="pendingFile && '!bg-fd-primary-soft !text-fd-primary'"
            aria-label="Đính kèm tệp"
            v-tooltip.top="'Đính kèm'"
            @click="fileInputRef?.click()"
          >
            <i class="pi pi-paperclip" />
          </button>

          <input
            v-model="inputText"
            placeholder="Nhập tin nhắn…"
            aria-label="Nhập tin nhắn"
            :disabled="!!pendingFile"
            class="flex-1 min-w-0 h-10 px-2 bg-transparent border-0 outline-none text-sm text-fd-ink placeholder:text-fd-muted disabled:opacity-40"
            @keydown.enter.prevent="handleSend"
            @input="onInputChange"
          />

          <button
            type="button"
            class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-0 transition-colors duration-fast ease-fd"
            :class="
              inputText.trim() && !pendingFile
                ? 'bg-fd-primary text-fd-on-primary hover:bg-fd-primary-hover cursor-pointer'
                : 'bg-fd-subtle text-fd-disabled cursor-default'
            "
            aria-label="Gửi tin nhắn"
            :disabled="!inputText.trim() || !!pendingFile"
            @click="handleSend"
          >
            <i class="pi pi-send text-13" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  nextTick,
  watch,
  onUnmounted,
  onBeforeUnmount,
} from "vue";
import type {
  ChatRoom,
  ChatMessage,
  TypingState,
  ReadReceipt,
} from "~/types/chat";
import { useFileUpload } from "~/composables/useFileUpload";
import { formatChatTime, formatLastSeen } from "~/utils/chatFormat";

const props = defineProps<{
  room: ChatRoom;
  messages: ChatMessage[];
  currentUserId: number;
  loadingMore: boolean;
  infoOpen?: boolean;
  searchResults?: ChatMessage[];
  searchingMessages?: boolean;
  /** Danh sách user đang nhập trong room này. */
  typingUsers?: TypingState[];
  /** Read receipts của room này. */
  readReceipts?: ReadReceipt[];
  isOnline?: boolean;
  /** Thời điểm offline gần nhất (ISO) của người kia trong DIRECT. */
  lastSeenAt?: string | null;
}>();

// Cập nhật nhãn "Hoạt động X phút trước" mỗi phút
const nowTick = ref(Date.now());
const nowTimer = setInterval(() => (nowTick.value = Date.now()), 60_000);
onBeforeUnmount(() => clearInterval(nowTimer));
const lastSeenLabel = computed(() =>
  formatLastSeen(props.lastSeenAt, nowTick.value),
);

const emit = defineEmits<{
  (e: "send", content: string, replyToMessageId?: number | null): void;
  (
    e: "sendFile",
    fileUrl: string,
    fileType: "IMAGE" | "FILE" | "VIDEO" | "AUDIO",
    fileName: string,
    fileSize: number,
    replyToMessageId?: number | null,
  ): void;
  (e: "editMessage", messageId: number, content: string): void;
  (e: "recallMessage", messageId: number): void;
  (e: "loadMore"): void;
  (e: "toggleInfo"): void;
  (e: "searchMessages", keyword: string): void;
  (e: "jumpToSearchResult", messageId: number): void;
  /** Emit khi user bắt đầu/dừng nhập. */
  (e: "typing", isTyping: boolean): void;
}>();

const inputText = ref("");
const searchOpen = ref(false);
const replyTarget = ref<ChatMessage | null>(null);
const editingMessage = ref<ChatMessage | null>(null);
const highlightedMessageId = ref<number | null>(null);
const messagesContainerRef = ref<HTMLElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const toast = useAppToast();

// ── Typing debounce ───────────────────────────────────────────────
let typingTimer: ReturnType<typeof setTimeout> | null = null;
let isCurrentlyTyping = false;

function onInputChange() {
  if (!isCurrentlyTyping) {
    isCurrentlyTyping = true;
    emit("typing", true);
  }
  if (typingTimer) clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    isCurrentlyTyping = false;
    emit("typing", false);
    typingTimer = null;
  }, 2500);
}

// Khi gửi tin → dừng typing ngay
function stopTyping() {
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
  if (isCurrentlyTyping) {
    isCurrentlyTyping = false;
    emit("typing", false);
  }
}

// ── Typing label ──────────────────────────────────────────────────
const typingLabel = computed(() => {
  const users = props.typingUsers ?? [];
  if (users.length === 0) return "";
  if (users.length === 1) return `${users[0].userName} đang nhập...`;
  if (users.length === 2)
    return `${users[0].userName} và ${users[1].userName} đang nhập...`;
  return "Nhiều người đang nhập...";
});

// ── Read receipts — lấy avatar của người đã xem tin nhắn cuối ────
const lastMessageReadBy = computed(() => {
  const receipts = props.readReceipts ?? [];
  const msgs = props.messages;
  if (!msgs.length || !receipts.length) return [];
  const lastMsg = msgs[msgs.length - 1];
  // Những người đã đọc đến sau thời điểm tin nhắn cuối (không phải người gửi)
  return receipts
    .filter(
      (r) => r.userId !== lastMsg.senderId && r.lastReadAt >= lastMsg.createdAt,
    )
    .slice(0, 5); // hiện tối đa 5 avatar
});
function isMine(message: ChatMessage) {
  return message.senderId === props.currentUserId;
}
const searchKeyword = ref("");
let searchTimer: ReturnType<typeof setTimeout> | null = null;

function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (!searchOpen.value) {
    searchKeyword.value = "";
  }
}

watch(searchKeyword, (val) => {
  if (searchTimer) clearTimeout(searchTimer);
  if (!val.trim()) return;
  searchTimer = setTimeout(() => {
    emit("searchMessages", val.trim());
  }, 400);
});

function jumpToSearchResult(messageId: number) {
  // Giữ nguyên panel + kết quả, chỉ scroll tới tin nhắn
  // Đợi 1 tick để DOM ổn định trước khi emit
  nextTick(() => {
    emit("jumpToSearchResult", messageId);
  });
}

// ── File size limits ─────────────────────────────────────────────
const FILE_LIMITS: Record<string, number> = {
  image: 20 * 1024 * 1024,
  video: 30 * 1024 * 1024,
  audio: 20 * 1024 * 1024,
  other: 20 * 1024 * 1024,
};

function getFileCategory(file: File): string {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return "other";
}

function getMaxSize(file: File): number {
  return FILE_LIMITS[getFileCategory(file)] ?? FILE_LIMITS.other;
}

// ── Message grouping ─────────────────────────────────────────────
interface EnrichedMessage {
  msg: ChatMessage;
  isFirst: boolean;
  isLast: boolean;
  showTimeSeparator: boolean;
}

const enrichedMessages = computed<EnrichedMessage[]>(() => {
  const list = props.messages;
  let lastSeparatorDate: Date | null = null;

  return list.map((msg, i) => {
    const prev = list[i - 1];
    const next = list[i + 1];
    const isSystem = msg.type === "SYSTEM";
    const prevIsSystem = prev?.type === "SYSTEM";
    const nextIsSystem = next?.type === "SYSTEM";

    const gapBefore = prev
      ? new Date(msg.createdAt).getTime() - new Date(prev.createdAt).getTime()
      : Infinity;
    const gapAfter = next
      ? new Date(next.createdAt).getTime() - new Date(msg.createdAt).getTime()
      : Infinity;

    const sameSenderPrev =
      !isSystem && !prevIsSystem && prev?.senderId === msg.senderId;
    const sameSenderNext =
      !isSystem && !nextIsSystem && next?.senderId === msg.senderId;

    // Group trong cùng ngày
    const sameDayPrev = prev
      ? isSameCalendarDay(new Date(msg.createdAt), new Date(prev.createdAt))
      : false;
    const sameDayNext = next
      ? isSameCalendarDay(new Date(msg.createdAt), new Date(next.createdAt))
      : false;

    const inGroupWithPrev = sameSenderPrev && sameDayPrev;
    const inGroupWithNext = sameSenderNext && sameDayNext;

    const msgDate = new Date(msg.createdAt);
    const showTimeSeparator =
      !isSystem &&
      (!lastSeparatorDate || !isSameCalendarDay(lastSeparatorDate, msgDate));
    if (!isSystem && !isNaN(msgDate.getTime())) lastSeparatorDate = msgDate;

    return {
      msg,
      isFirst: !inGroupWithPrev,
      isLast: !inGroupWithNext,
      showTimeSeparator,
    };
  });
});

function formatSeparatorTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  if (isNaN(d.getTime())) return "";
  if (isSameCalendarDay(d, now)) return "Hôm nay";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(d, yesterday)) return "Hôm qua";
  return d.toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}

// ── File handling ────────────────────────────────────────────────
const pendingFile = ref<File | null>(null);
const pendingFilePreview = ref<string | null>(null);
const { uploading, uploadProgress, uploadChatFile } = useFileUpload();

function handleSend() {
  const content = inputText.value.trim();
  if (!content) return;
  stopTyping();
  if (editingMessage.value) {
    emit("editMessage", editingMessage.value.id, content);
    inputText.value = "";
    clearComposerMode();
    return;
  }
  emit("send", content, replyTarget.value?.id ?? null);
  inputText.value = "";
  replyTarget.value = null;
}

onUnmounted(() => {
  stopTyping();
  if (typingTimer) clearTimeout(typingTimer);
});

function startReply(message: ChatMessage) {
  editingMessage.value = null;
  replyTarget.value = message;
}

function startEdit(message: ChatMessage) {
  replyTarget.value = null;
  editingMessage.value = message;
  inputText.value = message.content ?? "";
}

function clearComposerMode() {
  replyTarget.value = null;
  editingMessage.value = null;
}

function onFileSelected(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  input.value = "";

  const maxSize = getMaxSize(file);
  if (file.size > maxSize) {
    toast.add({
      severity: "warn",
      summary: "File quá lớn",
      detail: `${file.type.startsWith("video/") ? "Video" : "File"} tối đa ${formatFileSize(maxSize)}. File của bạn: ${formatFileSize(file.size)}`,
      life: 4000,
    });
    return;
  }

  pendingFile.value = file;
  if (isImageFile(file)) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      pendingFilePreview.value = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  } else {
    pendingFilePreview.value = null;
  }
}

async function handleSendFile() {
  if (!pendingFile.value || uploading.value) return;
  const result = await uploadChatFile(pendingFile.value);
  if (!result) {
    toast.add({
      severity: "error",
      summary: "Gửi file thất bại",
      detail: "Vui lòng thử lại.",
      life: 3000,
    });
    return;
  }
  emit(
    "sendFile",
    result.fileUrl,
    resolveMessageType(pendingFile.value),
    result.fileName,
    result.fileSize,
    replyTarget.value?.id ?? null,
  );
  clearPendingFile();
  replyTarget.value = null;
}

function clearPendingFile() {
  pendingFile.value = null;
  pendingFilePreview.value = null;
}

function onScroll(e: Event) {
  const el = e.target as HTMLElement;
  if (el.scrollTop < 60 && !props.loadingMore) emit("loadMore");
}

function jumpToMessage(messageId: number) {
  const container = messagesContainerRef.value;
  if (!container) return;

  const target = container.querySelector<HTMLElement>(
    `[data-chat-message-id="${messageId}"]`,
  );

  if (!target) {
    toast.add({
      severity: "info",
      summary: "Chưa tải tin nhắn gốc",
      detail: "Kéo lên để tải thêm rồi bấm lại vào phần trả lời.",
      life: 2500,
    });
    return;
  }

  target.scrollIntoView({ behavior: "smooth", block: "center" });
  highlightedMessageId.value = messageId;
  window.setTimeout(() => {
    if (highlightedMessageId.value === messageId)
      highlightedMessageId.value = null;
  }, 1500);
}

// ── Helpers ──────────────────────────────────────────────────────
function isImageFile(f: File) {
  return f.type.startsWith("image/");
}
function resolveMessageType(f: File): "IMAGE" | "FILE" | "VIDEO" | "AUDIO" {
  if (f.type.startsWith("image/")) return "IMAGE";
  if (f.type.startsWith("video/")) return "VIDEO";
  if (f.type.startsWith("audio/")) return "AUDIO";
  return "FILE";
}
function fileExtension(name: string) {
  return name.split(".").pop()?.substring(0, 4) ?? "file";
}
function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function previewMessage(message: ChatMessage | null) {
  if (!message) return "";
  if (message.isRecalled) return "Tin nhắn đã được thu hồi";
  if (message.type === "IMAGE") return "Đã gửi ảnh";
  if (message.type === "FILE") return message.fileName ?? "File";
  if (message.type === "VIDEO") return "Đã gửi video";
  if (message.type === "AUDIO") return "Đã gửi audio";
  return message.content ?? "";
}

// ── Expose ───────────────────────────────────────────────────────
function scrollToBottom(smooth = false) {
  const el = messagesContainerRef.value;
  if (!el) return;
  el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
}

function scrollToMessage(messageId: number) {
  const el = messagesContainerRef.value;
  if (!el) return;

  const doScroll = () => {
    const target = el.querySelector<HTMLElement>(
      `[data-chat-message-id="${messageId}"]`,
    );
    if (!target) {
      toast.add({
        severity: "info",
        summary: "Chưa tải tin nhắn gốc",
        detail: "Kéo lên để tải thêm rồi bấm lại.",
        life: 2500,
      });
      return;
    }

    // Tính vị trí scroll thủ công để tránh bị che bởi sticky header/footer
    const containerRect = el.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const offset =
      targetRect.top -
      containerRect.top -
      el.clientHeight / 2 +
      target.offsetHeight / 2;
    el.scrollBy({ top: offset, behavior: "smooth" });

    highlightedMessageId.value = messageId;
    window.setTimeout(() => {
      if (highlightedMessageId.value === messageId)
        highlightedMessageId.value = null;
    }, 1800);
  };

  // Đợi 1 tick để layout ổn định (panel vẫn mở, không cần chờ transition)
  nextTick(doScroll);
}

function preserveScrollAfterPrepend(prevScrollHeight: number) {
  const el = messagesContainerRef.value;
  if (!el) return;
  el.scrollTop = el.scrollHeight - prevScrollHeight;
}
function getScrollHeight() {
  return messagesContainerRef.value?.scrollHeight ?? 0;
}
defineExpose({
  scrollToBottom,
  scrollToMessage,
  preserveScrollAfterPrepend,
  getScrollHeight,
});
</script>
