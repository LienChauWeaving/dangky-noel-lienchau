import ExcelJS from "exceljs";
import {
  AUTOMATION_DEPARTMENTS,
  AutomationRequest,
  FREQUENCY_LABELS,
  PRIORITY_LABELS,
  REVIEW_STATUS_LABELS,
  STATUS_LABELS,
  calculateMonthlyHours,
} from "@/types/automation";

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD1D5DB" } },
  left: { style: "thin", color: { argb: "FFD1D5DB" } },
  bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
  right: { style: "thin", color: { argb: "FFD1D5DB" } },
};

const COLUMNS = [
  { header: "STT", width: 6 },
  { header: "Tên công việc", width: 32 },
  { header: "Phòng ban", width: 22 },
  { header: "Người đăng ký", width: 20 },
  { header: "Mã NV", width: 12 },
  { header: "File / dữ liệu gốc", width: 44 },
  { header: "File đầu ra mong muốn", width: 44 },
  { header: "Mô tả hiện trạng", width: 42 },
  { header: "Tần suất", width: 18 },
  { header: "Phút / lần", width: 12 },
  { header: "Giờ / tháng", width: 14 },
  { header: "Mức ưu tiên", width: 14 },
  { header: "Đã tự làm chưa?", width: 20 },
  { header: "Ghi chú giải pháp / công cụ", width: 34 },
  { header: "Kết quả xem xét", width: 18 },
  { header: "Người xem xét", width: 18 },
  { header: "Nhận xét ban dự án", width: 30 },
];

function estimateRowHeight(texts: string[]): number {
  let maxLines = 1;
  for (const t of texts) {
    if (!t) continue;
    const explicitLines = t.split("\n");
    let totalLines = 0;
    for (const line of explicitLines) {
      totalLines += Math.max(1, Math.ceil(line.length / 40));
    }
    if (totalLines > maxLines) maxLines = totalLines;
  }
  return Math.max(24, Math.min(260, maxLines * 15 + 10));
}

