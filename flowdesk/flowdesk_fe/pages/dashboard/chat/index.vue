<template>
  <div class="chat-page-root h-full">
    <!-- ── LOADING ─────────────────────────────────────────────── -->
    <div
      v-if="loading"
      class="flex flex-col items-center justify-center gap-3 h-full text-fd-muted"
      role="status"
    >
      <ProgressSpinner class="!w-8 !h-8" stroke-width="3" />
      <span class="text-13">Đang tải cuộc trò chuyện…</span>
    </div>

    <!-- ── MAIN CHAT ────────────────────────────────────────────── -->
    <div
      v-else-if="resolvedWorkspaceId"
      class="relative flex h-full overflow-hidden bg-fd-surface"
    >
      <!-- LEFT: Conversation list -->
      <aside
        class="shrink-0 flex-col w-full md:w-[320px] border-r border-fd-border bg-fd-surface"
        :class="mobilePane === 'list' || !chatStore.activeRoomId ? 'flex' : 'hidden md:flex'"
        aria-label="Danh sách cuộc trò chuyện"
      >
        <!-- Workspace switcher (chỉ hiện nếu có > 1 workspace) -->
        <button
          v-if="availableWorkspaces.length > 1"
          type="button"
          class="flex items-center gap-2.5 w-full px-4 h-12 shrink-0 border-0 border-b border-fd-border bg-fd-surface text-left cursor-pointer hover:bg-fd-subtle transition-colors duration-fast"
          aria-haspopup="true"
          aria-controls="ws_switch_menu"
          @click="toggleWsSwitchMenu"
        >
          <span
            class="flex items-center justify-center w-7 h-7 rounded-fd-sm shrink-0 bg-fd-primary text-fd-on-primary font-serif text-13 font-semibold"
            aria-hidden="true"
          >
            {{ activeWorkspaceName?.charAt(0).toUpperCase() }}
          </span>
          <span class="text-13 font-semibold text-fd-ink truncate flex-1">
            {{ activeWorkspaceName }}
          </span>
          <i class="pi pi-chevron-down text-[10px] text-fd-muted" aria-hidden="true" />
        </button>

        <!-- Workspace switch dropdown -->
        <Menu
          ref="wsSwitchMenu"
          id="ws_switch_menu"
          :model="wsSwitchMenuItems"
          :popup="true"
          class="min-w-[260px]"
        >
          <template #item="{ item }">
            <div
              class="flex cursor-pointer items-center gap-3 rounded-fd-sm px-3 py-2 transition-colors duration-fast hover:bg-fd-subtle"
              :class="{ 'bg-fd-primary-soft/60': item.active }"
              @click="item.command"
            >
              <span
                class="flex items-center justify-center w-8 h-8 rounded-fd-sm shrink-0 bg-fd-primary text-fd-on-primary font-serif text-sm font-semibold"
                aria-hidden="true"
              >
                {{ item.label?.charAt(0).toUpperCase() }}
              </span>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium truncate text-fd-ink">
                  {{ item.label }}
                </p>
                <AppRoleBadge :code="item.roleCode" class="mt-0.5 !h-5 !text-[11px]" />
              </div>
              <i
                v-if="item.active"
                class="pi pi-check text-xs text-fd-primary"
                aria-label="Đang chọn"
              />
            </div>
          </template>
        </Menu>

        <div class="flex-1 min-h-0">
          <ChatRoomList
            :rooms="chatStore.rooms"
            :searching="searchingRooms"
            :online-emails="onlineEmails"
            :has-more="chatStore.hasMoreRooms && !roomSearchKeyword"
            :loading-more="loadingMoreRooms"
            @load-more="loadMoreRooms"
            @select-room="openRoom"
            @open-new-direct="showNewDirect = true"
            @open-create-group="showCreateGroup = true"
            @toggle-pin="handleTogglePin"
            @toggle-mute="handleToggleMute"
            @search="handleSearchRooms"
          />
        </div>
      </aside>

      <!-- CENTER + RIGHT -->
      <div
        class="flex-1 min-w-0 overflow-hidden"
        :class="mobilePane === 'chat' && chatStore.activeRoomId ? 'flex' : 'hidden md:flex'"
      >
        <div class="flex-1 min-w-0 overflow-hidden">
          <div
            v-if="!chatStore.activeRoomId"
            class="flex items-center justify-center h-full bg-fd-bg"
          >
            <AppEmptyState
              icon="pi pi-comments"
              message="Chọn một cuộc trò chuyện"
              description="Chọn từ danh sách bên trái hoặc bắt đầu cuộc trò chuyện mới."
            >
              <div class="flex flex-wrap justify-center gap-2">
                <Button
                  label="Nhắn tin trực tiếp"
                  icon="pi pi-user"
                  severity="secondary"
                  outlined
                  @click="showNewDirect = true"
                />
                <Button
                  label="Tạo nhóm"
                  icon="pi pi-users"
                  @click="showCreateGroup = true"
                />
              </div>
            </AppEmptyState>
          </div>

          <ChatWindow
            v-else-if="chatStore.activeRoom"
            ref="chatWindowRef"
            :room="chatStore.activeRoom"
            :messages="activeRoomMessages"
            :current-user-id="currentUserId"
            :loading-more="loadingMore"
            :info-open="showGroupInfo"
            :search-results="messageSearchResults"
            :searching-messages="searchingMessages"
            :typing-users="activeTypingUsers"
            :read-receipts="activeReadReceipts"
            :is-online="activeDirectOnline"
            :last-seen-at="activeDirectLastSeen"
            @send="handleSend"
            @send-file="handleSendFile"
            @edit-message="handleEditMessage"
            @recall-message="handleRecallMessage"
            @load-more="handleLoadMore"
            @toggle-info="handleToggleInfo"
            @search-messages="handleSearchMessages"
            @jump-to-search-result="handleJumpToSearchResult"
            @typing="handleTyping"
          >
            <template #leading>
              <button
                type="button"
                class="fd-icon-btn md:hidden -ml-2"
                aria-label="Quay lại danh sách"
                @click="mobilePane = 'list'"
              >
                <i class="pi pi-arrow-left" />
              </button>
            </template>
          </ChatWindow>
        </div>

        <!-- Info panel: inline ở desktop, phủ lên ở màn nhỏ -->
        <Transition
          enter-active-class="transition-all duration-base ease-fd"
          leave-active-class="transition-all duration-base ease-fd"
          enter-from-class="translate-x-4 opacity-0"
          leave-to-class="translate-x-4 opacity-0"
        >
          <div
            v-if="showGroupInfo && chatStore.activeRoom"
            class="absolute inset-y-0 right-0 z-20 w-full sm:w-[320px] shadow-fd-lg lg:static lg:shadow-none lg:w-[300px]"
          >
            <ChatGroupInfoPanel
              :room="chatStore.activeRoom"
              :members="groupMembers"
              :member-count="groupMemberCount"
              :shared-media="groupSharedMedia"
              :shared-links="groupSharedLinks"
              :shared-docs="groupSharedDocs"
              :current-user-id="currentUserId"
              :leaving="leavingRoom"
              :updating-avatar="updatingGroupAvatar"
              @rename="handleRenameGroup"
              @remove-member="handleRemoveMember"
              @open-add-member="openAddMemberDialog"
              @update-avatar="handleUpdateGroupAvatar"
              @leave-room="handleLeaveRoom"
              @delete-room="handleDeleteRoom"
              @toggle-mute="handleToggleMute"
            />
          </div>
        </Transition>
      </div>
    </div>

    <!-- ── DIALOGS ──────────────────────────────────────────────── -->
    <ChatNewDirectDialog
      :visible="showNewDirect"
      :members="workspaceMembers"
      :current-user-id="currentUserId"
      @update:visible="showNewDirect = $event"
      @select="startDirect"
    />

    <ChatCreateGroupDialog
      :visible="showCreateGroup"
      :members="workspaceMembers"
      :current-user-id="currentUserId"
      :loading="creatingGroup"
      @update:visible="showCreateGroup = $event"
      @create="handleCreateGroup"
    />

    <ChatAddMemberDialog
      :visible="showAddMember"
      :available-members="membersNotInGroup"
      :loading="addingMember"
      @update:visible="showAddMember = $event"
      @add="handleAddMembers"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import Menu from "primevue/menu";
