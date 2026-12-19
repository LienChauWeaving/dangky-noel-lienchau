import ExcelJS from "exceljs";
import {
  ACTIVITY_LABELS,
  ActivityType,
  BADMINTON_LABELS,
  HiddenStarCasting,
  HiddenStarScore,
  RegistrationRecord,
  isChristmasDanceDetails,
  isHiddenStarDetails,
} from "@/types/registration";
import { JUDGE_ACCOUNTS } from "@/lib/adminAuth";

const COLUMN_CONFIG = [
  { header: "STT", width: 7 },
  { header: "Hạng mục", width: 18 },
  { header: "Phân loại / Tài năng", width: 20 },
  { header: "Tên đội / Thí sinh", width: 26 },
  { header: "Bộ phận", width: 22 },
  { header: "Đội trưởng", width: 22 },
  { header: "Số TV", width: 9 },
  { header: "Danh sách thành viên", width: 42 },
  { header: "Chi tiết sản phẩm / Tiết mục", width: 46 },
  { header: "Ngày đăng ký", width: 20 },
];

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD1E7DD" } },
  left: { style: "thin", color: { argb: "FFD1E7DD" } },
  bottom: { style: "thin", color: { argb: "FFD1E7DD" } },
  right: { style: "thin", color: { argb: "FFD1E7DD" } },
};

function formatMembersMultiline(r: RegistrationRecord): string {
  return (r.members ?? [])
    .map((m, idx) => {
      const base = m.employee_id ? `[${m.employee_id}] ${m.name}` : m.name;
      const extras: string[] = [];
      if (m.gender) extras.push(m.gender === "nam" ? "Nam" : "Nữ");
      if (m.role)
        extras.push(m.role === "chinh_thuc" ? "Chính thức" : "Dự bị");
      if (m.weight) extras.push(`${m.weight} kg`);
      return `${idx + 1}. ${base}${
        extras.length > 0 ? ` (${extras.join(" • ")})` : ""
      }`;
    })
    .join("\n");
}

function formatDetailsMultiline(r: RegistrationRecord): string {
  if (r.activity_type === "ngoi_sao_bi_an" && isHiddenStarDetails(r.details)) {
    const lines = [
      `Ca làm: ${r.details.shift}`,
      `Tài năng: ${r.details.talent_type}`,
      `Mô tả: ${r.details.description}`,
    ];
    if (r.details.supporters) {
      lines.push(`Người hỗ trợ: ${r.details.supporters}`);
    }
    return lines.join("\n");
  }

  if (
    r.activity_type === "vu_dieu_giang_sinh" &&
    isChristmasDanceDetails(r.details)
  ) {
    return [
      `Thời lượng: ${r.details.duration_minutes} phút`,
      `Số lượng thành viên: ${r.details.member_count} người`,
      `SĐT liên hệ: ${r.details.contact_phone}`,
      `Mức hỗ trợ: ${r.details.support_tier}`,
    ].join("\n");
  }

  if (r.products && r.products.length > 0) {
    return r.products
      .map((p, idx) => `${idx + 1}. ${p.name}: ${p.meaning}`)
      .join("\n");
  }

  if (r.activity_type === "keo_co") {
    const officialWeight = (r.members ?? [])
      .filter((m) => m.role !== "du_bi")
      .reduce((sum, m) => sum + (m.weight ?? 0), 0);
    return `Tổng cân chính thức: ${officialWeight} / 520 kg`;
  }

  return "";
}

