"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Lock, LogIn } from "lucide-react";
import { Header } from "@/components/Header";
import {
  JudgeResult,
  VOTE_ACTS,
  VoteAdminAction,
  VoteError,
  VoteAdminState,
  startPolling,
  voteAdmin,
  votePodium,
} from "@/lib/voting";
import { AdminRanking, pendingReasons } from "./AdminRanking";
import { AdminScores } from "./AdminScores";
import { PodiumControl } from "./PodiumControl";
import { formatCountdown, useCountdown } from "./useCountdown";

const CODE_KEY = "lienchau_vote_admin_code";
const PRIMARY =
  "rounded-xl bg-[#1d7a4c] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#145937] disabled:opacity-60 cursor-pointer";
const PLAIN =
  "rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-emerald-50 disabled:opacity-60 cursor-pointer";
const CARD = "rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6";

const PHASE = {
  waiting: {
    title: "Chưa mở bình chọn",
    hint: "Khách đã xem được danh sách nhưng chưa gửi phiếu được.",
    button: "Mở bình chọn 3 phút",
  },
  open: {
    title: "Đang mở bình chọn",
    hint: "Khách gửi và đổi phiếu được. Hết 3 phút sẽ tự đóng.",
    button: "Đóng bình chọn",
  },
  closed: {
    title: "Đã đóng bình chọn",
    hint: "Không nhận thêm phiếu. Có thể mở lại thêm 3 phút, phiếu cũ vẫn được giữ.",
    button: "Mở lại bình chọn",
  },
};

/** Nút sao chép; trình duyệt chặn thì không làm gì. */
function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <button type="button" className={PLAIN} onClick={copy}>
      {copied ? "Đã sao chép" : label}
    </button>
  );
}

function JudgeLink({ judge }: { judge: JudgeResult }) {
  const url = `${window.location.origin}/binh-chon/giam-khao/${judge.code}`;

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold text-slate-900">{judge.name}</p>
        {judge.title && <p className="text-slate-600">{judge.title}</p>}
        <p className="text-slate-600">
          Đã chấm {Object.keys(judge.scores).length}/{VOTE_ACTS.length} tiết mục
        </p>
        <p className="select-all break-all text-[#165b38]">{url}</p>
      </div>
      <CopyButton text={url} label="Sao chép link" />
    </li>
  );
}

