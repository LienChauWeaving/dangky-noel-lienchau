"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Plus, X } from "lucide-react";
import {
  AUTOMATION_DEPARTMENTS,
  AutomationFrequency,
  AutomationPriority,
  AutomationRequest,
  AutomationRequestPayload,
  AutomationStatus,
  FREQUENCY_OPTIONS,
  OUTPUT_FORMATS,
  OutputFileItem,
  PRIORITY_LABELS,
  REVIEW_STATUS_LABELS,
  ReviewStatus,
  STATUS_LABELS,
  SourceFileItem,
  calculateMonthlyHours,
  formatHours,
} from "@/types/automation";

interface AutomationFormModalProps {
  isOpen: boolean;
  initialData: AutomationRequest | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: AutomationRequestPayload) => Promise<void>;
}

const emptySourceRow = (): SourceFileItem => ({
  file_name: "",
  owner_department: "",
  source_link: "",
});

const emptyOutputRow = (): OutputFileItem => ({
  file_name: "",
  format: "Excel",
  receiver_department: "",
  sample_link: "",
});

export function AutomationFormModal({
  isOpen,
  initialData,
  isSubmitting,
  onClose,
  onSubmit,
}: AutomationFormModalProps) {
  const [jobName, setJobName] = useState("");
  const [department, setDepartment] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [sourceFiles, setSourceFiles] = useState<SourceFileItem[]>([
    emptySourceRow(),
  ]);
  const [outputFiles, setOutputFiles] = useState<OutputFileItem[]>([
    emptyOutputRow(),
  ]);
  const [currentDescription, setCurrentDescription] = useState("");
  const [frequency, setFrequency] =
    useState<AutomationFrequency>("hang_ngay");
  const [minutesPerRun, setMinutesPerRun] = useState("");
  const [priority, setPriority] = useState<AutomationPriority>("trung_binh");
  const [automationStatus, setAutomationStatus] =
    useState<AutomationStatus>("chua_tu_dong_hoa");
  const [solutionNotes, setSolutionNotes] = useState("");

  // Optional project review section
  const [reviewStatus, setReviewStatus] =
    useState<ReviewStatus>("cho_xem_xet");
  const [reviewerName, setReviewerName] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const [showErrors, setShowErrors] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShowErrors(false);
    setFormError(null);

    if (initialData) {
      setJobName(initialData.job_name);
      setDepartment(initialData.department);
      setRequesterName(initialData.requester_name);
      setEmployeeId(initialData.employee_id);
      setSourceFiles(
        initialData.source_files.length > 0
          ? initialData.source_files.map((f) => ({ ...f }))
          : [emptySourceRow()]
      );
      setOutputFiles(
        initialData.output_files.length > 0
          ? initialData.output_files.map((f) => ({ ...f }))
          : [emptyOutputRow()]
      );
      setCurrentDescription(initialData.current_description);
      setFrequency(initialData.frequency);
      setMinutesPerRun(String(initialData.minutes_per_run));
      setPriority(initialData.priority);
      setAutomationStatus(initialData.automation_status);
      setSolutionNotes(initialData.solution_notes);
      setReviewStatus(initialData.review_status);
      setReviewerName(initialData.reviewer_name ?? "");
      setReviewComment(initialData.review_comment ?? "");
    } else {
      setJobName("");
      setDepartment("");
      setRequesterName("");
      setEmployeeId("");
      setSourceFiles([emptySourceRow()]);
      setOutputFiles([emptyOutputRow()]);
      setCurrentDescription("");
      setFrequency("hang_ngay");
      setMinutesPerRun("");
      setPriority("trung_binh");
      setAutomationStatus("chua_tu_dong_hoa");
      setSolutionNotes("");
      setReviewStatus("cho_xem_xet");
      setReviewerName("");
      setReviewComment("");
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isBlank = (v: string) => v.trim().length === 0;
  const parsedMinutes = Number(minutesPerRun);
  const minutesInvalid = !Number.isFinite(parsedMinutes) || parsedMinutes <= 0;

  const fieldClass = (invalid: boolean) =>
    `w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition ${
      showErrors && invalid
        ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-500/20"
        : "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    }`;

  const validateAll = (): boolean => {
    if (
      isBlank(jobName) ||
      isBlank(department) ||
      isBlank(requesterName) ||
      isBlank(employeeId) ||
      isBlank(currentDescription) ||
      minutesInvalid ||
      isBlank(solutionNotes)
    ) {
      return false;
    }

    if (sourceFiles.length === 0 || outputFiles.length === 0) {
      return false;
    }

    for (const s of sourceFiles) {
      if (isBlank(s.file_name) || isBlank(s.owner_department) || isBlank(s.source_link)) {
        return false;
      }
    }

    for (const o of outputFiles) {
      if (
        isBlank(o.file_name) ||
        isBlank(o.format) ||
        isBlank(o.receiver_department) ||
        isBlank(o.sample_link)
      ) {
        return false;
      }
    }

    return true;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(true);
    setFormError(null);

    if (!validateAll()) {
      setFormError(
        "Vui lòng điền đầy đủ các ô bắt buộc (được đánh dấu đỏ), bao gồm tất cả các ô trong mỗi dòng file gốc và file đầu ra."
      );
      return;
    }

    const payload: AutomationRequestPayload = {
      job_name: jobName.trim(),
      department: department.trim(),
      requester_name: requesterName.trim(),
      employee_id: employeeId.trim(),
      source_files: sourceFiles.map((s) => ({
        file_name: s.file_name.trim(),
        owner_department: s.owner_department.trim(),
        source_link: s.source_link.trim(),
      })),
      output_files: outputFiles.map((o) => ({
        file_name: o.file_name.trim(),
        format: o.format.trim(),
        receiver_department: o.receiver_department.trim(),
        sample_link: o.sample_link.trim(),
      })),
      current_description: currentDescription.trim(),
      frequency,
      minutes_per_run: parsedMinutes,
      priority,
      automation_status: automationStatus,
      solution_notes: solutionNotes.trim(),
      review_status: reviewStatus,
      reviewer_name: reviewerName.trim() || null,
      review_comment: reviewComment.trim() || null,
      is_sample: initialData?.is_sample ?? false,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Không thể lưu dữ liệu. Vui lòng thử lại.";
      setFormError(msg);
    }
  };

  const previewHours =
    !minutesInvalid ? calculateMonthlyHours(frequency, parsedMinutes) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialData ? "Cập nhật công việc tự động hóa" : "Đăng ký công việc cần tự động hóa"}
            </h2>
            <p className="text-xs text-slate-500">
              Các trường đánh dấu <span className="font-semibold text-rose-600">*</span> là bắt buộc.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên công việc <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={jobName}
                  onChange={(e) => setJobName(e.target.value)}
                  placeholder='VD: "Tổng hợp sản lượng dệt cuối ca"'
                  className={fieldClass(isBlank(jobName))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phòng ban <span className="text-rose-600">*</span>
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={fieldClass(isBlank(department))}
                >
                  <option value="">-- Chọn phòng ban --</option>
                  {AUTOMATION_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Người đăng ký <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    placeholder="Họ và tên"
                    className={fieldClass(isBlank(requesterName))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Mã số nhân viên <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="VD: LC-1042"
                    className={fieldClass(isBlank(employeeId))}
                  />
                </div>
              </div>
            </div>

            {/* Source Files */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    File / dữ liệu gốc <span className="text-rose-600">*</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Link bắt đầu bằng <code className="rounded bg-slate-200 px-1">https://</code> sẽ bấm mở được; đường dẫn nội bộ (VD <code className="rounded bg-slate-200 px-1">\\server\kho\...</code>) hiện dạng chữ để sao chép.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSourceFiles((prev) => [...prev, emptySourceRow()])}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm file dữ liệu
                </button>
              </div>

              <div className="space-y-2.5">
                {sourceFiles.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={row.file_name}
                        onChange={(e) => {
                          const next = [...sourceFiles];
                          next[index] = { ...row, file_name: e.target.value };
                          setSourceFiles(next);
                        }}
                        placeholder="Tên file gốc *"
                        className={fieldClass(isBlank(row.file_name))}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={row.owner_department}
                        onChange={(e) => {
                          const next = [...sourceFiles];
                          next[index] = { ...row, owner_department: e.target.value };
                          setSourceFiles(next);
                        }}
                        placeholder="Bộ phận giữ dữ liệu *"
                        className={fieldClass(isBlank(row.owner_department))}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={row.source_link}
                        onChange={(e) => {
                          const next = [...sourceFiles];
                          next[index] = { ...row, source_link: e.target.value };
                          setSourceFiles(next);
                        }}
                        placeholder="Link nguồn / \\server\... *"
                        className={fieldClass(isBlank(row.source_link))}
                      />
                    </div>
                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        disabled={sourceFiles.length <= 1}
                        onClick={() =>
                          setSourceFiles((prev) => prev.filter((_, i) => i !== index))
                        }
                        title={
                          sourceFiles.length <= 1
                            ? "Cần ít nhất 1 file dữ liệu gốc"
                            : "Xóa dòng"
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Output Files */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    File đầu ra mong muốn <span className="text-rose-600">*</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Cần ít nhất một file kết quả sau khi tự động hóa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOutputFiles((prev) => [...prev, emptyOutputRow()])}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm file đầu ra
                </button>
              </div>

              <div className="space-y-2.5">
                {outputFiles.map((row, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={row.file_name}
                        onChange={(e) => {
                          const next = [...outputFiles];
                          next[index] = { ...row, file_name: e.target.value };
                          setOutputFiles(next);
                        }}
                        placeholder="Tên file đầu ra *"
                        className={fieldClass(isBlank(row.file_name))}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <select
                        value={row.format}
                        onChange={(e) => {
                          const next = [...outputFiles];
                          next[index] = { ...row, format: e.target.value };
                          setOutputFiles(next);
                        }}
                        className={fieldClass(isBlank(row.format))}
                      >
                        {OUTPUT_FORMATS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={row.receiver_department}
                        onChange={(e) => {
                          const next = [...outputFiles];
                          next[index] = {
                            ...row,
                            receiver_department: e.target.value,
                          };
                          setOutputFiles(next);
                        }}
                        placeholder="Bộ phận nhận *"
                        className={fieldClass(isBlank(row.receiver_department))}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={row.sample_link}
                        onChange={(e) => {
                          const next = [...outputFiles];
                          next[index] = { ...row, sample_link: e.target.value };
                          setOutputFiles(next);
                        }}
                        placeholder="Link file mẫu *"
                        className={fieldClass(isBlank(row.sample_link))}
                      />
                    </div>
                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        disabled={outputFiles.length <= 1}
                        onClick={() =>
                          setOutputFiles((prev) => prev.filter((_, i) => i !== index))
                        }
                        title={
                          outputFiles.length <= 1
                            ? "Cần ít nhất 1 file đầu ra"
                            : "Xóa dòng"
                        }
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current state & metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả hiện trạng <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={currentDescription}
                  onChange={(e) => setCurrentDescription(e.target.value)}
                  placeholder="Hiện đang làm thủ công thế nào, dùng file hoặc phần mềm gì..."
                  className={fieldClass(isBlank(currentDescription))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tần suất thực hiện <span className="text-rose-600">*</span>
                </label>
                <select
                  value={frequency}
                  onChange={(e) =>
                    setFrequency(e.target.value as AutomationFrequency)
                  }
                  className={fieldClass(false)}
                >
                  {FREQUENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.runsPerMonth} lần/tháng)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>
                    Thời gian mỗi lần (phút) <span className="text-rose-600">*</span>
                  </span>
                  {previewHours > 0 && (
                    <span className="font-normal text-indigo-600">
                      ≈ {formatHours(previewHours)} giờ/tháng
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={minutesPerRun}
                  onChange={(e) => setMinutesPerRun(e.target.value)}
                  placeholder="VD: 30"
                  className={fieldClass(minutesInvalid)}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mức ưu tiên <span className="text-rose-600">*</span>
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as AutomationPriority)
                  }
                  className={fieldClass(false)}
                >
                  {(Object.keys(PRIORITY_LABELS) as AutomationPriority[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {PRIORITY_LABELS[key]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Đã tự làm chưa? <span className="text-rose-600">*</span>
                </label>
                <select
                  value={automationStatus}
                  onChange={(e) =>
                    setAutomationStatus(e.target.value as AutomationStatus)
                  }
                  className={fieldClass(false)}
                >
                  {(Object.keys(STATUS_LABELS) as AutomationStatus[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {STATUS_LABELS[key]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ghi chú giải pháp / công cụ <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={solutionNotes}
                  onChange={(e) => setSolutionNotes(e.target.value)}
                  placeholder="VD: Excel macro, Power Automate, Python, Google Sheets..."
                  className={fieldClass(isBlank(solutionNotes))}
                />
              </div>
            </div>

            {/* Project Review (Optional) */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-4">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Xem xét của ban dự án{" "}
                  <span className="text-xs font-normal text-slate-500">
                    (Không bắt buộc — Ban dự án điền khi rà soát)
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Kết quả xem xét
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) =>
                      setReviewStatus(e.target.value as ReviewStatus)
                    }
                    className={fieldClass(false)}
                  >
                    {(Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {REVIEW_STATUS_LABELS[key]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Người xem xét
                  </label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Tên thành viên ban dự án"
                    className={fieldClass(false)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nhận xét
                  </label>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Ghi chú đánh giá, yêu cầu bổ sung hoặc kế hoạch thực hiện..."
                    className={fieldClass(false)}
                  />
                </div>
              </div>
            </div>
          </div>

          {formError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