import { useAuthStore } from "../../../stores/auth";
import { useChatStore } from "../../../stores/chat";
import type {
  ChatLinkItem,
  ChatMessage,
  WorkspaceMember,
  TypingState,
  ReadReceipt,
  WsEvent,
} from "../../../types/chat";

// Type cho ref của ChatWindow
interface ChatWindowExposed {
  scrollToBottom: (smooth?: boolean) => void;
  scrollToMessage: (messageId: number) => void;
  preserveScrollAfterPrepend: (prevHeight: number) => void;
  getScrollHeight: () => number;
}

definePageMeta({ middleware: "auth", layout: "default" });

const api = useApi();
const chatApi = useChatApi();
const authStore = useAuthStore();
const chatStore = useChatStore();
const toast = useAppToast();
const confirm = useAppConfirm();
const {
  connect,
  offConnected,
  releaseRooms,
  onUserEvent: listenUserEvents,
  subscribeRoom,
  unsubscribeRoom,
  sendWsMessage,
  sendWsFile,
  sendWsTyping,
  subscribePresence,
  isConnected,
} = useChat();
const route = useRoute();
const { uploadAvatar } = useFileUpload();

// ── Workspace state ───────────────────────────────────────────────
const loading = ref(true);
const resolvedWorkspaceId = ref<number | null>(null);

interface WorkspaceOption {
  workspaceId: number;
  workspaceName: string;
  roleCode: string;
}
const availableWorkspaces = ref<WorkspaceOption[]>([]);

const activeWorkspaceName = computed(
  () =>
    availableWorkspaces.value.find(
      (w) => w.workspaceId === resolvedWorkspaceId.value,
    )?.workspaceName ?? "",
);

