<template>
  <div class="flex flex-col h-full bg-fd-surface">
    <!-- Header -->
    <div
      class="flex items-center justify-between px-4 h-16 border-b border-fd-border shrink-0"
    >
      <h2 class="fd-serif text-xl text-fd-ink">Tin nhắn</h2>
      <button
        type="button"
        class="fd-icon-btn fd-icon-btn--outlined"
        aria-label="Cuộc trò chuyện mới"
        aria-haspopup="true"
        aria-controls="chat_new_menu"
        v-tooltip.bottom="'Cuộc trò chuyện mới'"
        @click="newMenu?.toggle($event)"
      >
        <i class="pi pi-pen-to-square" />
      </button>
      <Menu
        id="chat_new_menu"
        ref="newMenu"
        :model="newMenuItems"
        :popup="true"
        class="min-w-[220px]"
      />
    </div>

    <!-- Search -->
    <div class="px-4 pt-3 pb-2 shrink-0">
      <div class="fd-search !h-9 !bg-fd-subtle !border-transparent focus-within:!border-fd-primary focus-within:!bg-fd-surface">
        <i
          class="pi shrink-0 text-xs"
          :class="searching ? 'pi-spin pi-spinner' : 'pi-search'"
          aria-hidden="true"
        />
        <input
          v-model="search"
          placeholder="Tìm kiếm…"
          aria-label="Tìm cuộc trò chuyện"
          class="!text-13"
        />
        <button
          v-if="search"
          type="button"
          class="shrink-0 bg-transparent border-0 cursor-pointer text-fd-muted hover:text-fd-ink"
          aria-label="Xoá tìm kiếm"
          @click="search = ''"
        >
          <i class="pi pi-times text-[11px]" />
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="px-4 pb-2 shrink-0">
      <div class="grid grid-cols-2 p-1 rounded-fd-md bg-fd-subtle" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'chat'"
          class="h-8 text-13 font-medium rounded-[7px] border-0 cursor-pointer transition-colors duration-fast"
          :class="
            activeTab === 'chat'
              ? 'bg-fd-surface text-fd-ink shadow-fd-sm'
              : 'bg-transparent text-fd-muted hover:text-fd-ink'
          "
          @click="activeTab = 'chat'"
        >
          Trò chuyện
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'group'"
          class="h-8 text-13 font-medium rounded-[7px] border-0 cursor-pointer transition-colors duration-fast"
          :class="
            activeTab === 'group'
              ? 'bg-fd-surface text-fd-ink shadow-fd-sm'
              : 'bg-transparent text-fd-muted hover:text-fd-ink'
          "
          @click="activeTab = 'group'"
        >
          Nhóm
        </button>
      </div>
    </div>

    <!-- Room list -->
    <div
      class="flex-1 overflow-y-auto chat-room-list-scroll px-2 pb-2"
      role="list"
      @scroll="onListScroll"
    >
      <div
        v-for="room in filteredRooms"
        :key="room.id"
        role="listitem"
        tabindex="0"
        class="group relative flex items-center gap-3 px-3 py-2.5 rounded-fd-md cursor-pointer transition-colors duration-fast mb-0.5 outline-none focus-visible:ring-2 focus-visible:ring-fd-primary"
        :class="
          room.id === chatStore.activeRoomId
            ? 'bg-fd-primary-soft/70'
            : 'hover:bg-fd-subtle'
        "
        :aria-current="room.id === chatStore.activeRoomId ? 'true' : undefined"
        @click="$emit('selectRoom', room.id)"
        @keydown.enter="$emit('selectRoom', room.id)"
      >
        <!-- Avatar -->
        <div class="relative shrink-0">
          <span class="fd-avatar !w-11 !h-11 !text-[15px]">
            <img v-if="room.avatarUrl" :src="room.avatarUrl" :alt="room.name" />
            <template v-else>{{ room.avatarInitial }}</template>
          </span>
          <span
            v-if="isRoomOnline(room)"
            class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-fd-success border-2 border-fd-surface"
            aria-label="Trực tuyến"
          />
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1">
            <div class="flex items-center gap-1.5 min-w-0">
              <i
                v-if="room.isPinned"
                class="pi pi-thumbtack shrink-0 text-[10px] text-fd-champagne-ink"
                aria-label="Đã ghim"
              />
              <span
                class="text-sm text-fd-ink truncate"
                :class="hasUnread(room) ? 'font-semibold' : 'font-medium'"
                >{{ room.name }}</span
              >
              <i
                v-if="room.isMuted"
                class="pi pi-bell-slash shrink-0 text-[10px] text-fd-muted"
                aria-label="Đã tắt thông báo"
              />
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button
                type="button"
                class="hidden group-hover:flex group-focus-within:flex w-6 h-6 items-center justify-center rounded-full border-0 bg-transparent cursor-pointer text-fd-muted hover:bg-fd-surface hover:text-fd-ink transition-colors"
                aria-label="Tuỳ chọn cuộc trò chuyện"
                @click.stop="toggleRoomMenu($event, room)"
              >
                <i class="pi pi-ellipsis-h text-xs" />
              </button>
              <span
                class="text-[11px] fd-num"
                :class="hasUnread(room) ? 'text-fd-primary font-semibold' : 'text-fd-muted'"
                >{{ formatChatTime(room.lastMessageAt) }}</span
              >
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 mt-0.5">
            <span
              class="text-xs truncate"
              :class="hasUnread(room) ? 'text-fd-ink font-medium' : 'text-fd-muted'"
            >
              {{ room.lastMessageSenderName ? `${room.lastMessageSenderName}: ` : "" }}{{ formatLastMessage(room.lastMessage) }}
            </span>
            <span
              v-if="room.unreadCount > 0"
              class="shrink-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[10px] font-semibold fd-num"
              :class="
                room.isMuted
                  ? 'bg-fd-sunken text-fd-ink-2'
                  : 'bg-fd-danger text-fd-surface'
              "
              :aria-label="`${room.unreadCount} tin chưa đọc`"
              >{{ room.unreadCount > 99 ? "99+" : room.unreadCount }}</span
            >
          </div>
        </div>
      </div>

      <!-- Tải thêm -->
      <div v-if="hasMore" class="py-3 text-center">
        <i v-if="loadingMore" class="pi pi-spin pi-spinner text-fd-muted text-13" />
        <Button
          v-else
          label="Tải thêm"
          text
          size="small"
          severity="secondary"
          @click="$emit('loadMore')"
        />
      </div>

      <!-- Empty -->
      <AppEmptyState
        v-if="filteredRooms.length === 0"
        icon="pi pi-comments"
        :message="search ? 'Không tìm thấy kết quả' : 'Chưa có cuộc trò chuyện'"
        :description="search ? 'Thử từ khoá khác.' : 'Bắt đầu nhắn tin với đồng nghiệp của bạn.'"
      />
    </div>
    <Menu ref="roomMenu" :model="roomMenuItems" :popup="true" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import Menu from "primevue/menu";
