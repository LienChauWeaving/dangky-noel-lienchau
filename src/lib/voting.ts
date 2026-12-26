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

const PRIZES = [
  { title: "Giải Nhất", name: "Ngôi sao tỏa sáng" },
  { title: "Giải Nhì", name: "Sắc màu rực rỡ" },
  { title: "Giải Ba", name: "Ánh sáng lung linh" },
  { title: "Giải Khuyến khích", name: "Ngọn lửa đam mê" },
];

/** Từ hạng 4 trở xuống đều là khuyến khích, coi như đồng hạng 4. */
export const LAST_RANK = PRIZES.length;
export const prizeOf = (rank: number) => PRIZES[Math.min(rank, LAST_RANK) - 1];

/** Một bậc trên bục công bố: số thứ tự tiết mục và hạng */
export interface PodiumEntry {
  act: number;
  rank: number;
}

export interface VoteState {
  phase: "waiting" | "open" | "closed";
  revealed: boolean;
  /** null khi không mở; thiếu hẳn khi Supabase chưa chạy bản SQL có hẹn giờ */
  secondsLeft?: number | null;
  round: number;
  /** Tổng số phiếu; mỗi người có thể gửi nhiều phiếu */
  total: number;
  /** Số điện thoại đã bình chọn; thiếu khi Supabase chưa chạy bản SQL chọn nhiều */
  voters?: number;
  myVotes?: number[];
  counts: Record<string, number> | null;
  /** Các hạng đã công bố trên màn hình lớn, từ thấp lên cao; null khi chưa hiện bục */
  podium?: PodiumEntry[] | null;
}

// Đổi điểm tối đa thì sửa cả bảng judge_scores trong supabase/migration_binh_chon.sql
export const JUDGE_CRITERIA = [
  { key: "skill", label: "Kỹ năng và chất lượng biểu diễn", max: 35 },
  { key: "creativity", label: "Sáng tạo và bất ngờ", max: 25 },
  { key: "stage", label: "Làm chủ sân khấu", max: 25 },
  { key: "preparation", label: "Chuẩn bị và phối hợp", max: 15 },
] as const;

export type JudgeScore = Record<(typeof JUDGE_CRITERIA)[number]["key"], number>;

export interface JudgeState {
  name: string;
  /** Chức danh; thiếu khi Supabase chưa chạy bản SQL mới */
  title?: string;
  round: number;
  /** Theo số thứ tự tiết mục; tiết mục chưa chấm thì không có */
  scores: Record<string, JudgeScore>;
}

export interface JudgeResult extends Omit<JudgeState, "round"> {
  code: string;
}

export interface VoteAdminState extends VoteState {
  /** Thiếu hẳn khi Supabase chưa chạy bản SQL có giám khảo */
  judges?: JudgeResult[];
  /** Thứ hạng đã chốt cho bục; thiếu hẳn khi Supabase chưa chạy bản SQL có bục */
  podiumRanking?: PodiumEntry[] | null;
}

export const judgeTotal = (s: JudgeScore) =>
  JUDGE_CRITERIA.reduce((sum, c) => sum + s[c.key], 0);

export type VoteAdminAction = "open" | "close" | "reveal" | "hide" | "new_round";

export class VoteError extends Error {
  constructor(
    message: string,
    readonly kind: "network" | "wrong_code" | "rejected"
  ) {
    super(message);
  }
}

async function rpc<T = VoteState>(fn: string, args: Record<string, unknown>): Promise<T> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new VoteError("Chưa kết nối Supabase.", "rejected");
  const { data, error } = await supabase.rpc(fn, args);
  if (!error) return data as T;
  if (error.code === "28000") throw new VoteError(error.message, "wrong_code");
  if (error.code === "P0001") throw new VoteError(error.message, "rejected");
  if (error.code === "PGRST202") {
    throw new VoteError("Chưa chạy bản mới nhất của file migration_binh_chon.sql trong Supabase.", "rejected");
  }
  throw new VoteError("Mất kết nối. Hãy kiểm tra mạng rồi thử lại.", "network");
}

export const fetchVoteState = (device: string | null) =>
  rpc("vote_state", { p_device: device });
export const castVotes = (device: string, acts: number[]) =>
  rpc("cast_votes", { p_device: device, p_acts: acts });
export const voteAdmin = (code: string, action: VoteAdminAction | null = null) =>
  rpc<VoteAdminState>("vote_admin", { p_code: code, p_action: action });
export const votePodium = (code: string, step: number | null, ranking: PodiumEntry[] | null = null) =>
  rpc<VoteAdminState>("vote_podium", { p_code: code, p_step: step, p_ranking: ranking });
export const fetchJudgeState = (code: string) =>
  rpc<JudgeState>("judge_state", { p_code: code });
export const saveJudgeScore = (code: string, round: number, act: number, s: JudgeScore) =>
  rpc<JudgeState>("judge_score", {
    p_code: code,
    p_round: round,
    p_act: act,
    p_skill: s.skill,
    p_creativity: s.creativity,
    p_stage: s.stage,
    p_preparation: s.preparation,
  });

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