// Workspace switch dropdown
const wsSwitchMenu = ref();

function toggleWsSwitchMenu(event: Event) {
  wsSwitchMenu.value?.toggle(event);
}

const wsSwitchMenuItems = computed(() =>
  availableWorkspaces.value.map((ws) => ({
    label: ws.workspaceName,
    roleCode: ws.roleCode,
    active: ws.workspaceId === resolvedWorkspaceId.value,
    command: () => {
      if (ws.workspaceId !== resolvedWorkspaceId.value) {
        enterWorkspace(ws.workspaceId);
      }
    },
  })),
);

async function resolveWorkspace() {
  if (!authStore.currentUser) await authStore.fetchMe();

  if (authStore.isSuperAdmin) {
    // SUPERADMIN: lấy từ API
    try {
      const res = await api.get("/api/admin/workspaces", {
        params: { limit: 20, page: 1 },
      });
      availableWorkspaces.value = getPageItems(res.data.data).map((w: any) => ({
        workspaceId: w.id,
        workspaceName: w.name,
        roleCode: "SUPER_ADMIN",
      }));
    } catch {
      /* ignore */
    }
  } else {
    // Lấy tất cả workspace của user (cả workspace cha lẫn workspace con)
    availableWorkspaces.value = (authStore.currentUser?.workspaces ?? []).map(
      (w) => ({
        workspaceId: w.workspaceId,
        workspaceName: w.workspaceName,
        roleCode: w.roleCode,
      }),
    );
  }

  if (availableWorkspaces.value.length === 0) {
    // Không có workspace nào
    loading.value = false;
    return;
  }

  // Mặc định vào workspace đầu tiên; nếu mở từ thông báo (?ws=) thì vào workspace đó
  const queryWs = Number(route.query.ws);
  const target =
    availableWorkspaces.value.find((w) => w.workspaceId === queryWs) ??
    availableWorkspaces.value[0];
  await enterWorkspace(target.workspaceId);
  await openRoomFromQuery();
}

async function enterWorkspace(workspaceId: number) {
  loading.value = true;

  // Reset nếu đổi workspace
  if (resolvedWorkspaceId.value !== workspaceId) {
    chatStore.reset();
    // Giữ kết nối chung, chỉ bỏ subscription room/presence của workspace cũ
    releaseRooms();
    onlineEmails.value = new Set();
    lastSeenMap.value = {};
  }

  resolvedWorkspaceId.value = workspaceId;

  await Promise.all([loadRooms(), loadWorkspaceMembers()]);

  // Gọi ngay nếu đã kết nối, và gọi lại mỗi lần reconnect
  connect(onWsConnected);
  loading.value = false;
}

function onWsConnected() {
  subscribeAllRooms();
  loadPresence();
}

// ── Computed ──────────────────────────────────────────────────────
const currentUserId = computed(() => authStore.currentUser?.id ?? 0);

const activeRoomMessages = computed(() => {
  if (!chatStore.activeRoomId) return [];
  return chatStore.roomMessages(chatStore.activeRoomId);
});

const onlineEmails = ref<Set<string>>(new Set());
/** email → thời điểm offline gần nhất (ISO). */
const lastSeenMap = ref<Record<string, string>>({});
/** Workspace tổng của workspace đang xem (chat room thuộc workspace tổng). */
const rootWorkspaceId = ref<number | null>(null);

/** Email người còn lại trong DIRECT đang mở. */
const activeDirectEmail = computed<string | null>(() => {
  const room = chatStore.activeRoom;
  if (room?.type !== "DIRECT") return null;
  if (room.otherUserEmail) return room.otherUserEmail;
  return groupMembers.value.find((m) => m.userId !== currentUserId.value)?.email ?? null;
});
const activeDirectOnline = computed(
  () => !!activeDirectEmail.value && onlineEmails.value.has(activeDirectEmail.value),
);
const activeDirectLastSeen = computed(() =>
  activeDirectEmail.value ? lastSeenMap.value[activeDirectEmail.value] ?? null : null,
);

/** Danh sách người đang nhập trong room hiện tại (không phải mình). */
const activeTypingUsers = computed(() => {
  if (!chatStore.activeRoomId) return [];
  return typingStates.value.get(chatStore.activeRoomId) ?? [];
});

/** Read receipts của room hiện tại. */
const activeReadReceipts = computed(() => {
  if (!chatStore.activeRoomId) return [];
  return readReceipts.value.get(chatStore.activeRoomId) ?? [];
});

const membersNotInGroup = computed<WorkspaceMember[]>(() => {
  const inGroup = new Set(groupMembers.value.map((m) => m.userId));
  return workspaceMembers.value.filter((m) => !inGroup.has(m.userId));
});

// ── Refs ──────────────────────────────────────────────────────────
const chatWindowRef = ref<ChatWindowExposed | null>(null);
const loadingMore = ref(false);
const creatingGroup = ref(false);
const leavingRoom = ref(false);
const addingMember = ref(false);
const updatingGroupAvatar = ref(false);