import type { ChatRoom } from "~/types/chat";
import { formatChatTime } from "~/utils/chatFormat";

const props = defineProps<{
  rooms: ChatRoom[];
  /** Đang gọi API search (hiển thị loading). */
  searching?: boolean;
  /** Email các user đang online (để hiện chấm xanh cho DIRECT). */
  onlineEmails?: Set<string>;
  /** Còn conversation chưa tải. */
  hasMore?: boolean;
  loadingMore?: boolean;
}>();

const emit = defineEmits<{
  (e: "selectRoom", id: number): void;
  (e: "openNewDirect"): void;
  (e: "openCreateGroup"): void;
  (e: "togglePin", id: number): void;
  (e: "toggleMute", id: number): void;
  /** Tìm conversation theo từ khóa (gọi backend). Truyền rỗng để clear. */
  (e: "search", keyword: string): void;
  /** Cuộn tới cuối danh sách → tải trang tiếp theo. */
  (e: "loadMore"): void;
}>();

/** Có tin chưa đọc (room đang mở thì coi như đã đọc). */
function hasUnread(room: ChatRoom): boolean {
  return room.unreadCount > 0 && room.id !== chatStore.activeRoomId;
}

function isRoomOnline(room: ChatRoom): boolean {
  return (
    room.type === "DIRECT" &&
    !!room.otherUserEmail &&
    !!props.onlineEmails?.has(room.otherUserEmail)
  );
}

function onListScroll(event: Event) {
  const el = event.target as HTMLElement;
  if (props.hasMore && !props.loadingMore && el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
    emit("loadMore");
  }
}

const chatStore = useChatStore();
const search = ref("");
const activeTab = ref<"chat" | "group">("chat");
const roomMenu = ref();
const newMenu = ref();
const newMenuItems = [
  {
    label: "Nhắn tin riêng",
    icon: "pi pi-user",
    command: () => emit("openNewDirect"),
  },
  {
    label: "Tạo nhóm",
    icon: "pi pi-users",
    command: () => emit("openCreateGroup"),
  },
];
const selectedRoom = ref<ChatRoom | null>(null);

// Debounce search 300ms rồi emit cho parent gọi API
let searchTimer: ReturnType<typeof setTimeout> | null = null;
watch(search, (val) => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    emit("search", val.trim());
  }, 300);
});

function formatLastMessage(msg: string | null | undefined): string {
  if (!msg) return "Chưa có tin nhắn";
  if (msg.startsWith("https://") || msg.startsWith("http://")) {
    const lower = msg.toLowerCase();
    if (/\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/.test(lower))
      return "🖼️ Đã gửi ảnh";
    if (/\.(mp4|webm|mov)(\?|$)/.test(lower)) return "🎥 Đã gửi video";
    if (/\.(mp3|ogg|wav|m4a)(\?|$)/.test(lower)) return "🎵 Đã gửi audio";
    return "📎 Đã gửi file";
  }
  return msg;
}

const roomMenuItems = computed(() => {
  const room = selectedRoom.value;
  if (!room) return [];
  return [
    {
      label: room.isPinned ? "Bỏ ghim" : "Ghim",
      icon: room.isPinned
        ? "pi pi-eraser"
        : "pi pi-thumbtack",
      command: () => emit("togglePin", room.id),
    },
    {
      label: room.isMuted ? "Bật thông báo" : "Tắt thông báo",
      icon: room.isMuted ? "pi pi-bell" : "pi pi-bell-slash",
      command: () => emit("toggleMute", room.id),
    },
  ];
});

function toggleRoomMenu(event: Event, room: ChatRoom) {
  selectedRoom.value = room;
  roomMenu.value?.toggle(event);
}

// Hiển thị theo tab (chat = tất cả, group = chỉ GROUP).
// Việc filter theo keyword đã làm ở backend qua API searchRooms.
const filteredRooms = computed(() => {
  if (activeTab.value === "group")
    return props.rooms.filter((r) => r.type === "GROUP");
  return props.rooms;
});
</script>
