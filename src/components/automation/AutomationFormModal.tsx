"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ClipboardCheck,
  FileInput,
  FileOutput,
  FolderOpen,
  Info,
  Plus,
  Settings2,
  UserCheck,
  X,
} from "lucide-react";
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
  extractFileNameFromPath,
  formatHours,
  inferOutputFormatFromFileName,
  normalizePastedPath,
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

  // Track which file rows were populated via file picker (to show gentle path hint if link is empty)
  const [pickedSourceRows, setPickedSourceRows] = useState<
    Record<number, boolean>
  >({});
  const [pickedOutputRows, setPickedOutputRows] = useState<
    Record<number, boolean>
  >({});

  const [showErrors, setShowErrors] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setShowErrors(false);
    setFormError(null);
    setPickedSourceRows({});
    setPickedOutputRows({});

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
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
      showErrors && invalid
        ? "border-rose-500 bg-rose-50/50 ring-2 ring-rose-500/20"
        : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
    }`;

  const handlePickSourceFile = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setSourceFiles((prev) => {
      const next = [...prev];
      const current = next[index];
      if (!current) return prev;
      next[index] = {
        ...current,
        file_name: file.name,
      };
      return next;
    });
    setPickedSourceRows((prev) => ({ ...prev, [index]: true }));
  };

  const handlePickOutputFile = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const inferredFormat = inferOutputFormatFromFileName(file.name);
    setOutputFiles((prev) => {
      const next = [...prev];
      const current = next[index];
      if (!current) return prev;
      next[index] = {
        ...current,
        file_name: file.name,
        format: inferredFormat ?? current.format,
      };
      return next;
    });
    setPickedOutputRows((prev) => ({ ...prev, [index]: true }));
  };

  const handleSourceLinkChange = (index: number, rawValue: string) => {
    const normalized = normalizePastedPath(rawValue);
    const extractedName = extractFileNameFromPath(normalized);

    setSourceFiles((prev) => {
      const next = [...prev];
      const current = next[index];
      if (!current) return prev;
      next[index] = {
        ...current,
        source_link: normalized,
        file_name:
          isBlank(current.file_name) && extractedName
            ? extractedName
            : current.file_name,
      };
      return next;
    });
  };

  const handleOutputLinkChange = (index: number, rawValue: string) => {
    const normalized = normalizePastedPath(rawValue);
    const extractedName = extractFileNameFromPath(normalized);
    const inferredFormat = extractedName
      ? inferOutputFormatFromFileName(extractedName)
      : null;

    setOutputFiles((prev) => {
      const next = [...prev];
      const current = next[index];
      if (!current) return prev;
      next[index] = {
        ...current,
        sample_link: normalized,
        file_name:
          isBlank(current.file_name) && extractedName
            ? extractedName
            : current.file_name,
        format:
          isBlank(current.file_name) && inferredFormat
            ? inferredFormat
            : current.format,
      };
      return next;
    });
  };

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
      if (
        isBlank(s.file_name) ||
        isBlank(s.owner_department) ||
        isBlank(s.source_link)
      ) {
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
        "Vui lòng điền đầy đủ các ô bắt buộc (đang tô đỏ), bao gồm tất cả các ô trong từng dòng file gốc và file đầu ra."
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
        source_link: normalizePastedPath(s.source_link).trim(),
      })),
      output_files: outputFiles.map((o) => ({
        file_name: o.file_name.trim(),
        format: o.format.trim(),
        receiver_department: o.receiver_department.trim(),
        sample_link: normalizePastedPath(o.sample_link).trim(),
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
        err instanceof Error
          ? err.message
          : "Không thể lưu dữ liệu. Vui lòng thử lại.";
      setFormError(msg);
    }
  };

  const previewHours = !minutesInvalid
    ? calculateMonthlyHours(frequency, parsedMinutes)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[92vh] w-[90vw] max-w-[90vw] flex-col overflow-hidden rounded-2xl border border-emerald-200/80 border-t-4 border-t-emerald-600 bg-white shadow-2xl">
        {/* Sticky Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-emerald-50/70 via-white to-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {initialData
                ? "Cập nhật công việc tự động hóa"
                : "Đăng ký công việc cần tự động hóa"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Các trường có dấu{" "}
              <span className="font-semibold text-rose-600">*</span> là bắt
              buộc. Mẹo: dán đường dẫn từ Windows (<em>Copy as path</em>) để tự
              tách tên file.
            </p>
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

        {/* Scrollable Body */}
        <form
          onSubmit={handleSave}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 px-6 py-5">
            {/* Section 1: Basic Info */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                  <UserCheck className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold text-slate-800">
                  1. Thông tin công việc & Người đề xuất
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-12">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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

                <div className="sm:col-span-4">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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

                <div className="sm:col-span-5">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Người đăng ký <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    placeholder="Họ và tên người đề xuất"
                    className={fieldClass(isBlank(requesterName))}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
            </section>

            {/* Section 2: Source Files */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                    <FileInput className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      2. File / dữ liệu gốc{" "}
                      <span className="text-rose-600">*</span>
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSourceFiles((prev) => [...prev, emptySourceRow()])
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm file dữ liệu
                </button>
              </div>

              <p className="mb-3 text-xs text-slate-500">
                Link bắt đầu bằng{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  https://
                </code>{" "}
                sẽ bấm mở được; đường dẫn nội bộ (VD{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                  \\server\kho\...
                </code>
                ) hiện dạng chữ để sao chép.
              </p>

              <div className="space-y-3">
                {sourceFiles.map((row, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        File nguồn #{index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={sourceFiles.length <= 1}
                        onClick={() =>
                          setSourceFiles((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        title={
                          sourceFiles.length <= 1
                            ? "Cần ít nhất 1 file dữ liệu gốc"
                            : "Xóa dòng"
                        }
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      {/* Row 1: File Name + File Picker */}
                      <div className="sm:col-span-7">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Tên file <span className="text-rose-600">*</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={row.file_name}
                            onChange={(e) => {
                              const next = [...sourceFiles];
                              next[index] = {
                                ...row,
                                file_name: e.target.value,
                              };
                              setSourceFiles(next);
                            }}
                            placeholder="VD: Bao_cao_ca_det_mam.xlsx"
                            className={fieldClass(isBlank(row.file_name))}
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700">
                            <FolderOpen className="h-3.5 w-3.5" />
                            <span>Chọn file</span>
                            <input
                              type="file"
                              className="sr-only"
                              onChange={(e) => handlePickSourceFile(index, e)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Bộ phận đang giữ dữ liệu{" "}
                          <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          value={row.owner_department}
                          onChange={(e) => {
                            const next = [...sourceFiles];
                            next[index] = {
                              ...row,
                              owner_department: e.target.value,
                            };
                            setSourceFiles(next);
                          }}
                          placeholder="VD: Dệt Mâm, Kho..."
                          className={fieldClass(isBlank(row.owner_department))}
                        />
                      </div>

                      {/* Row 2: Link / Path */}
                      <div className="sm:col-span-12">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Link nguồn hoặc Đường dẫn thư mục nội bộ{" "}
                          <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          value={row.source_link}
                          onChange={(e) =>
                            handleSourceLinkChange(index, e.target.value)
                          }
                          placeholder="Dán link https://... hoặc đường dẫn \\server\kho\... (tự bỏ dấu ngoặc kép khi Copy as path)"
                          className={fieldClass(isBlank(row.source_link))}
                        />
                        {pickedSourceRows[index] && isBlank(row.source_link) && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
                            <Info className="h-3 w-3 shrink-0" />
                            <span>
                              Trình duyệt ẩn đường dẫn gốc vì bảo mật — vui lòng
                              dán đường dẫn <code>\\server\...</code> hoặc link{" "}
                              <code>https://...</code> vào ô trên.
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Output Files */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                    <FileOutput className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-800">
                    3. File đầu ra mong muốn{" "}
                    <span className="text-rose-600">*</span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setOutputFiles((prev) => [...prev, emptyOutputRow()])
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm file đầu ra
                </button>
              </div>

              <p className="mb-3 text-xs text-slate-500">
                Kết quả sau khi tự động hóa (cần ít nhất một file). Khi bấm{" "}
                <strong>Chọn file</strong> mẫu, hệ thống tự điền tên file và
                nhận diện định dạng.
              </p>

              <div className="space-y-3">
                {outputFiles.map((row, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        File đầu ra #{index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={outputFiles.length <= 1}
                        onClick={() =>
                          setOutputFiles((prev) =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        title={
                          outputFiles.length <= 1
                            ? "Cần ít nhất 1 file đầu ra"
                            : "Xóa dòng"
                        }
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Tên file đầu ra{" "}
                          <span className="text-rose-600">*</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={row.file_name}
                            onChange={(e) => {
                              const next = [...outputFiles];
                              next[index] = {
                                ...row,
                                file_name: e.target.value,
                              };
                              setOutputFiles(next);
                            }}
                            placeholder="VD: Tong_hop_san_luong_ngay.xlsx"
                            className={fieldClass(isBlank(row.file_name))}
                          />
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700">
                            <FolderOpen className="h-3.5 w-3.5" />
                            <span>Chọn file</span>
                            <input
                              type="file"
                              className="sr-only"
                              onChange={(e) => handlePickOutputFile(index, e)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Định dạng <span className="text-rose-600">*</span>
                        </label>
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

                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Bộ phận nhận <span className="text-rose-600">*</span>
                        </label>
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
                          placeholder="VD: Ban Giám đốc"
                          className={fieldClass(
                            isBlank(row.receiver_department)
                          )}
                        />
                      </div>

                      <div className="sm:col-span-12">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                          Link file mẫu hoặc Đường dẫn mẫu{" "}
                          <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          value={row.sample_link}
                          onChange={(e) =>
                            handleOutputLinkChange(index, e.target.value)
                          }
                          placeholder="Dán link https://... hoặc đường dẫn \\server\..."
                          className={fieldClass(isBlank(row.sample_link))}
                        />
                        {pickedOutputRows[index] && isBlank(row.sample_link) && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
                            <Info className="h-3 w-3 shrink-0" />
                            <span>
                              Trình duyệt ẩn đường dẫn gốc vì bảo mật — vui lòng
                              dán đường dẫn <code>\\server\...</code> hoặc link{" "}
                              <code>https://...</code> vào ô trên.
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 4: Current state & metrics */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
                  <Settings2 className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold text-slate-800">
                  4. Hiện trạng, Tần suất & Giải pháp đề xuất
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>
                      Thời gian mỗi lần (phút){" "}
                      <span className="text-rose-600">*</span>
                    </span>
                    {previewHours > 0 && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Ghi chú giải pháp / công cụ{" "}
                    <span className="text-rose-600">*</span>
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
            </section>

            {/* Section 5: Project Review (Optional) */}
            <section className="rounded-xl border border-dashed border-slate-300 bg-slate-100/70 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200 text-slate-600">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    5. Xem xét của ban dự án{" "}
                    <span className="text-xs font-normal text-slate-500">
                      (Không bắt buộc — Ban dự án điền khi rà soát)
                    </span>
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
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
            </section>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-6 py-3.5">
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
              className="rounded-lg bg-emerald-700 px-6 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu công việc"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