const showNewDirect = ref(false);
const showCreateGroup = ref(false);
const showGroupInfo = ref(false);
const showAddMember = ref(false);

// ── Search state ──────────────────────────────────────────────────
const searchingRooms = ref(false);
const searchingMessages = ref(false);
const messageSearchResults = ref<ChatMessage[]>([]);

// ── Typing state ──────────────────────────────────────────────────
// Map roomId → danh sách user đang nhập
const typingStates = ref<Map<number, TypingState[]>>(new Map());
const typingTimers = new Map<string, ReturnType<typeof setTimeout>>();

// ── Read receipts ─────────────────────────────────────────────────
// Map roomId → danh sách read receipts
const readReceipts = ref<Map<number, ReadReceipt[]>>(new Map());

const workspaceMembers = ref<WorkspaceMember[]>([]);
const groupMembers = ref<
  {
    userId: number;
    fullName: string;
    email?: string | null;
    avatarInitial?: string | null;
    avatarUrl?: string | null;
    isOwner: boolean;
  }[]
>([]);
const groupMemberCount = ref(0);
const groupSharedMedia = ref<ChatMessage[]>([]);
const groupSharedLinks = ref<ChatLinkItem[]>([]);
const groupSharedDocs = ref<ChatMessage[]>([]);

// ── Helpers ───────────────────────────────────────────────────────
function wsId(): number {
  return resolvedWorkspaceId.value!;
}

// ── Data loading ──────────────────────────────────────────────────
const ROOM_PAGE_SIZE = 20;
const loadingMoreRooms = ref(false);
const roomSearchKeyword = ref("");

/**
 * Tải lại danh sách conversation. Giữ nguyên số lượng đã tải (tối thiểu 1 trang)
 * để refresh không làm mất các trang đã "tải thêm".
 */
async function loadRooms() {
  try {
    const limit = Math.min(100, Math.max(ROOM_PAGE_SIZE, chatStore.rooms.length));
    const { items, total } = await chatApi.getRoomsPage(wsId(), { limit, page: 1 });
    roomSearchKeyword.value = "";
    chatStore.setRooms(items, total);
    subscribeAllRooms();
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không tải được danh sách chat",
      life: 3000,
    });
  }
}

/** Kéo sidebar xuống cuối → tải trang conversation tiếp theo. */
async function loadMoreRooms() {
  if (loadingMoreRooms.value || !chatStore.hasMoreRooms || roomSearchKeyword.value) return;
  loadingMoreRooms.value = true;
  try {
    const page = Math.floor(chatStore.rooms.length / ROOM_PAGE_SIZE) + 1;
    const { items, total } = await chatApi.getRoomsPage(wsId(), {
      limit: ROOM_PAGE_SIZE,
      page,
    });
    chatStore.appendRooms(items, total);
    subscribeAllRooms();
  } catch {
    /* ignore */
  } finally {
    loadingMoreRooms.value = false;
  }
}

/** Mở conversation theo ?room= (khi bấm vào thông báo). */
async function openRoomFromQuery() {
  const roomId = Number(route.query.room);
  if (!roomId) return;
  if (!chatStore.rooms.some((r) => r.id === roomId)) await loadRooms();
  if (chatStore.rooms.some((r) => r.id === roomId)) await openRoom(roomId);
}

/** Cập nhật badge tổng unread trên menu. */
async function refreshGlobalUnread() {
  try {
    chatStore.setGlobalUnread(await chatApi.getUnreadSummary());
  } catch {
    /* ignore */
  }
}

/** Subscribe realtime cho mọi room đang có trong sidebar (bỏ qua room đã subscribe). */
function subscribeAllRooms() {
  if (!isConnected()) return;
  chatStore.rooms.forEach((r: any) => subscribeRoom(r.id, onRealtimeMessage));
}

/** Lấy trạng thái online ban đầu và subscribe kênh presence của workspace. */
async function loadPresence() {
  try {
    const snapshot = await chatApi.getPresence(wsId());
    onlineEmails.value = new Set(snapshot.onlineEmails ?? []);
    lastSeenMap.value = { ...(snapshot.lastSeen ?? {}) };
    rootWorkspaceId.value = snapshot.rootWorkspaceId ?? null;
    if (snapshot.rootWorkspaceId) {
      subscribePresence(snapshot.rootWorkspaceId, onPresenceEvent);
    }
  } catch {
    /* non-critical */
  }
}

/** Event riêng của user: được thêm vào / bị loại khỏi một conversation. */
function onUserEvent(event: any) {
  const roomId = event?.roomId as number | undefined;
  if (!roomId) return;
  if (event.eventType === "ROOM_ADDED") {
    loadRooms();
  } else if (event.eventType === "NEW_MESSAGE") {
    // Room chưa có trong sidebar (ở trang chưa tải) → tải lại để đẩy nó lên đầu
    const sameWorkspace =
      event.workspaceId === wsId() || event.workspaceId === rootWorkspaceId.value;
    if (sameWorkspace && !chatStore.rooms.some((r) => r.id === roomId) && !roomSearchKeyword.value) {
      loadRooms();
    }
  } else if (event.eventType === "ROOM_REMOVED") {
    unsubscribeRoom(roomId);
    chatStore.removeRoom(roomId);
    if (chatStore.activeRoomId === roomId) {
      chatStore.setActiveRoom(null);
      showGroupInfo.value = false;
    }
  }
}

