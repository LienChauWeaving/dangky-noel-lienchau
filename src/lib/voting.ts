import { getSupabaseClient } from "@/lib/supabase";

export interface VoteAct {
  id: number;
  kind: string;
  name: string;
  by: string;
}

// Thêm/bớt tiết mục thì phải sửa cả số 5 trong supabase/migration_binh_chon.sql
export const VOTE_ACTS: VoteAct[] = [
  { id: 1, kind: "Nhảy Zumba", name: "Christmas Salsa Latina", by: "Tập thể Bấm Đầu" },
  {
    id: 2,
    kind: "Đàn và hát",
    name: "Hát mừng Giáng sinh",
    by: "Hát: Thanh Tâm (Phòng Nhân sự). Đàn: Lô Trưởng (Phòng Kế hoạch sản xuất)",
  },
  { id: 3, kind: "Lô tô", name: "Lô tô mừng Giáng sinh", by: "Tập thể Liên Châu" },
  {
    id: 4,
    kind: "Hát song ca",
    name: "Gặp nhau giữa rừng mơ",
    by: "Hồng Uyên và Kim Uyên, Bộ phận Máy mâm",
  },
  { id: 5, kind: "Đồng diễn", name: "Taekwondo", by: "Phòng Quản lý Chất lượng" },
];

export const VOTE_TITLE = "Vũ điệu Giáng sinh";
export const VOTE_EVENT =
  "Gala Dinner 2026, Công ty Cổ phần Sản xuất Dệt Liên Châu";

export interface VoteState {
  phase: "waiting" | "open" | "closed";
  revealed: boolean;
  /** null khi không mở; thiếu hẳn khi Supabase chưa chạy bản SQL có hẹn giờ */
  secondsLeft?: number | null;
  round: number;
  total: number;
  myVote: number | null;
  counts: Record<string, number> | null;
}

export type VoteAdminAction = "open" | "close" | "reveal" | "hide" | "new_round";

export class VoteError extends Error {
  constructor(
    message: string,
    readonly kind: "network" | "wrong_code" | "rejected"
  ) {
    super(message);
  }
}

async function rpc(fn: string, args: Record<string, unknown>): Promise<VoteState> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new VoteError("Chưa kết nối Supabase.", "rejected");
  const { data, error } = await supabase.rpc(fn, args);
  if (!error) return data as VoteState;
  if (error.code === "28000") throw new VoteError(error.message, "wrong_code");
  if (error.code === "P0001") throw new VoteError(error.message, "rejected");
  if (error.code === "PGRST202") {
    throw new VoteError("Chưa chạy file migration_binh_chon.sql trong Supabase.", "rejected");
  }
  throw new VoteError("Mất kết nối. Hãy kiểm tra mạng rồi thử lại.", "network");
}

export const fetchVoteState = (device: string | null) =>
  rpc("vote_state", { p_device: device });
export const castVote = (device: string, act: number) =>
  rpc("cast_vote", { p_device: device, p_act: act });
export const voteAdmin = (code: string, action: VoteAdminAction | null = null) =>
  rpc("vote_admin", { p_code: code, p_action: action });

const DEVICE_KEY = "lienchau_vote_device";

// crypto.randomUUID không có trên iOS cũ
function newUuid(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/** Mã ẩn danh của điện thoại này; null nếu trình duyệt chặn lưu trữ. */
export function getDeviceId(): string | null {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = newUuid();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** Gọi lặp lại, chờ lần trước xong mới hẹn lần sau. Trả về hàm dừng. */
export function startPolling(fn: () => Promise<void>, ms: number): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  const loop = async () => {
    // Điện thoại đang tắt màn hình thì không cần hỏi máy chủ
    if (!document.hidden) await fn();
    // Lệch nhịp ngẫu nhiên để hàng trăm máy không gọi cùng lúc
    if (!stopped) timer = setTimeout(loop, ms * (0.8 + Math.random() * 0.4));
  };
  const onVisible = () => {
    if (!document.hidden) {
      clearTimeout(timer);
      loop();
    }
  };
  loop();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export const votePercent = (n: number, total: number) =>
  total ? Math.round((n / total) * 100) : 0;
