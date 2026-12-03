"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface ActivityRulesBoxProps {
  activity: "cau_long" | "keo_co" | "ngoi_sao_bi_an";
}

export function ActivityRulesBox({ activity }: ActivityRulesBoxProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-emerald-100 bg-[#f6fbf8] text-xs text-slate-700">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left font-semibold text-[#165b38] cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#1f7a4c]" />
          <span>
            {activity === "cau_long"
              ? "Thể lệ & Cơ cấu giải thưởng Cầu Lông (Noel 2026)"
              : activity === "keo_co"
                ? "Thể lệ & Quy định hạng cân Kéo Co (Noel 2026)"
                : "Quy chế Ngôi Sao Bí Ẩn — The Hidden Star (Noel 2026)"}
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-emerald-100 px-4 py-3 space-y-2 leading-relaxed">
          {activity === "cau_long" ? (
            <>
              <p>
                <strong>• Nội dung & Bốc thăm:</strong> Đơn Nam, Đơn Nữ, Đôi
                Nam - Nữ. Bốc thăm ngẫu nhiên (Chẵn đấu Chẵn, Lẻ đấu Lẻ). Thể
                loại dưới 4 cặp sẽ huỷ thi đấu thể loại đó.
              </p>
              <p>
                <strong>• Thể thức:</strong> Vòng bảng 1 set = 15 điểm (cách 2đ
                tối đa 21đ; thắng 3đ, thua 0đ). Nếu ≥ 6 cặp: loại trực tiếp 1
                set 31 điểm. Tứ kết & Chung kết: 3 set thắng 2 (15đ, tối đa
                21đ).
              </p>
              <p>
                <strong>• Giải thưởng:</strong> Đơn Nam / Đơn Nữ (Nhất 400.000đ,
                Nhì 300.000đ, Ba 200.000đ) • Đôi Nam - Nữ (Nhất 600.000đ, Nhì
                400.000đ, Ba 200.000đ).
              </p>
              <p>
                <strong>• Lưu ý:</strong> BTC chuẩn bị sân, cầu và 1 chai nước
                suối/trận; VĐV tự trang bị giày, vợt & trang phục phù hợp.
              </p>
            </>
          ) : activity === "keo_co" ? (
            <>
              <p>
                <strong>• Đội hình bắt buộc:</strong> Thi đấu chính thức{" "}
                <strong>8 VĐV (4 Nam, 4 Nữ)</strong>. Dự bị tuỳ chọn tối đa{" "}
                <strong>7 VĐV</strong> (giữ tỷ lệ nam/nữ cân đối khi thay).
              </p>
              <p>
                <strong>• Hạng cân:</strong> Tổng cân nặng của{" "}
                <strong>8 VĐV chính thức không vượt quá 520 kg</strong> (vượt
                520 kg sẽ bị xử thua / truất quyền).
              </p>
              <p>
                <strong>• Thể thức:</strong> 8 đội bốc thăm chia 4 cặp loại trực
                tiếp, mỗi trận 1 hiệp phân thắng thua.
              </p>
              <p>
                <strong>• Trang phục & An toàn:</strong> Mang giày thể thao bám
                sân (không đi chân đất, dép lê, giày đinh sắt); không đeo găng
                tay/trang sức; không quấn hoặc buộc dây vào người. Chỉ Đội
                trưởng được quyền khiếu nại với Trọng tài/BTC.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>• Đối tượng & Tuyển chọn:</strong> Toàn thể CB-CNV Liên
                Châu (kể cả thử việc). Đăng ký 26/11–04/12, Casting kín 05/12 để
                chọn <strong>05 nhân vật chính (H01–H05)</strong> & tối đa 02 dự
                bị.
              </p>
              <p>
                <strong>• Tiết mục & Bảo mật:</strong> Hát, nhảy/múa, nhạc cụ,
                ảo thuật, hoạt cảnh... (biểu diễn chính 3–4 phút, tối đa 6 phút).
                Giữ kín danh tính đến khoảnh khắc tháo mặt nạ tại Gala 27/12;
                không dùng lửa, pháo, hoá chất, vật sắc nhọn.
              </p>
              <p>
                <strong>• Hỗ trợ & Giải thưởng:</strong> Hỗ trợ trang phục
                700.000đ + tập luyện 500.000đ cho mỗi nhân vật chính. Giải Nhất:
                1.500.000đ • Nhì: 1.000.000đ • Ba: 700.000đ • 02 Khuyến khích:
                200.000đ/giải.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