// ── Mark read khi đang mở room ───────────────────────────────────
let markReadTimer: ReturnType<typeof setTimeout> | null = null;

/** Đánh dấu đã đọc room đang mở (debounce để không gọi API liên tục). */
function scheduleMarkRead(roomId: number) {
  if (markReadTimer) clearTimeout(markReadTimer);
  markReadTimer = setTimeout(async () => {
    markReadTimer = null;
    if (chatStore.activeRoomId !== roomId || document.visibilityState !== "visible") return;
    chatStore.clearUnread(roomId);
    try {
      await chatApi.markRead(wsId(), roomId);
      refreshGlobalUnread();
    } catch {
      /* ignore */
    }
  }, 600);
}

/** Quay lại tab → đánh dấu đã đọc các tin đến trong lúc tab bị ẩn. */
function onVisibilityChange() {
  if (document.visibilityState === "visible" && chatStore.activeRoomId) {
    scheduleMarkRead(chatStore.activeRoomId);
  }
}

async function loadWorkspaceMembers() {
  try {
    const res = await api.get(`/api/workspaces/${wsId()}/all-members`, {
      params: { limit: 200, page: 1 },
    });
    workspaceMembers.value = getPageItems(res.data.data).map((m: any) => ({
      userId: m.userId,
      fullName: m.fullName,
      email: m.email,
      avatarUrl: m.avatarUrl,
      roleCode: m.roleCode,
    }));
  } catch {
    /* non-critical */
  }
}

async function loadMessages(roomId: number, isFirst: boolean) {
  try {
    if (!isFirst) loadingMore.value = true;
    // Cursor: lấy tin cũ hơn tin cũ nhất đang có (không bị lệch khi có tin mới)
    const oldestId = isFirst ? null : chatStore.roomMessages(roomId)[0]?.id ?? null;
    const pageData = await chatApi.getMessages(wsId(), roomId, oldestId, 30);
    chatStore.setMessages(roomId, pageData.content ?? [], isFirst);
    chatStore.setHasMore(roomId, !pageData.last);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không tải được tin nhắn",
      life: 3000,
    });
  } finally {
    loadingMore.value = false;
  }
}

async function loadGroupMembers(roomId: number) {
  try {
    const payload = await chatApi.getRoomMembers(wsId(), roomId);
    groupMembers.value = payload.members ?? [];
    groupMemberCount.value = payload.total ?? 0;
    groupSharedMedia.value = payload.media ?? [];
    groupSharedLinks.value = payload.links ?? [];
    groupSharedDocs.value = payload.docs ?? [];
    if (chatStore.activeRoom?.id === roomId) {
      chatStore.updateRoom({
        ...chatStore.activeRoom,
        memberCount: groupMemberCount.value,
      });
    }
  } catch {
    /* ignore */
  }
}

// ── Room actions ──────────────────────────────────────────────────
async function openRoom(roomId: number) {
  // Đóng info panel khi đổi room
  if (chatStore.activeRoomId !== roomId) showGroupInfo.value = false;

  chatStore.setActiveRoom(roomId);
  chatStore.clearUnread(roomId);

  if (isConnected()) subscribeRoom(roomId, onRealtimeMessage);

  if (!chatStore.messages[roomId]) await loadMessages(roomId, true);

  await loadGroupMembers(roomId);
  await loadReadReceipts(roomId);

  try {
    await chatApi.markRead(wsId(), roomId);
    refreshGlobalUnread();
  } catch {
    /* ignore */
  }

  await nextTick();
  chatWindowRef.value?.scrollToBottom();
}

async function handleTogglePin(roomId: number) {
  try {
    const updated = await chatApi.togglePin(wsId(), roomId);
    chatStore.updateRoom(updated);
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể ghim cuộc trò chuyện",
      life: 3000,
    });
  }
}

async function handleToggleMute(roomId: number) {
  try {
    const updated = await chatApi.toggleMute(wsId(), roomId);
    chatStore.updateRoom(updated);
    refreshGlobalUnread();
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể cập nhật thông báo",
      life: 3000,
    });
  }
}

async function handleLoadMore() {
  const roomId = chatStore.activeRoomId;
  if (!roomId || loadingMore.value || !chatStore.hasMore[roomId]) return;
  const prevHeight = chatWindowRef.value?.getScrollHeight() ?? 0;
  await loadMessages(roomId, false);
  await nextTick();
  chatWindowRef.value?.preserveScrollAfterPrepend(prevHeight);
}

