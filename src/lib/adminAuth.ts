import { ActivityType } from "@/types/registration";

export type AdminRole = "super_admin" | "activity_admin" | "judge";

export interface AdminSession {
  username: string;
  label: string;
  role: AdminRole;
  isSuperAdmin: boolean;
  allowedActivities: ActivityType[];
}

interface AdminAccountConfig extends AdminSession {
  password: string;
}

export interface JudgeInfo {
  username: string;
  fullName: string;
}

export const JUDGE_ACCOUNTS: {
  username: string;
  password: string;
  fullName: string;
}[] = [
  {
    username: "BGK_TRONG",
    password: "BGKTRONG2026",
    fullName: "Lê Đức Trọng",
  },
  {
    username: "BGK_VINH",
    password: "BGKVINH2026",
    fullName: "Hoàng Thế Vinh",
  },
  {
    username: "BGK_NU",
    password: "BGKNU2026",
    fullName: "Nguyễn Thị Nữ",
  },
  {
    username: "BGK_TUYET",
    password: "BGKTUYET2026",
    fullName: "Trần Thị Tuyết",
  },
];

const ADMIN_ACCOUNTS: AdminAccountConfig[] = [
  {
    username: "ADMIN",
    password: "ADMINNOELLC",
    label: "Quản trị toàn hệ thống",
    role: "super_admin",
    isSuperAdmin: true,
    allowedActivities: [
      "da_bong",
      "cau_long",
      "keo_co",
      "creative_lab",
      "ngoi_sao_bi_an",
      "vu_dieu_giang_sinh",
    ],
  },
  {
    username: "ADMINDABONG",
    password: "DABONGNOEL",
    label: "Phụ trách Đá bóng",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["da_bong"],
  },
  {
    username: "ADMINCAULONG",
    password: "CAULONGNOEL",
    label: "Phụ trách Cầu lông",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["cau_long"],
  },
  {
    username: "ADMINKEOCO",
    password: "KEOCONOEL",
    label: "Phụ trách Kéo co",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["keo_co"],
  },
  {
    username: "ADMINCREATIVELAB",
    password: "CREATIVENOEL",
    label: "Phụ trách Creative Lab",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["creative_lab"],
  },
  {
    username: "ADMINNGOISAO",
    password: "NGOISAONOEL",
    label: "Phụ trách Ngôi sao bí ẩn",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["ngoi_sao_bi_an"],
  },
  {
    username: "ADMINVUDIEU",
    password: "VUDIEUNOEL",
    label: "Phụ trách Vũ điệu Giáng Sinh",
    role: "activity_admin",
    isSuperAdmin: false,
    allowedActivities: ["vu_dieu_giang_sinh"],
  },
  ...JUDGE_ACCOUNTS.map((j) => ({
    username: j.username,
    password: j.password,
    label: `Ban Giám Khảo: ${j.fullName}`,
    role: "judge" as AdminRole,
    isSuperAdmin: false,
    allowedActivities: ["ngoi_sao_bi_an"] as ActivityType[],
  })),
];

export function authenticateAdmin(
  usernameInput: string,
  passwordInput: string
): AdminSession | null {
  const normalizedUser = usernameInput.trim().toUpperCase();
  const matched = ADMIN_ACCOUNTS.find(
    (acc) => acc.username === normalizedUser && acc.password === passwordInput
  );
  if (!matched) return null;

  return {
    username: matched.username,
    label: matched.label,
    role: matched.role,
    isSuperAdmin: matched.isSuperAdmin,
    allowedActivities: matched.allowedActivities,
  };
}
