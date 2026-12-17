"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  AutomationRequest,
  AutomationStatus,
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

interface AutomationTableProps {
  records: AutomationRequest[];
  isAdmin: boolean;
  onSelectRow: (record: AutomationRequest) => void;
  onEdit: (record: AutomationRequest) => void;
  onDelete: (id: string) => Promise<void>;
  onStatusChange: (id: string, status: AutomationStatus) => Promise<void>;
}

function LinkOrCopyPath({
  link,
  label,
}: {
  link: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  if (isWebUrl(link)) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="inline-flex items-center gap-1 text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900"
        title={link}
      >
        <span className="truncate max-w-[180px]">{label || link}</span>
        <ExternalLink className="h-3 w-3 shrink-0" />
      </a>
    );
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  return (
    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
      <span className="max-w-[170px] truncate" title={link}>
        {link}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="rounded p-0.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800"
        title="Sao chép đường dẫn"
      >
        {copied ? (
          <Check className="h-3 w-3 text-emerald-600" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </span>
  );
}

export function AutomationTable({
  records,
  isAdmin,
  onSelectRow,
  onEdit,
  onDelete,
  onStatusChange,
}: AutomationTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3500);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  const handleDeleteClick = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleInlineStatus = async (id: string, status: AutomationStatus) => {
    setUpdatingStatusId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  if (records.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm font-medium text-slate-600">
          Chưa có công việc nào phù hợp với bộ lọc hiện tại.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Bấm <strong>+ Đăng ký công việc</strong> để thêm công việc mới hoặc dùng nút{" "}
          <strong>Thêm dữ liệu mẫu</strong> để xem thử.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1060px] w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/95 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="px-4 py-3.5">Công việc & Hiện trạng</th>
              <th className="whitespace-nowrap px-3 py-3.5">Phòng ban / Người ĐK</th>
              <th className="px-3 py-3.5">Dữ liệu gốc & Đầu ra</th>
              <th className="whitespace-nowrap px-3 py-3.5">Tần suất & Tiết kiệm</th>
              <th className="whitespace-nowrap px-3 py-3.5">Ưu tiên</th>
              <th className="whitespace-nowrap px-3 py-3.5">Đã tự làm chưa?</th>
              <th className="whitespace-nowrap px-3 py-3.5">Xem xét ban dự án</th>
              {isAdmin && <th className="whitespace-nowrap px-3 py-3.5 text-right">Thao tác</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((item) => {
              const monthlyHours = calculateMonthlyHours(
                item.frequency,
                item.minutes_per_run
              );
              const isConfirming = confirmDeleteId === item.id;

              return (
                <tr
                  key={item.id}
                  onClick={() => onSelectRow(item)}
                  title="Bấm để xem chi tiết đầy đủ"
                  className="cursor-pointer align-top transition hover:bg-emerald-50/45"
                >
                  {/* Job Name + Description + Solution */}
                  <td className="max-w-[280px] px-4 py-3.5">
                    <div className="flex items-start gap-1.5">
                      <span className="font-semibold text-slate-900">
                        {item.job_name}
                      </span>
                      {item.is_sample && (
                        <span className="shrink-0 rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700 border border-purple-200">
                          Mẫu
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {item.current_description}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Giải pháp:</span>{" "}
                      {item.solution_notes}
                    </p>
                  </td>

                  {/* Department + Requester */}
                  <td className="px-3 py-3.5 text-xs">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {item.department}
                    </span>
                    <div className="mt-1.5 font-medium text-slate-800">
                      {item.requester_name}
                    </div>
                    <div className="text-slate-500">Mã NV: {item.employee_id}</div>
                  </td>

                  {/* Source & Output Files */}
                  <td className="max-w-[270px] px-3 py-3.5 text-xs">
                    <div className="space-y-2">
                      <div>
                        <span className="font-semibold text-slate-700">
                          Nguồn ({item.source_files.length}):
                        </span>
                        <ul className="mt-0.5 space-y-1">
                          {item.source_files.map((sf, idx) => (
                            <li key={idx} className="text-slate-600">
                              <div className="font-medium text-slate-800">
                                • {sf.file_name}{" "}
                                <span className="font-normal text-slate-500">
                                  ({sf.owner_department})
                                </span>
                              </div>
                              <div className="pl-2.5">
                                <LinkOrCopyPath link={sf.source_link} />
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <span className="font-semibold text-slate-700">
                          Đầu ra ({item.output_files.length}):
                        </span>
                        <ul className="mt-0.5 space-y-1">
                          {item.output_files.map((of, idx) => (
                            <li key={idx} className="text-slate-600">
                              <div className="font-medium text-slate-800">
                                • {of.file_name}{" "}
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                                  {of.format}
                                </span>{" "}
                                <span className="font-normal text-slate-500">
                                  → {of.receiver_department}
                                </span>
                              </div>
                              <div className="pl-2.5">
                                <LinkOrCopyPath link={of.sample_link} label="File mẫu" />
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </td>

                  {/* Frequency & Monthly Hours */}
                  <td className="whitespace-nowrap px-3 py-3.5 text-xs">
                    <div className="font-medium text-slate-800">
                      {FREQUENCY_LABELS[item.frequency]}
                    </div>
                    <div className="mt-0.5 text-slate-500">
                      {item.minutes_per_run} phút / lần
                    </div>
                    <div className="mt-1.5 inline-block whitespace-nowrap rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {formatHours(monthlyHours)} giờ/tháng
                    </div>
                  </td>

                  {/* Priority */}
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        PRIORITY_BADGE_CLASSES[item.priority]
                      }`}
                    >
                      {PRIORITY_LABELS[item.priority]}
                    </span>
                  </td>

                  {/* Inline Status Selector (Admin) or Read-only Badge (User) */}
                  <td
                    className="whitespace-nowrap px-3 py-3.5"
                    onClick={(e) => {
                      if (isAdmin) e.stopPropagation();
                    }}
                  >
                    {isAdmin ? (
                      <select
                        value={item.automation_status}
                        disabled={updatingStatusId === item.id}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleInlineStatus(
                            item.id,
                            e.target.value as AutomationStatus
                          )
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none transition cursor-pointer ${
                          STATUS_SELECT_CLASSES[item.automation_status]
                        } disabled:opacity-60`}
                      >
                        {(Object.keys(STATUS_LABELS) as AutomationStatus[]).map(
                          (st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-slate-800"
                            >
                              {STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                    ) : (
                      <span
                        className={`inline-block whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          STATUS_SELECT_CLASSES[item.automation_status]
                        }`}
                      >
                        {STATUS_LABELS[item.automation_status]}
                      </span>
                    )}
                  </td>

                  {/* Project Review */}
                  <td className="max-w-[200px] px-3 py-3.5 text-xs">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 font-semibold ${
                        REVIEW_BADGE_CLASSES[item.review_status]
                      }`}
                    >
                      {REVIEW_STATUS_LABELS[item.review_status]}
                    </span>
                    {item.reviewer_name && (
                      <div className="mt-1 font-medium text-slate-700">
                        {item.reviewer_name}
                      </div>
                    )}
                    {item.review_comment && (
                      <p className="mt-0.5 line-clamp-2 text-slate-500">
                        {item.review_comment}
                      </p>
                    )}
                  </td>

                  {/* Actions (Admin only) */}
                  {isAdmin && (
                    <td
                      className="px-3 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(item);
                          }}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                          title="Sửa công việc"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(item.id);
                          }}
                          title={
                            isConfirming
                              ? "Bấm lần nữa để xác nhận xóa"
                              : "Xóa công việc"
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                            isConfirming
                              ? "bg-rose-600 text-white hover:bg-rose-700"
                              : "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          }`}
                        >
                          <Trash2 className="h-4 w-4" />
                          {isConfirming && <span>Xác nhận?</span>}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