export function VoteAdminClient() {
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [state, setState] = useState<VoteAdminState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const left = useCountdown(state);
  const version = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const forget = useCallback(() => {
    localStorage.removeItem(CODE_KEY);
    sessionStorage.removeItem(CODE_KEY);
    setCode(null);
    setState(null);
  }, []);

  const handleError = useCallback(
    (e: unknown) => {
      setError((e as Error).message);
      if (e instanceof VoteError && e.kind === "wrong_code") forget();
    },
    [forget]
  );

  // Link vào thẳng có mã sau dấu #: lưu lại trên máy này rồi xóa khỏi thanh địa chỉ
  useEffect(() => {
    const enter = () => {
      const fromLink = window.location.hash.slice(1);
      if (fromLink) {
        localStorage.setItem(CODE_KEY, fromLink);
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
      // sessionStorage: máy đã đăng nhập từ bản cũ
      const saved = localStorage.getItem(CODE_KEY) ?? sessionStorage.getItem(CODE_KEY);
      if (saved) localStorage.setItem(CODE_KEY, saved);
      setCode(saved);
    };
    enter();
    window.addEventListener("hashchange", enter);
    return () => window.removeEventListener("hashchange", enter);
  }, []);

  useEffect(() => {
    if (!code) return;
    return startPolling(async () => {
      const v = version.current;
      try {
        const next = await voteAdmin(code);
        if (v !== version.current) return;
        setState(next);
        setError(null);
      } catch (e) {
        if (v === version.current) handleError(e);
      }
    }, 2000);
  }, [code, handleError]);

  const call = async (...calls: (() => Promise<VoteAdminState>)[]) => {
    version.current++;
    setBusy(true);
    setError(null);
    try {
      for (const fn of calls) setState(await fn());
      return true;
    } catch (e) {
      handleError(e);
      return false;
    } finally {
      version.current++;
      setBusy(false);
    }
  };

  const run = (withCode: string, ...actions: (VoteAdminAction | null)[]) =>
    call(...actions.map((action) => () => voteAdmin(withCode, action)));

  const login = async (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (await run(value, null)) {
      localStorage.setItem(CODE_KEY, value);
      setCode(value);
      setInput("");
    }
  };

  return (
    <div className="min-h-screen">
      <Header mode="admin" />
      <main className="space-y-5 px-4 py-6 sm:px-6 xl:px-10">
        <h2 className="text-xl font-bold text-[#165b38]">Bình chọn Vũ điệu Giáng sinh</h2>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        {!code && (
          <form onSubmit={login} className={`${CARD} max-w-md space-y-4`}>
            <label className="block text-sm font-semibold text-slate-700">
              <span className="mb-1.5 flex items-center gap-1.5">
                <Lock className="h-4 w-4" /> Mã quản trị bình chọn
              </span>
              <input
                type="password"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-normal outline-none focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <p className="text-sm text-slate-600">
              Chỉ cần nhập một lần trên mỗi máy. Mã này khác mật khẩu trang quản trị đăng ký; xem trong Supabase, bảng vote_settings, cột admin_code.
            </p>
            <button className={`${PRIMARY} inline-flex items-center gap-2`} disabled={busy}>
              <LogIn className="h-4 w-4" /> Đăng nhập
            </button>
          </form>
        )}

        {code && !state && !error && <p className="text-sm text-slate-600">Đang tải…</p>}

        {code && state && (
          <>
            <div className="grid items-start gap-5 xl:grid-cols-2">
              <div className="min-w-0 space-y-5">
                <section className={CARD}>
                  <h3 className="text-lg font-bold text-slate-900">
                    {PHASE[state.phase].title}
                    {left !== null && <span className="tabular-nums">, còn {formatCountdown(left)}</span>}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{PHASE[state.phase].hint}</p>
                  {state.secondsLeft === undefined && (
                    <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
                      Chưa bật tự đóng sau 3 phút. Hãy chạy lại file migration_binh_chon.sql trong Supabase, nếu không
                      bạn phải tự bấm đóng.
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      className={PRIMARY}
                      // Mở lại bình chọn sẽ xóa bục đang hiện nên phải tắt bục trước
                      disabled={busy || !!state.podiumRanking}
                      onClick={() =>
                        // Điện thoại đang hiện kết quả thì phải ẩn trước mới bình chọn lại được
                        state.phase === "open"
                          ? run(code, "close")
                          : state.revealed
                            ? run(code, "hide", "open")
                            : run(code, "open")
                      }
                    >
                      {PHASE[state.phase].button}
                    </button>
                    {/* Chỉ còn khi lượt này đã công bố từ bản cũ */}
                    {state.revealed && (
                      <button type="button" className={PLAIN} disabled={busy} onClick={() => run(code, "hide")}>
                        Ẩn kết quả trên điện thoại
                      </button>
                    )}
                    <Link href="/binh-chon/man-hinh" target="_blank" className={`${PLAIN} inline-flex items-center gap-2`}>
                      <ExternalLink className="h-4 w-4" /> Mở màn hình lớn
                    </Link>
                  </div>
                </section>

                <section className={CARD}>
                  <AdminRanking state={state} />
                  <PodiumControl
                    state={state}
                    complete={pendingReasons(state).length === 0}
                    busy={busy}
                    primary={PRIMARY}
                    plain={PLAIN}
                    onStep={(step, ranking) => call(() => votePodium(code, step, ranking))}
                  />
                </section>

                <section className={CARD}>
                  <h3 className="text-lg font-bold text-slate-900">Vào trang quản trị trên máy khác</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Máy này đã được nhớ, lần sau không cần nhập mã. Mở link dưới đây trên máy khác cũng vào thẳng. Ai có
                    link đều điều khiển được bình chọn, nên chỉ gửi cho người trong ban tổ chức.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <CopyButton
                      text={`${window.location.origin}/binh-chon/quan-tri#${code}`}
                      label="Sao chép link quản trị"
                    />
                    <button type="button" className={PLAIN} onClick={forget}>
                      Đăng xuất máy này
                    </button>
                  </div>
                </section>
              </div>
              <div className="min-w-0 space-y-5">
                <section className={CARD}>
                  <h3 className="text-lg font-bold text-slate-900">Điểm giám khảo và khán giả</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {state.voters !== undefined && `${state.voters} người đã bình chọn. `}Tổng cộng {state.total} phiếu, mỗi
                    người chọn được nhiều tiết mục. Số phiếu và điểm từng tiết mục chỉ hiện ở trang này.
                  </p>
                  <AdminScores state={state} judges={state.judges ?? []} />
                </section>

                <section className={CARD}>
                  <h3 className="text-lg font-bold text-slate-900">Ban giám khảo</h3>
                  {state.judges ? (
                    <>
                      <p className="mt-1 text-sm text-slate-600">
                        Gửi riêng cho mỗi giám khảo link của họ. Bấm vào là chấm được ngay, không cần đăng nhập.
                      </p>
                      <ul className="mt-3 divide-y divide-slate-200 text-sm">
                        {state.judges.map((j) => (
                          <JudgeLink key={j.name} judge={j} />
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
                      Chưa bật chấm điểm giám khảo. Hãy chạy lại file migration_binh_chon.sql trong Supabase.
                    </p>
                  )}
                </section>

                <section className={CARD}>
                  <h3 className="text-lg font-bold text-slate-900">Bắt đầu lượt mới</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Dùng sau khi thử nghiệm: số phiếu về 0, điểm giám khảo bị xóa trắng và mọi điện thoại được bình chọn lại.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button type="button" className={PLAIN} disabled={busy} onClick={() => dialog.current?.showModal()}>
                      Bắt đầu lượt mới
                    </button>
                  </div>
                </section>
              </div>
            </div>

            <dialog
              ref={dialog}
              className="m-auto max-w-md rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-black/50"
              onClose={(e) => {
                const yes = e.currentTarget.returnValue === "yes";
                e.currentTarget.returnValue = "";
                if (yes) run(code, "new_round");
              }}
            >
              <h3 className="text-lg font-bold">Bắt đầu lượt mới?</h3>
              <p className="mt-2 text-sm text-slate-600">
                Số phiếu hiện tại sẽ về 0, giám khảo phải chấm lại từ đầu và bình chọn tạm đóng cho đến khi bạn mở lại.
              </p>
              <form method="dialog" className="mt-4 flex flex-wrap gap-2.5">
                <button className={PRIMARY} value="yes">Bắt đầu lượt mới</button>
                <button className={PLAIN} value="no" autoFocus>Giữ nguyên</button>
              </form>
            </dialog>
          </>
        )}
      </main>
    </div>
  );
}