function populateSheet(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  title: string,
  records: RegistrationRecord[]
) {
  const safeName = sheetName.slice(0, 31);
  const sheet = workbook.addWorksheet(safeName, {
    views: [{ state: "frozen", ySplit: 4 }],
  });

  sheet.columns = COLUMN_CONFIG.map((c) => ({ width: c.width }));

  // Row 1: Title banner
  sheet.mergeCells("A1:J1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = `LIÊN CHÂU — ${title.toUpperCase()}`;
  titleCell.font = {
    name: "Arial",
    size: 14,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1F7A4C" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(1).height = 32;

  // Row 2: Subtitle summary
  const totalMembers = records.reduce(
    (sum, r) =>
      sum +
      (isChristmasDanceDetails(r.details)
        ? r.details.member_count
        : (r.members?.length ?? 0)),
    0
  );
  sheet.mergeCells("A2:J2");
  const subCell = sheet.getCell("A2");
  subCell.value = `Ngày xuất: ${new Date().toLocaleString("vi-VN")}  •  Tổng số: ${records.length} đội/thí sinh  •  ${totalMembers} thành viên`;
  subCell.font = {
    name: "Arial",
    size: 10,
    italic: true,
    color: { argb: "FF165B38" },
  };
  subCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEAF4EE" },
  };
  subCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(2).height = 22;

  // Row 3: Spacer
  sheet.getRow(3).height = 8;

  // Row 4: Table Header
  const headerRow = sheet.getRow(4);
  headerRow.height = 26;
  COLUMN_CONFIG.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = col.header;
    cell.font = {
      name: "Arial",
      size: 10,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF165B38" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: idx === 0 || idx === 6 ? "center" : "left",
      wrapText: true,
    };
    cell.border = THIN_BORDER;
  });

  // Data rows
  records.forEach((r, rowIdx) => {
    const row = sheet.getRow(rowIdx + 5);
    const membersText = formatMembersMultiline(r);
    const detailsText = formatDetailsMultiline(r);

    const subLabel = r.sub_category
      ? BADMINTON_LABELS[r.sub_category]
      : isHiddenStarDetails(r.details)
        ? r.details.talent_type
        : isChristmasDanceDetails(r.details)
          ? `${r.details.duration_minutes} phút`
          : "—";

    const memberCount = isChristmasDanceDetails(r.details)
      ? r.details.member_count
      : (r.members?.length ?? 0);

    const values = [
      rowIdx + 1,
      ACTIVITY_LABELS[r.activity_type],
      subLabel,
      r.team_name,
      r.department,
      r.captain_name ?? "—",
      memberCount,
      membersText || "—",
      detailsText || "—",
      new Date(r.created_at).toLocaleString("vi-VN"),
    ];

    const isEven = rowIdx % 2 === 1;
    const lineCount = Math.max(
      1,
      membersText.split("\n").length,
      detailsText.split("\n").length
    );
    row.height = Math.max(24, lineCount * 16 + 8);

    values.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val;
      cell.font = {
        name: "Arial",
        size: 10,
        bold: colIdx === 3,
        color: { argb: "FF1E293B" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: isEven ? "FFF6FBF8" : "FFFFFFFF" },
      };
      cell.alignment = {
        vertical: "top",
        horizontal: colIdx === 0 || colIdx === 6 ? "center" : "left",
        wrapText: true,
      };
      cell.border = THIN_BORDER;
    });
  });

  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + records.length, column: COLUMN_CONFIG.length },
  };
}