function handleSend(content: string, replyToMessageId?: number | null) {
  if (!chatStore.activeRoomId) return;
  sendWsMessage(chatStore.activeRoomId, content, replyToMessageId);
}

function handleTyping(typing: boolean) {
  if (!chatStore.activeRoomId || !authStore.currentUser) return;
  sendWsTyping(chatStore.activeRoomId, typing);
}

function handleSendFile(
  fileUrl: string,
  fileType: "IMAGE" | "FILE" | "VIDEO" | "AUDIO",
  fileName: string,
  fileSize: number,
  replyToMessageId?: number | null,
) {
  if (!chatStore.activeRoomId) return;
  sendWsFile(
    chatStore.activeRoomId,
    fileUrl,
    fileType,
    fileName,
    fileSize,
    replyToMessageId,
  );
}

async function handleEditMessage(messageId: number, content: string) {
  const roomId = chatStore.activeRoomId;
  if (!roomId) return;
  try {
    const updated = await chatApi.editMessage(
      wsId(),
      roomId,
      messageId,
      content,
    );
    chatStore.updateMessage(updated);
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể sửa tin nhắn",
      life: 3000,
    });
  }
}

async function handleRecallMessage(messageId: number) {
  const roomId = chatStore.activeRoomId;
  if (!roomId) return;
  try {
    const updated = await chatApi.recallMessage(wsId(), roomId, messageId);
    chatStore.updateMessage(updated);
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể thu hồi tin nhắn",
      life: 3000,
    });
  }
}

async function handleToggleInfo() {
  const roomId = chatStore.activeRoomId;
  showGroupInfo.value = !showGroupInfo.value;
  if (showGroupInfo.value && roomId) {
    await loadGroupMembers(roomId);
  }
}

async function loadReadReceipts(roomId: number) {
  try {
    const receipts = await chatApi.getReadReceipts(wsId(), roomId);
    readReceipts.value = new Map(readReceipts.value).set(roomId, receipts);
  } catch {
    /* non-critical */
  }
}

function handleTypingEvent(event: WsEvent) {
  const roomId = event.roomId as number;
  const userEmail = event.userEmail as string;
  const userName = event.userName as string;
  const typing = event.typing as boolean;

  const key = `${roomId}-${userEmail}`;

  // Clear timer cũ
  if (typingTimers.has(key)) {
    clearTimeout(typingTimers.get(key)!);
    typingTimers.delete(key);
  }

  const current = typingStates.value.get(roomId) ?? [];

  if (typing) {
    const updated = [
      ...current.filter((t) => t.userEmail !== userEmail),
      { roomId, userEmail, userName, typing: true },
    ];
    typingStates.value = new Map(typingStates.value).set(roomId, updated);

    // Tự xóa sau 4s nếu không có update mới
    const timer = setTimeout(() => {
      const list = typingStates.value.get(roomId) ?? [];
      typingStates.value = new Map(typingStates.value).set(
        roomId,
        list.filter((t) => t.userEmail !== userEmail),
      );
      typingTimers.delete(key);
    }, 4000);
    typingTimers.set(key, timer);
  } else {
    typingStates.value = new Map(typingStates.value).set(
      roomId,
      current.filter((t) => t.userEmail !== userEmail),
    );
  }
}

function onPresenceEvent(event: any) {
  if (event?.eventType !== "PRESENCE" || !event.email) return;
  const next = new Set(onlineEmails.value);
  if (event.online) next.add(event.email);
  else next.delete(event.email);
  onlineEmails.value = next;
  if (!event.online && event.at) {
    lastSeenMap.value = { ...lastSeenMap.value, [event.email]: event.at };
  }
}

function onRealtimeMessage(msg: any) {
  // Phân loại event — có eventType thì là system event, không có là ChatMessage
  if (msg.eventType) {
    const event = msg as WsEvent;
    switch (event.eventType) {
      case "TYPING":
        // Không hiện typing của chính mình
        if (event.userEmail !== authStore.currentUser?.email) {
          handleTypingEvent(event);
        }
        break;

      case "READ_RECEIPT":
        if (event.receipts) {
          readReceipts.value = new Map(readReceipts.value).set(
            event.roomId,
            event.receipts as ReadReceipt[],
          );
        }
        break;

      case "MEMBER_ADDED":
      case "MEMBER_REMOVED":
      case "MEMBER_LEFT":
        if (event.eventType === "MEMBER_REMOVED" && event.targetUserId === currentUserId.value) {
          chatStore.removeRoom(event.roomId);
          if (chatStore.activeRoomId === event.roomId) chatStore.setActiveRoom(null);
        }
        // Reload member list nếu đang mở panel
        if (showGroupInfo.value && chatStore.activeRoomId === event.roomId) {
          loadGroupMembers(event.roomId);
        }
        // Reload rooms để cập nhật sidebar
        loadRooms();
        break;

      case "ROOM_RENAMED":
        {
          const room = chatStore.rooms.find((r) => r.id === event.roomId);
          if (room) chatStore.updateRoom({ ...room, name: event.name });
        }
        break;

      case "AVATAR_UPDATED":
        loadRooms();
        break;

      case "ROOM_DELETED":
        chatStore.removeRoom(event.roomId);
        if (chatStore.activeRoomId === event.roomId) {
          showGroupInfo.value = false;
        }
        break;
    }
    return;
  }

  // Normal message
  chatStore.appendMessage(msg, currentUserId.value);
  if (msg.roomId === chatStore.activeRoomId) {
    nextTick(() => chatWindowRef.value?.scrollToBottom(true));
    // Đang mở room → cập nhật lastReadAt trên server (unread, read receipt)
    if (msg.senderId !== currentUserId.value) scheduleMarkRead(msg.roomId);
  }
}

