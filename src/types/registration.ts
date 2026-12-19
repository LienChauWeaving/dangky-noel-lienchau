export type CategoryGroup =
  | "hoi_thao"
  | "creative_lab"
  | "ngoi_sao_bi_an"
  | "vu_dieu_giang_sinh";

export type ActivityType =
  | "da_bong"
  | "cau_long"
  | "keo_co"
  | "creative_lab"
  | "ngoi_sao_bi_an"
  | "vu_dieu_giang_sinh";

export type BadmintonSubCategory = "don_nam" | "don_nu" | "doi_nam_nu";

export type MemberGender = "nam" | "nu";
export type MemberRole = "chinh_thuc" | "du_bi";

export interface MemberItem {
  employee_id?: string;
  name: string;
  weight?: number | null;
  gender?: MemberGender;
  role?: MemberRole;
}

export interface CreativeProduct {
  name: string;
  meaning: string;
}

export interface HiddenStarDetails {
  shift: string;
  talent_type: string;
  description: string;
  supporters?: string | null;
}

export interface ChristmasDanceDetails {
  duration_minutes: number;
  member_count: number;
  contact_phone: string;
  support_tier: string;
}

export function isHiddenStarDetails(
  details: RegistrationRecord["details"]
): details is HiddenStarDetails {
  return Boolean(details && "talent_type" in details);
}

export function isChristmasDanceDetails(
  details: RegistrationRecord["details"]
): details is ChristmasDanceDetails {
  return Boolean(details && "contact_phone" in details);
}

export function getDanceSupportTier(memberCount: number): string {
  if (memberCount <= 3) return "150.000đ (Cá nhân – 3 người)";
  if (memberCount <= 5) return "500.000đ (Nhóm 4–5 người)";
  if (memberCount <= 10) return "700.000đ (Nhóm trên 5 – 10 người)";
  return "1.000.000đ (Nhóm trên 10 người)";
}

export interface ActivitySetting {
  activity_type: ActivityType;
  is_locked: boolean;
  lock_note: string | null;
  updated_by: string | null;
  updated_at: string;
}

export type MatchStatus = "sap_dien_ra" | "dang_dau" | "da_ket_thuc";

export interface MatchSchedule {
  id: string;
  activity_type: "da_bong" | "cau_long" | "keo_co";
  sub_category: string | null;
  round_name: string;
  match_time: string | null;
  team_a_name: string;
  team_a_members: string | null;
  team_b_name: string;
  team_b_members: string | null;
  score_a: string | null;
  score_b: string | null;
  winner: string | null;
  status: MatchStatus;
  note: string | null;
  created_at: string;
}

export const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  sap_dien_ra: "Sắp diễn ra",
  dang_dau: "Đang thi đấu",
  da_ket_thuc: "Đã kết thúc",
};

export type CastingEventType = "ngoi_sao_bi_an" | "vu_dieu_giang_sinh";

export interface HiddenStarCasting {
  id: string;
  event_type?: CastingEventType;
  character_code: string;
  stage_name: string | null;
  real_name: string | null;
  employee_id: string | null;
  department: string | null;
  talent_type: string | null;
  casting_time: string | null;
  assigned_judges: string[];
  hide_real_identity: boolean;
  created_at: string;
}

export interface HiddenStarScore {
  id: string;
  casting_id: string;
  judge_username: string;
  judge_name: string;
  score_skill: number;
  note_skill: string | null;
  score_creativity: number;
  note_creativity: string | null;
  score_stage: number;
  note_stage: string | null;
  score_prep: number;
  note_prep: string | null;
  total_score: number;
  comment: string | null;
  scored_at: string;
}

export interface RegistrationRecord {
  id: string;
  category_group: CategoryGroup;
  activity_type: ActivityType;
  sub_category: BadmintonSubCategory | null;
  team_name: string;
  captain_name: string | null;
  department: string;
  members: MemberItem[];
  products: CreativeProduct[] | null;
  details?: HiddenStarDetails | ChristmasDanceDetails | null;
  created_at: string;
}

export const CREATIVE_LAB_DEPARTMENTS = [
  "Dệt Mâm",
  "Dệt Kim",
  "Nhuộm",
  "Silicone",
  "Hoàn Tất",
  "Bấm Đầu – In",
  "Văn Phòng (Tất cả phòng ban còn lại)",
] as const;

export const HIDDEN_STAR_SHIFTS = [
  "Ca ngày",
  "Ca đêm",
  "Hành chính",
  "Khác",
] as const;

export const HIDDEN_STAR_TALENTS = [
  "Hát",
  "Nhảy / Múa",
  "Biểu diễn nhạc cụ",
  "Ảo thuật",
  "Hoạt cảnh ngắn",
  "Tài năng khác",
] as const;

export const BADMINTON_SUBCATEGORIES: {
  value: BadmintonSubCategory;
  label: string;
  memberCount: number;
}[] = [
  { value: "don_nam", label: "Đơn nam", memberCount: 1 },
  { value: "don_nu", label: "Đơn nữ", memberCount: 1 },
  { value: "doi_nam_nu", label: "Đôi nam nữ", memberCount: 2 },
];

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  da_bong: "Đá bóng",
  cau_long: "Cầu lông",
  keo_co: "Kéo co",
  creative_lab: "Creative Lab",
  ngoi_sao_bi_an: "Ngôi sao bí ẩn",
  vu_dieu_giang_sinh: "Vũ điệu Giáng Sinh",
};

export const BADMINTON_LABELS: Record<BadmintonSubCategory, string> = {
  don_nam: "Đơn nam",
  don_nu: "Đơn nữ",
  doi_nam_nu: "Đôi nam nữ",
};
