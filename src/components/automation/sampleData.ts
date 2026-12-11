import {
  AutomationRequest,
  AutomationRequestPayload,
  FREQUENCY_LABELS,
  PRIORITY_LABELS,
  REVIEW_STATUS_LABELS,
  STATUS_LABELS,
  calculateMonthlyHours,
} from "@/types/automation";

export const SAMPLE_AUTOMATION_REQUESTS: AutomationRequestPayload[] = [
  {
    job_name: "Tổng hợp sản lượng dệt cuối ca",
    department: "Dệt Mâm",
    requester_name: "Nguyễn Văn An",
    employee_id: "LC-1042",
    source_files: [
      {
        file_name: "Bao_cao_ca_det_mam.xlsx",
        owner_department: "Dệt Mâm",
        source_link: "\\\\server\\sanxuat\\det-mam\\bao-cao-ca\\",
      },
      {
        file_name: "Danh_muc_ma_hang.xlsx",
        owner_department: "Kế hoạch – Điều độ",
        source_link: "https://docs.google.com/spreadsheets/d/sample-ma-hang",
      },
    ],
    output_files: [
      {
        file_name: "Tong_hop_san_luong_ngay.xlsx",
        format: "Excel",
        receiver_department: "Ban Giám đốc",
        sample_link: "https://docs.google.com/spreadsheets/d/sample-output-1",
      },
    ],
    current_description:
      "Cuối mỗi ca tổ trưởng xuất file từ máy đếm, copy tay từng mã hàng vào file Excel tổng hợp và tính hao hụt thủ công.",
    frequency: "hang_ngay",
    minutes_per_run: 45,
    priority: "cao",
    automation_status: "chua_tu_dong_hoa",
    solution_notes: "Power Query hoặc Python script tự gộp file theo ngày",
    review_status: "da_duyet",
    reviewer_name: "Ban Dự Án CNTT",
    review_comment: "Ưu tiên triển khai đợt 1 vì tiết kiệm nhiều thời gian lặp lại.",
    is_sample: true,
  },
  {
    job_name: "Đối chiếu công nợ & hóa đơn đầu vào",
    department: "Kế toán – Tài chính",
    requester_name: "Trần Thị Bích",
    employee_id: "LC-0518",
    source_files: [
      {
        file_name: "Bang_ke_hoa_don_MISA.xlsx",
        owner_department: "Kế toán – Tài chính",
        source_link: "\\\\server\\ketoan\\hoa-don-dau-vao\\",
      },
    ],
    output_files: [
      {
        file_name: "Bao_cao_lech_cong_no.xlsx",
        format: "Excel",
        receiver_department: "Kế toán – Tài chính",
        sample_link: "\\\\server\\ketoan\\mau-doi-chieu\\cong-no.xlsx",
      },
    ],
    current_description:
      "Tải XML hóa đơn điện tử, dò tay từng số hóa đơn với phiếu nhập kho để tìm dòng chênh lệch.",
    frequency: "hang_tuan",
    minutes_per_run: 120,
    priority: "cao",
    automation_status: "dang_trien_khai",
    solution_notes: "Python đọc XML hóa đơn + đối chiếu tự động với file nhập kho",
    review_status: "da_duyet",
    reviewer_name: "Ban Dự Án CNTT",
    review_comment: "Đang viết script test trên dữ liệu tháng gần nhất.",
    is_sample: true,
  },
  {
    job_name: "Gửi báo cáo tồn kho vải thành phẩm mỗi sáng",
    department: "Kho – Vật tư",
    requester_name: "Lê Hoàng Minh",
    employee_id: "LC-0876",
    source_files: [
      {
        file_name: "Ton_kho_vai_ERP.csv",
        owner_department: "Kho – Vật tư",
        source_link: "\\\\server\\kho\\export\\ton-kho-hang-ngay.csv",
      },
    ],
    output_files: [
      {
        file_name: "Email_tom_tat_ton_kho.html",
        format: "Email",
        receiver_department: "Kinh doanh – Xuất nhập khẩu",
        sample_link: "https://mail.google.com/mail/u/0/#sample",
      },
    ],
    current_description:
      "Mỗi sáng xuất CSV, lọc các mã dưới định mức an toàn, chụp bảng dán vào email gửi kinh doanh.",
    frequency: "hang_ngay",
    minutes_per_run: 25,
    priority: "trung_binh",
    automation_status: "da_tu_dong_hoa",
    solution_notes: "Power Automate tự đọc CSV lúc 7h30 và gửi email HTML",
    review_status: "da_duyet",
    reviewer_name: "Ban Dự Án CNTT",
    review_comment: "Đã vận hành ổn định.",
    is_sample: true,
  },
];

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportAutomationCsv(records: AutomationRequest[]): void {
  const headers = [
    "STT",
    "Tên công việc",
    "Phòng ban",
    "Người đăng ký",
    "Mã nhân viên",
    "File / dữ liệu gốc",
    "File đầu ra mong muốn",
    "Mô tả hiện trạng",
    "Tần suất",
    "Thời gian mỗi lần (phút)",
    "Giờ tiết kiệm / tháng",
    "Mức ưu tiên",
    "Đã tự làm chưa?",
    "Ghi chú giải pháp / công cụ",
    "Kết quả xem xét",
    "Người xem xét",
    "Nhận xét ban dự án",
  ];

  const rows = records.map((item, idx) => {
    const sourceText = item.source_files
      .map(
        (f, i) =>
          `${i + 1}. ${f.file_name} (${f.owner_department}) - ${f.source_link}`
      )
      .join("\n");

    const outputText = item.output_files
      .map(
        (f, i) =>
          `${i + 1}. ${f.file_name} [${f.format}] -> ${f.receiver_department} (${f.sample_link})`
      )
      .join("\n");

    const monthlyHours = calculateMonthlyHours(
      item.frequency,
      item.minutes_per_run
    ).toFixed(2);

    return [
      idx + 1,
      item.job_name,
      item.department,
      item.requester_name,
      item.employee_id,
      sourceText,
      outputText,
      item.current_description,
      FREQUENCY_LABELS[item.frequency],
      item.minutes_per_run,
      monthlyHours,
      PRIORITY_LABELS[item.priority],
      STATUS_LABELS[item.automation_status],
      item.solution_notes,
      REVIEW_STATUS_LABELS[item.review_status],
      item.reviewer_name ?? "",
      item.review_comment ?? "",
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `dang-ky-tu-dong-hoa-lien-chau-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
