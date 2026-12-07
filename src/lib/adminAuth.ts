import { ActivityType } from "@/types/registration";

export interface AdminSession {
  username: string;
  label: string;
  isSuperAdmin: boolean;
  allowedActivities: ActivityType[];
}

interface AdminAccountConfig extends AdminSession {
  password: string;
}

const ADMIN_ACCOUNTS: AdminAccountConfig[] = [
  {
    username: "ADMIN",
    password: "ADMINNOELLC",
    label: "Quản trị toàn hệ thống",
    isSuperAdmin: true,
    allowedActivities: [
      "da_bong",
      "cau_long",
      "keo_co",
      "creative_lab",
      "ngoi_sao_bi_an",
    ],
  },
  {
    username: "ADMINDABONG",
    password: "DABONGNOEL",
    label: "Phụ trách Đá bóng",
    isSuperAdmin: false,
    allowedActivities: ["da_bong"],
  },
  {
    username: "ADMINCAULONG",
    password: "CAULONGNOEL",
    label: "Phụ trách Cầu lông",
    isSuperAdmin: false,
    allowedActivities: ["cau_long"],
  },
  {
    username: "ADMINKEOCO",
    password: "KEOCONOEL",
    label: "Phụ trách Kéo co",
    isSuperAdmin: false,
    allowedActivities: ["keo_co"],
  },
  {
    username: "ADMINCREATIVELAB",
    password: "CREATIVENOEL",
    label: "Phụ trách Creative Lab",
    isSuperAdmin: false,
    allowedActivities: ["creative_lab"],
  },
  {
    username: "ADMINNGOISAO",
    password: "NGOISAONOEL",
    label: "Phụ trách Ngôi sao bí ẩn",
    isSuperAdmin: false,
    allowedActivities: ["ngoi_sao_bi_an"],
  },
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
    isSuperAdmin: matched.isSuperAdmin,
    allowedActivities: matched.allowedActivities,
  };
}
