"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface ActivityRulesBoxProps {
  activity: "cau_long" | "keo_co";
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
              : "Thể lệ & Quy định hạng cân Kéo Co (Noel 2026)"}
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
          ) : (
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
          )}
        </div>
      )}
    </div>
  );
}