// ── Search ────────────────────────────────────────────────────────
async function handleSearchRooms(keyword: string) {
  if (!keyword) {
    roomSearchKeyword.value = "";
    // Clear search → tải lại danh sách đầy đủ
    await loadRooms();
    return;
  }
  searchingRooms.value = true;
  try {
    const results = await chatApi.searchRooms(wsId(), keyword);
    roomSearchKeyword.value = keyword;
    chatStore.setRooms(results);
  } catch {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: "Không tìm được cuộc trò chuyện",
      life: 3000,
    });
  } finally {
    searchingRooms.value = false;
  }
}

async function handleSearchMessages(keyword: string) {
  const roomId = chatStore.activeRoomId;
  if (!roomId || !keyword) {
    messageSearchResults.value = [];
    return;
  }
  searchingMessages.value = true;
  try {
    const page = await chatApi.searchMessages(wsId(), roomId, keyword, 0, 20);
    messageSearchResults.value = page.content ?? [];
  } catch {
    messageSearchResults.value = [];
  } finally {
    searchingMessages.value = false;
  }
}

async function handleJumpToSearchResult(messageId: number) {
  const roomId = chatStore.activeRoomId;
  if (!roomId) return;

  // Nếu message đã có trong store, scroll ngay (đợi nextTick cho DOM)
  const alreadyLoaded = chatStore
    .roomMessages(roomId)
    .find((m) => m.id === messageId);
  if (alreadyLoaded) {
    await nextTick();
    chatWindowRef.value?.scrollToMessage?.(messageId);
    return;
  }

  // Load thêm các page cũ hơn cho tới khi tìm thấy hoặc hết
  toast.add({
    severity: "info",
    summary: "Đang tải tin nhắn...",
    life: 1500,
  });

  while (chatStore.hasMore[roomId]) {
    await loadMessages(roomId, false);
    if (chatStore.roomMessages(roomId).find((m) => m.id === messageId)) {
      await nextTick();
      chatWindowRef.value?.scrollToMessage?.(messageId);
      return;
    }
  }

  toast.add({
    severity: "warn",
    summary: "Không tìm thấy",
    detail: "Tin nhắn có thể đã bị xóa.",
    life: 2500,
  });
}

// ── Direct chat ───────────────────────────────────────────────────
async function startDirect(targetUserId: number) {
  try {
    const room = await chatApi.openDirect(wsId(), targetUserId);
    if (!chatStore.rooms.find((r: any) => r.id === room.id))
      chatStore.prependRoom(room);
    await openRoom(room.id);
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể mở chat",
      life: 3000,
    });
  }
}

// ── Create group ──────────────────────────────────────────────────
async function handleCreateGroup(payload: {
  name: string;
  avatarUrl?: string | null;
  memberIds: number[];
}) {
  creatingGroup.value = true;
  try {
    const room = await chatApi.createGroup(wsId(), payload);
    chatStore.prependRoom(room);
    showCreateGroup.value = false;
    await openRoom(room.id);
    toast.add({
      severity: "success",
      summary: "Đã tạo nhóm",
      detail: room.name,
      life: 3000,
    });
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể tạo nhóm",
      life: 3000,
    });
  } finally {
    creatingGroup.value = false;
  }
}

// ── Group management ──────────────────────────────────────────────
async function handleRenameGroup(newName: string) {
  if (!chatStore.activeRoomId) return;
  try {
    const updated = await chatApi.renameGroup(
      wsId(),
      chatStore.activeRoomId,
      newName,
    );
    chatStore.updateRoom(updated);
    toast.add({ severity: "success", summary: "Đã đổi tên nhóm", life: 2000 });
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể đổi tên",
      life: 3000,
    });
  }
}

async function handleUpdateGroupAvatar(file: File) {
  if (!chatStore.activeRoomId) return;
  updatingGroupAvatar.value = true;
  try {
    const uploaded = await uploadAvatar(file);
    if (!uploaded?.fileUrl) {
      throw new Error("Upload failed");
    }
    const updated = await chatApi.updateGroupAvatar(
      wsId(),
      chatStore.activeRoomId,
      uploaded.fileUrl,
    );
    chatStore.updateRoom(updated);
    toast.add({
      severity: "success",
      summary: "Đã cập nhật ảnh nhóm",
      life: 2000,
    });
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể cập nhật ảnh nhóm",
      life: 3000,
    });
  } finally {
    updatingGroupAvatar.value = false;
  }
}

