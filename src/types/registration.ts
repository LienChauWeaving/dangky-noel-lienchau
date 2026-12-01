export type CategoryGroup = "hoi_thao" | "creative_lab" | "ngoi_sao_bi_an";

export type ActivityType =
  | "da_bong"
  | "cau_long"
  | "keo_co"
  | "creative_lab"
  | "ngoi_sao_bi_an";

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
  details?: HiddenStarDetails | null;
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
};

export const BADMINTON_LABELS: Record<BadmintonSubCategory, string> = {
  don_nam: "Đơn nam",
  don_nu: "Đơn nữ",
  doi_nam_nu: "Đôi nam nữ",
};