export async function exportRegistrationsToXlsx(
  records: RegistrationRecord[]
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Lien Chau Noel 2026";
  workbook.created = new Date();

  const distinctActivities = Array.from(
    new Set(records.map((r) => r.activity_type))
  ) as ActivityType[];

  if (distinctActivities.length === 1) {
    const act = distinctActivities[0];
    populateSheet(
      workbook,
      ACTIVITY_LABELS[act],
      `Danh sách ${ACTIVITY_LABELS[act]} — Noel 2026`,
      records
    );
  } else {
    populateSheet(
      workbook,
      "Tổng hợp",
      "Danh sách Chuỗi Hoạt Động Noel 2026",
      records
    );

    for (const act of distinctActivities) {
      const subset = records.filter((r) => r.activity_type === act);
      populateSheet(
        workbook,
        ACTIVITY_LABELS[act],
        `Danh sách ${ACTIVITY_LABELS[act]} — Noel 2026`,
        subset
      );
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `danh-sach-dang-ky-noel-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportHiddenStarScoresToXlsx(
  castings: HiddenStarCasting[],
  scores: HiddenStarScore[],
  options?: {
    title?: string;
    sheetName?: string;
    filenamePrefix?: string;
  }
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Lien Chau Noel 2026";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(
    (options?.sheetName ?? "Tổng hợp điểm Ngôi sao").slice(0, 31),
    {
      views: [{ state: "frozen", ySplit: 4 }],
    }
  );

  const colWidths = [
    7,
    14,
    24,
    18,
    ...JUDGE_ACCOUNTS.map(() => 18),
    14,
    42,
  ];
  sheet.columns = colWidths.map((w) => ({ width: w }));
  const lastColIndex = colWidths.length;

  sheet.mergeCells(1, 1, 1, lastColIndex);
  const titleCell = sheet.getCell("A1");
  titleCell.value =
    options?.title ??
    "LIÊN CHÂU — BẢNG TỔNG HỢP ĐIỂM NGÔI SAO BÍ ẨN (NOEL 2026)";
  titleCell.font = {
    name: "Arial",
    size: 14,
    bold: true,
    color: { argb: "FFFFFFFF" },
  };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1F7A4C" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(1).height = 32;

  sheet.mergeCells(2, 1, 2, lastColIndex);
  const subCell = sheet.getCell("A2");
  subCell.value = `Ngày xuất: ${new Date().toLocaleString("vi-VN")}  •  Tổng số nhân vật/thí sinh: ${castings.length}`;
  subCell.font = {
    name: "Arial",
    size: 10,
    italic: true,
    color: { argb: "FF165B38" },
  };
  subCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEAF4EE" },
  };
  subCell.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(2).height = 22;
  sheet.getRow(3).height = 8;

  const headers = [
    "Hạng",
    "Mã NV ẩn",
    "Họ tên / Tên sân khấu",
    "Bộ phận / Tài năng",
    ...JUDGE_ACCOUNTS.map((j) => j.fullName),
    "TB / 100",
    "Nhận xét của BGK",
  ];

  const headerRow = sheet.getRow(4);
  headerRow.height = 28;
  headers.forEach((h, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = h;
    cell.font = {
      name: "Arial",
      size: 10,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF165B38" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: idx === 0 || idx >= 4 ? "center" : "left",
      wrapText: true,
    };
    cell.border = THIN_BORDER;
  });

  const ranked = castings
    .map((c) => {
      const cScores = scores.filter((s) => s.casting_id === c.id);
      const avg =
        cScores.length > 0
          ? Number(
              (
                cScores.reduce((sum, s) => sum + Number(s.total_score), 0) /
                cScores.length
              ).toFixed(1)
            )
          : 0;
      const avgSkill =
        cScores.length > 0
          ? cScores.reduce((sum, s) => sum + Number(s.score_skill), 0) /
            cScores.length
          : 0;
      const avgCreat =
        cScores.length > 0
          ? cScores.reduce((sum, s) => sum + Number(s.score_creativity), 0) /
            cScores.length
          : 0;
      const avgStage =
        cScores.length > 0
          ? cScores.reduce((sum, s) => sum + Number(s.score_stage), 0) /
            cScores.length
          : 0;
      return { casting: c, cScores, avg, avgSkill, avgCreat, avgStage };
    })
    .sort(
      (a, b) =>
        b.avg - a.avg ||
        b.avgSkill - a.avgSkill ||
        b.avgCreat - a.avgCreat ||
        b.avgStage - a.avgStage
    );

  ranked.forEach((item, idx) => {
    const { casting, cScores, avg } = item;
    const row = sheet.getRow(idx + 5);
    const nameStr = [casting.real_name, casting.stage_name]
      .filter(Boolean)
      .join(" / ");
    const infoStr = [casting.department, casting.talent_type]
      .filter(Boolean)
      .join(" • ");
    const commentsText = cScores
      .filter((s) => s.comment)
      .map((s) => `${s.judge_name}: ${s.comment}`)
      .join("\n");

    const values: (string | number)[] = [
      cScores.length > 0 ? idx + 1 : "—",
      casting.character_code,
      nameStr || "—",
      infoStr || "—",
      ...JUDGE_ACCOUNTS.map((j) => {
        const found = cScores.find((s) => s.judge_username === j.username);
        return found ? Number(found.total_score) : "—";
      }),
      cScores.length > 0 ? avg : "—",
      commentsText || "—",
    ];

    const lines = Math.max(1, commentsText.split("\n").length);
    row.height = Math.max(24, lines * 16 + 8);
    const isEven = idx % 2 === 1;

    const avgColIdx = 4 + JUDGE_ACCOUNTS.length;
    values.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val;
      cell.font = {
        name: "Arial",
        size: 10,
        bold: colIdx === 1 || colIdx === avgColIdx,
        color: { argb: "FF1E293B" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: isEven ? "FFF6FBF8" : "FFFFFFFF" },
      };
      cell.alignment = {
        vertical: "middle",
        horizontal:
          colIdx === 0 || (colIdx >= 4 && colIdx <= avgColIdx)
            ? "center"
            : "left",
        wrapText: true,
      };
      cell.border = THIN_BORDER;
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${options?.filenamePrefix ?? "bang-diem-ngoi-sao-bi-an"}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
