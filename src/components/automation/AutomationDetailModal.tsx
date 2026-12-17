"use client";

import { useState } from "react";
import {
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  ExternalLink,
  FileInput,
  FileOutput,
  Pencil,
  Settings2,
  User,
  X,
} from "lucide-react";
import {
  AutomationRequest,
  FREQUENCY_LABELS,
  PRIORITY_BADGE_CLASSES,
  PRIORITY_LABELS,
  REVIEW_BADGE_CLASSES,
  REVIEW_STATUS_LABELS,
  STATUS_LABELS,
  STATUS_SELECT_CLASSES,
  calculateMonthlyHours,
  formatHours,
  isWebUrl,
} from "@/types/automation";

interface AutomationDetailModalProps {
  record: AutomationRequest | null;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (record: AutomationRequest) => void;
}

function DetailLinkOrPath({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  if (isWebUrl(link)) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 break-all text-xs font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900"
      >
        <span>{link}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
      </a>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700">
      <span className="break-all">{link}</span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
        title="Sao chép đường dẫn"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-emerald-600" />
            <span className="text-emerald-700">Đã chép</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Sao chép</span>
          </>
        )}
      </button>
    </div>
  );
}

export function AutomationDetailModal({
  record,
  isAdmin,
  onClose,
  onEdit,
}: AutomationDetailModalProps) {
  if (!record) return null;

  const monthlyHours = calculateMonthlyHours(
    record.frequency,
    record.minutes_per_run
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-[90vw] max-w-[1200px] flex-col overflow-hidden rounded-2xl border border-emerald-200/80 border-t-4 border-t-emerald-600 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-emerald-50/70 via-white to-white px-6 py-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {record.department}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  PRIORITY_BADGE_CLASSES[record.priority]
                }`}
              >
                Ưu tiên: {PRIORITY_LABELS[record.priority]}
              </span>
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                  STATUS_SELECT_CLASSES[record.automation_status]
                }`}
              >
                {STATUS_LABELS[record.automation_status]}
              </span>
              {record.is_sample && (
                <span className="rounded border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700">
                  Dữ liệu mẫu
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {record.job_name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 px-6 py-5">
          {/* Row 1: Requester & Time Metrics */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                <User className="h-3.5 w-3.5 text-emerald-600" />
                <span>Thông tin người đăng ký</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Họ và tên</div>
                  <div className="mt-0.5 font-semibold text-slate-900">
                    {record.requester_name}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Mã số nhân viên</div>
                  <div className="mt-0.5 font-semibold text-slate-900">
                    {record.employee_id}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Phòng ban</div>
                  <div className="mt-0.5 font-medium text-slate-800">
                    {record.department}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Ngày đăng ký</div>
                  <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {new Date(record.created_at).toLocaleString("vi-VN")}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                <span>Tần suất & Thời gian tiết kiệm</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Tần suất</div>
                  <div className="mt-0.5 font-semibold text-slate-900">
                    {FREQUENCY_LABELS[record.frequency]}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Thời gian / lần</div>
                  <div className="mt-0.5 font-semibold text-slate-900">
                    {record.minutes_per_run} phút
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Ước tính / tháng</div>
                  <div className="mt-0.5 inline-block rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                    {formatHours(monthlyHours)} giờ/tháng
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Current Description & Solution */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                <Settings2 className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-bold text-slate-800">
                Mô tả hiện trạng & Giải pháp đề xuất
              </h3>
            </div>
            <div className="space-y-4 text-sm">
              <div>
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Mô tả hiện trạng
                </div>
                <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-800 leading-relaxed">
                  {record.current_description}
                </p>
              </div>
              <div>
                <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ghi chú giải pháp / công cụ
                </div>
                <p className="whitespace-pre-wrap rounded-lg bg-emerald-50/50 p-3 text-slate-800 leading-relaxed">
                  {record.solution_notes}
                </p>
              </div>
            </div>
          </div>

          {/* Row 3: Source Files */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                <FileInput className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-bold text-slate-800">
                File / dữ liệu gốc ({record.source_files.length})
              </h3>
            </div>
            <div className="space-y-2.5">
              {record.source_files.map((sf, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {sf.file_name}
                    </div>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
                      Bộ phận giữ: <strong>{sf.owner_department}</strong>
                    </span>
                  </div>
                  <div className="mt-2">
                    <DetailLinkOrPath link={sf.source_link} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Row 4: Output Files */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                <FileOutput className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-bold text-slate-800">
                File đầu ra mong muốn ({record.output_files.length})
              </h3>
            </div>
            <div className="space-y-2.5">
              {record.output_files.map((of, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                      <span>
                        {idx + 1}. {of.file_name}
                      </span>
                      <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        {of.format}
                      </span>
                    </div>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 border border-slate-200">
                      Bộ phận nhận: <strong>{of.receiver_department}</strong>
                    </span>
                  </div>
                  <div className="mt-2">
                    <DetailLinkOrPath link={of.sample_link} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Row 5: Project Review */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-100/70 p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200 text-slate-600">
                <ClipboardCheck className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-bold text-slate-800">
                Xem xét của ban dự án
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-slate-500">Kết quả xem xét</div>
                <span
                  className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    REVIEW_BADGE_CLASSES[record.review_status]
                  }`}
                >
                  {REVIEW_STATUS_LABELS[record.review_status]}
                </span>
              </div>
              <div>
                <div className="text-xs text-slate-500">Người xem xét</div>
                <div className="mt-1 font-medium text-slate-800">
                  {record.reviewer_name || "Chưa cập nhật"}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-slate-500">Nhận xét</div>
                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-3 text-slate-700 border border-slate-200">
                  {record.review_comment || "Chưa có nhận xét."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-6 py-3.5">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(record);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <Pencil className="h-4 w-4" />
              Chỉnh sửa công việc
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