async function openAddMemberDialog() {
  const roomId = chatStore.activeRoomId;
  if (!roomId) return;
  addingMember.value = true;
  try {
    await Promise.all([loadWorkspaceMembers(), loadGroupMembers(roomId)]);
    showAddMember.value = true;
  } finally {
    addingMember.value = false;
  }
}

async function handleAddMembers(userIds: number[]) {
  if (!chatStore.activeRoomId) return;
  addingMember.value = true;
  try {
    await chatApi.addMembers(wsId(), chatStore.activeRoomId, userIds);
    showAddMember.value = false;
    await Promise.all([
      loadWorkspaceMembers(),
      loadGroupMembers(chatStore.activeRoomId),
    ]);
    toast.add({
      severity: "success",
      summary: "Đã thêm thành viên",
      life: 2000,
    });
  } catch (e: any) {
    toast.add({
      severity: "error",
      summary: "Lỗi",
      detail: e.response?.data?.message ?? "Không thể thêm thành viên",
      life: 3000,
    });
  } finally {
    addingMember.value = false;
  }
}

async function handleRemoveMember(targetUserId: number) {
  if (!chatStore.activeRoomId) return;
  const member = groupMembers.value.find((m) => m.userId === targetUserId);
  const snap = chatStore.activeRoomId;
  confirm.require({
    message: `Xóa "${member?.fullName}" khỏi nhóm?`,
    header: "Xác nhận",
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Xóa",
    rejectLabel: "Hủy",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await chatApi.removeMember(wsId(), snap, targetUserId);
        await loadGroupMembers(snap);
        toast.add({
          severity: "success",
          summary: "Đã xóa thành viên",
          life: 2000,
        });
      } catch (e: any) {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: e.response?.data?.message ?? "Không thể xóa",
          life: 3000,
        });
      }
    },
  });
}

async function handleLeaveRoom() {
  if (!chatStore.activeRoomId) return;
  const snap = chatStore.activeRoomId;
  confirm.require({
    message: "Bạn có chắc muốn rời nhóm này?",
    header: "Rời nhóm",
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Rời",
    rejectLabel: "Hủy",
    acceptProps: { severity: "danger" },
    accept: async () => {
      leavingRoom.value = true;
      try {
        await chatApi.leaveRoom(wsId(), snap);
        showGroupInfo.value = false;
        chatStore.removeRoom(snap);
        toast.add({ severity: "info", summary: "Đã rời nhóm", life: 2000 });
      } catch (e: any) {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: e.response?.data?.message ?? "Không thể rời nhóm",
          life: 3000,
        });
      } finally {
        leavingRoom.value = false;
      }
    },
  });
}

async function handleDeleteRoom() {
  if (!chatStore.activeRoomId) return;
  const snap = chatStore.activeRoomId;
  const roomName = chatStore.activeRoom?.name;
  confirm.require({
    message: `Xóa nhóm "${roomName}"? Hành động này không thể hoàn tác.`,
    header: "Xóa nhóm",
    icon: "pi pi-exclamation-triangle",
    acceptLabel: "Xóa",
    rejectLabel: "Hủy",
    acceptProps: { severity: "danger" },
    accept: async () => {
      try {
        await chatApi.deleteRoom(wsId(), snap);
        showGroupInfo.value = false;
        chatStore.removeRoom(snap);
        toast.add({ severity: "success", summary: "Đã xóa nhóm", life: 2000 });
      } catch (e: any) {
        toast.add({
          severity: "error",
          summary: "Lỗi",
          detail: e.response?.data?.message ?? "Không thể xóa nhóm",
          life: 3000,
        });
      }
    },
  });
}

// ── Lifecycle ─────────────────────────────────────────────────────
let offUserEvents: (() => void) | null = null;

onMounted(async () => {
  document.addEventListener("visibilitychange", onVisibilityChange);
  offUserEvents = listenUserEvents(onUserEvent);
  await resolveWorkspace();
});

// Bấm thông báo khi đang ở trang chat → mở room tương ứng
watch(
  () => route.query.room,
  () => {
    if (resolvedWorkspaceId.value) openRoomFromQuery();
  },
);

onUnmounted(() => {
  document.removeEventListener("visibilitychange", onVisibilityChange);
  if (markReadTimer) clearTimeout(markReadTimer);
  // Kết nối dùng chung do layout quản lý → chỉ gỡ phần của trang chat
  offConnected(onWsConnected);
  offUserEvents?.();
  releaseRooms();
  chatStore.setActiveRoom(null);
  // Cleanup typing timers
  typingTimers.forEach((t) => clearTimeout(t));
  typingTimers.clear();
});

// ── Giao diện mobile: hiển thị danh sách hoặc cửa sổ chat (chỉ UI) ──
const mobilePane = ref<"list" | "chat">("list");
watch(
  () => chatStore.activeRoomId,
  (id) => {
    if (id) mobilePane.value = "chat";
  },
);
</script>