export async function exportAutomationExcel(
  records: AutomationRequest[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Công ty Dệt Liên Châu";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Danh sách đăng ký", {
    views: [{ state: "frozen", ySplit: 4 }],
  });

  sheet.columns = COLUMNS.map((c) => ({ width: c.width }));

  // Row 1: Title Banner
  sheet.mergeCells("A1:Q1");
  const titleCell = sheet.getCell("A1");
  titleCell.value =
    "CÔNG TY DỆT LIÊN CHÂU — DỰ ÁN CHUYỂN ĐỔI TỰ ĐỘNG HÓA CÔNG VIỆC";
  titleCell.font = {
    name: "Arial",
    size: 14,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF047857" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(1).height = 34;

  // Row 2: Subtitle
  const totalPotentialHours = records.reduce(
    (sum, item) =>
      sum + calculateMonthlyHours(item.frequency, item.minutes_per_run),
    0
  );
  const nowStr = new Date().toLocaleString("vi-VN");
  sheet.mergeCells("A2:Q2");
  const subCell = sheet.getCell("A2");
  subCell.value = `Ngày xuất: ${nowStr}   |   Tổng công việc: ${records.length}   |   Tổng giờ tiết kiệm tiềm năng: ${totalPotentialHours.toFixed(1)} giờ/tháng`;
  subCell.font = {
    name: "Arial",
    size: 10,
    italic: true,
    color: { argb: "FF065F46" },
  };
  subCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFECFDF5" },
  };
  subCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(2).height = 22;

  sheet.getRow(3).height = 8;

  // Row 4: Table Headers
  const headerRow = sheet.getRow(4);
  headerRow.values = COLUMNS.map((c) => c.header);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = {
      name: "Arial",
      size: 10,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF065F46" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };
    cell.border = THIN_BORDER;
  });

  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + records.length, column: COLUMNS.length },
  };

  // Data rows
  records.forEach((item, idx) => {
    const sourceText = item.source_files
      .map(
        (f, i) =>
          `${i + 1}. ${f.file_name} (${f.owner_department})\n   ${f.source_link}`
      )
      .join("\n");

    const outputText = item.output_files
      .map(
        (f, i) =>
          `${i + 1}. ${f.file_name} [${f.format}] → ${f.receiver_department}\n   ${f.sample_link}`
      )
      .join("\n");

    const monthlyHours = Number(
      calculateMonthlyHours(item.frequency, item.minutes_per_run).toFixed(2)
    );

    const rowValues = [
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
    ];

    const row = sheet.addRow(rowValues);
    row.height = estimateRowHeight([
      item.job_name,
      sourceText,
      outputText,
      item.current_description,
      item.solution_notes,
      item.review_comment ?? "",
    ]);

    const bgArgb = idx % 2 === 0 ? "FFFFFFFF" : "FFF8FAFC";

    row.eachCell((cell, colNumber) => {
      cell.font = {
        name: "Arial",
        size: 10,
        color: { argb: "FF1E293B" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bgArgb },
      };
      cell.border = THIN_BORDER;

      if (colNumber === 1 || colNumber === 5 || colNumber === 10 || colNumber === 11 || colNumber === 12 || colNumber === 13 || colNumber === 15) {
        cell.alignment = {
          vertical: "top",
          horizontal: "center",
          wrapText: true,
        };
      } else {
        cell.alignment = {
          vertical: "top",
          horizontal: "left",
          wrapText: true,
        };
      }

      if (colNumber === 11) {
        cell.numFmt = "#,##0.0";
      }
    });

    // Color highlight for Priority (col 12)
    const priorityCell = row.getCell(12);
    if (item.priority === "cao") {
      priorityCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFE4E6" } };
      priorityCell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFBE123C" } };
    } else if (item.priority === "trung_binh") {
      priorityCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
      priorityCell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFB45309" } };
    } else {
      priorityCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
      priorityCell.font = { name: "Arial", size: 10, color: { argb: "FF475569" } };
    }

    // Color highlight for Automation Status (col 13)
    const statusCell = row.getCell(13);
    if (item.automation_status === "da_tu_dong_hoa") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD1FAE5" } };
      statusCell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FF047857" } };
    } else if (item.automation_status === "dang_trien_khai") {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
      statusCell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFB45309" } };
    } else {
      statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
      statusCell.font = { name: "Arial", size: 10, color: { argb: "FF475569" } };
    }
  });

  // Total Row at bottom
  if (records.length > 0) {
    const startDataRow = 5;
    const endDataRow = 4 + records.length;
    const totalRow = sheet.addRow([
      "",
      `TỔNG CỘNG (${records.length} công việc)`,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      { formula: `SUM(K${startDataRow}:K${endDataRow})` },
      "",
      "",
      "",
      "",
      "",
      "",
    ]);
    totalRow.height = 26;
    totalRow.eachCell((cell, colNumber) => {
      cell.font = {
        name: "Arial",
        size: 10,
        bold: true,
        color: { argb: "FF065F46" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFECFDF5" },
      };
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: "middle",
        horizontal: colNumber === 11 ? "center" : "left",
      };
      if (colNumber === 11) {
        cell.numFmt = "#,##0.0";
      }
    });
  }

  // Sheet 2: Department Summary
  const deptSheet = workbook.addWorksheet("Thống kê theo bộ phận");
  const deptCols = [
    { header: "STT", width: 7 },
    { header: "Phòng ban / Bộ phận", width: 30 },
    { header: "Tổng đăng ký", width: 15 },
    { header: "Chưa tự động hóa", width: 18 },
    { header: "Đang triển khai", width: 16 },
    { header: "Đã tự động hóa", width: 18 },
    { header: "Giờ đã tiết kiệm / tháng", width: 22 },
    { header: "Giờ tiềm năng / tháng", width: 22 },
  ];
  deptSheet.columns = deptCols.map((c) => ({ width: c.width }));

  deptSheet.mergeCells("A1:H1");
  const deptTitle = deptSheet.getCell("A1");
  deptTitle.value = "THỐNG KÊ ĐĂNG KÝ TỰ ĐỘNG HÓA THEO BỘ PHẬN";
  deptTitle.font = { name: "Arial", size: 13, bold: true, color: { argb: "FFFFFFFF" } };
  deptTitle.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF047857" } };
  deptTitle.alignment = { vertical: "middle", horizontal: "center" };
  deptSheet.getRow(1).height = 32;

  const deptHeaderRow = deptSheet.getRow(2);
  deptHeaderRow.values = deptCols.map((c) => c.header);
  deptHeaderRow.height = 28;
  deptHeaderRow.eachCell((cell) => {
    cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF065F46" } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = THIN_BORDER;
  });

  const deptMap = new Map<
    string,
    {
      department: string;
      total: number;
      notStarted: number;
      inProgress: number;
      completed: number;
      savedHours: number;
      potentialHours: number;
    }
  >();

  for (const d of AUTOMATION_DEPARTMENTS) {
    deptMap.set(d, {
      department: d,
      total: 0,
      notStarted: 0,
      inProgress: 0,
      completed: 0,
      savedHours: 0,
      potentialHours: 0,
    });
  }

  for (const item of records) {
    const key = item.department?.trim() || "Khác";
    if (!deptMap.has(key)) {
      deptMap.set(key, {
        department: key,
        total: 0,
        notStarted: 0,
        inProgress: 0,
        completed: 0,
        savedHours: 0,
        potentialHours: 0,
      });
    }
    const entry = deptMap.get(key)!;
    const hrs = calculateMonthlyHours(item.frequency, item.minutes_per_run);
    entry.total += 1;
    entry.potentialHours += hrs;
    if (item.automation_status === "da_tu_dong_hoa") {
      entry.completed += 1;
      entry.savedHours += hrs;
    } else if (item.automation_status === "dang_trien_khai") {
      entry.inProgress += 1;
    } else {
      entry.notStarted += 1;
    }
  }

  const deptList = Array.from(deptMap.values()).sort(
    (a, b) => b.total - a.total || a.department.localeCompare(b.department, "vi")
  );

  deptList.forEach((d, idx) => {
    const r = deptSheet.addRow([
      idx + 1,
      d.department,
      d.total,
      d.notStarted,
      d.inProgress,
      d.completed,
      Number(d.savedHours.toFixed(1)),
      Number(d.potentialHours.toFixed(1)),
    ]);
    r.height = 22;
    const bg = idx % 2 === 0 ? "FFFFFFFF" : "FFF8FAFC";
    r.eachCell((cell, col) => {
      cell.font = { name: "Arial", size: 10, color: { argb: "FF1E293B" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: "middle",
        horizontal: col === 2 ? "left" : "center",
      };
      if (col === 7 || col === 8) {
        cell.numFmt = "#,##0.0";
      }
    });
  });

  // Download file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `dang-ky-tu-dong-hoa-lien-chau-${today}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
