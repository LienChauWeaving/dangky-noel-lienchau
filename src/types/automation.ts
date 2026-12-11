export type AutomationFrequency =
  | "nhieu_lan_ngay"
  | "hang_ngay"
  | "hang_tuan"
  | "hang_thang"
  | "quy_dot";

export type AutomationPriority = "cao" | "trung_binh" | "thap";

export type AutomationStatus =
  | "chua_tu_dong_hoa"
  | "dang_trien_khai"
  | "da_tu_dong_hoa";

export type ReviewStatus =
  | "cho_xem_xet"
  | "da_duyet"
  | "can_bo_sung"
  | "khong_thuc_hien";

export type OutputFormat =
  | "Excel"
  | "Word"
  | "PDF"
  | "CSV"
  | "Dashboard/web"
  | "Email"
  | "Khác";

export interface SourceFileItem {
  file_name: string;
  owner_department: string;
  source_link: string;
}

export interface OutputFileItem {
  file_name: string;
  format: OutputFormat | string;
  receiver_department: string;
  sample_link: string;
}

export interface AutomationRequest {
  id: string;
  job_name: string;
  department: string;
  requester_name: string;
  employee_id: string;
  source_files: SourceFileItem[];
  output_files: OutputFileItem[];
  current_description: string;
  frequency: AutomationFrequency;
  minutes_per_run: number;
  priority: AutomationPriority;
  automation_status: AutomationStatus;
  solution_notes: string;
  review_status: ReviewStatus;
  reviewer_name: string | null;
  review_comment: string | null;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export type AutomationRequestPayload = Omit<
  AutomationRequest,
  "id" | "created_at" | "updated_at"
>;

export const AUTOMATION_DEPARTMENTS = [
  "Dệt Mâm",
  "Dệt Kim",
  "Nhuộm",
  "Silicone",
  "Hoàn Tất",
  "Bấm Đầu – In",
  "Kế hoạch – Điều độ",
  "Kho – Vật tư",
  "QA / QC",
  "Cơ điện – Bảo trì",
  "Kinh doanh – Xuất nhập khẩu",
  "Kế toán – Tài chính",
  "Nhân sự – Hành chính",
  "CNTT",
  "Ban Giám đốc",
  "Khác",
] as const;

export const OUTPUT_FORMATS: OutputFormat[] = [
  "Excel",
  "Word",
  "PDF",
  "CSV",
  "Dashboard/web",
  "Email",
  "Khác",
];

export const FREQUENCY_OPTIONS: {
  value: AutomationFrequency;
  label: string;
  runsPerMonth: number;
}[] = [
  { value: "nhieu_lan_ngay", label: "Nhiều lần mỗi ngày", runsPerMonth: 60 },
  { value: "hang_ngay", label: "Hàng ngày", runsPerMonth: 22 },
  { value: "hang_tuan", label: "Hàng tuần", runsPerMonth: 4 },
  { value: "hang_thang", label: "Hàng tháng", runsPerMonth: 1 },
  { value: "quy_dot", label: "Theo quý / đợt", runsPerMonth: 0.25 },
];

export const FREQUENCY_LABELS: Record<AutomationFrequency, string> = {
  nhieu_lan_ngay: "Nhiều lần mỗi ngày",
  hang_ngay: "Hàng ngày",
  hang_tuan: "Hàng tuần",
  hang_thang: "Hàng tháng",
  quy_dot: "Theo quý / đợt",
};

export const FREQUENCY_MULTIPLIERS: Record<AutomationFrequency, number> = {
  nhieu_lan_ngay: 60,
  hang_ngay: 22,
  hang_tuan: 4,
  hang_thang: 1,
  quy_dot: 0.25,
};

export const PRIORITY_LABELS: Record<AutomationPriority, string> = {
  cao: "Cao",
  trung_binh: "Trung bình",
  thap: "Thấp",
};

export const PRIORITY_BADGE_CLASSES: Record<AutomationPriority, string> = {
  cao: "bg-rose-50 text-rose-700 border-rose-200",
  trung_binh: "bg-amber-50 text-amber-700 border-amber-200",
  thap: "bg-slate-100 text-slate-600 border-slate-200",
};

export const STATUS_LABELS: Record<AutomationStatus, string> = {
  chua_tu_dong_hoa: "Chưa tự động hóa",
  dang_trien_khai: "Đang triển khai",
  da_tu_dong_hoa: "Đã tự động hóa",
};

export const STATUS_SELECT_CLASSES: Record<AutomationStatus, string> = {
  chua_tu_dong_hoa:
    "bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200/70",
  dang_trien_khai:
    "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100/70",
  da_tu_dong_hoa:
    "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/70",
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  cho_xem_xet: "Chờ xem xét",
  da_duyet: "Đã duyệt",
  can_bo_sung: "Cần bổ sung",
  khong_thuc_hien: "Không thực hiện",
};

export const REVIEW_BADGE_CLASSES: Record<ReviewStatus, string> = {
  cho_xem_xet: "bg-slate-100 text-slate-600 border-slate-200",
  da_duyet: "bg-emerald-50 text-emerald-700 border-emerald-200",
  can_bo_sung: "bg-orange-50 text-orange-700 border-orange-200",
  khong_thuc_hien: "bg-rose-50 text-rose-700 border-rose-200",
};

export function calculateMonthlyHours(
  frequency: AutomationFrequency,
  minutesPerRun: number
): number {
  const multiplier = FREQUENCY_MULTIPLIERS[frequency] ?? 0;
  const mins = Number(minutesPerRun) || 0;
  return (multiplier * mins) / 60;
}

export function formatHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return "0";
  return Number(hours.toFixed(1)).toLocaleString("vi-VN");
}

export function isWebUrl(link: string): boolean {
  return /^https?:\/\//i.test(link.trim());
}

/**
 * Chuẩn hóa đường dẫn khi người dùng Copy as path từ Windows (thường có dấu ngoặc kép bao quanh).
 */
export function normalizePastedPath(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return raw;
}

/**
 * Tách tên file từ đường dẫn Windows/UNC hoặc URL nếu hợp lệ.
 */
export function extractFileNameFromPath(rawPath: string): string {
  const cleaned = normalizePastedPath(rawPath).trim();
  if (!cleaned || /^https?:\/\//i.test(cleaned)) {
    return "";
  }
  const withoutTrailingSlash = cleaned.replace(/[\\/]+$/, "");
  const parts = withoutTrailingSlash.split(/[\\/]/);
  const last = parts[parts.length - 1] ?? "";
  // Chỉ tự điền nếu phần cuối trông giống tên file (có dấu chấm mở rộng)
  if (last && /\.[a-z0-9]{1,8}$/i.test(last)) {
    return last;
  }
  return "";
}

/**
 * Tự động đoán định dạng đầu ra dựa trên đuôi file.
 */
export function inferOutputFormatFromFileName(
  fileName: string
): OutputFormat | null {
  const lower = fileName.toLowerCase();
  if (/\.(xlsx|xls|xlsm|xlsb)$/.test(lower)) return "Excel";
  if (/\.(docx|doc)$/.test(lower)) return "Word";
  if (/\.pdf$/.test(lower)) return "PDF";
  if (/\.csv$/.test(lower)) return "CSV";
  if (/\.(html|htm)$/.test(lower)) return "Dashboard/web";
  if (/\.(eml|msg)$/.test(lower)) return "Email";
  return null;
}
