"use client";

import { useMemo, useState } from "react";
import {
  ACTIVITY_LABELS,
  ActivitySetting,
  ActivityType,
  BADMINTON_SUBCATEGORIES,
  BadmintonSubCategory,
  CREATIVE_LAB_DEPARTMENTS,
  CategoryGroup,
  ChristmasDanceDetails,
  CreativeProduct,
  HIDDEN_STAR_SHIFTS,
  HIDDEN_STAR_TALENTS,
  HiddenStarDetails,
  MatchSchedule,
  MemberGender,
  MemberItem,
  MemberRole,
  RegistrationRecord,
  getDanceSupportTier,
  isChristmasDanceDetails,
} from "@/types/registration";
import { ActivityRulesBox } from "@/components/ActivityRulesBox";
import { SportsPrizeBox } from "@/components/SportsPrizeBox";
import { PublicScheduleSection } from "@/components/PublicScheduleSection";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Lock,
  Music,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";

interface RegistrationFormProps {
  existingRegistrations: RegistrationRecord[];
  activitySettings?: ActivitySetting[];
  matchSchedules?: MatchSchedule[];
  onRegistered: () => Promise<void> | void;
  initialActivity?: ActivityType;
  onActivityChange?: (activity: ActivityType) => void;
}

const DEFAULT_PRODUCTS: CreativeProduct[] = [
  { name: "", meaning: "" },
  { name: "", meaning: "" },
  { name: "", meaning: "" },
];

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeEmpId(id: string): string {
  return id.trim().toUpperCase().replace(/\s+/g, "");
}

function createDefaultKeoCoMembers(): MemberItem[] {
  return [
    ...Array.from({ length: 4 }, () => ({
      employee_id: "",
      name: "",
      weight: null,
      gender: "nam" as MemberGender,
      role: "chinh_thuc" as MemberRole,
    })),
    ...Array.from({ length: 4 }, () => ({
      employee_id: "",
      name: "",
      weight: null,
      gender: "nu" as MemberGender,
      role: "chinh_thuc" as MemberRole,
    })),
  ];
}

function createDefaultBadmintonMembers(
  sub: BadmintonSubCategory,
  hasPartner = false
): MemberItem[] {
  if (sub === "doi_nam_nu" && hasPartner) {
    return [
      { employee_id: "", name: "", gender: "nam" },
      { employee_id: "", name: "", gender: "nu" },
    ];
  }
  return [
    {
      employee_id: "",
      name: "",
      gender: sub === "don_nu" ? "nu" : "nam",
    },
  ];
}

export function RegistrationForm({
  existingRegistrations,
  activitySettings = [],
  matchSchedules = [],
  onRegistered,
  initialActivity = "da_bong",
  onActivityChange,
}: RegistrationFormProps) {
  const [group, setGroup] = useState<CategoryGroup>(
    initialActivity === "creative_lab"
      ? "creative_lab"
      : initialActivity === "ngoi_sao_bi_an"
        ? "ngoi_sao_bi_an"
        : initialActivity === "vu_dieu_giang_sinh"
          ? "vu_dieu_giang_sinh"
          : "hoi_thao"
  );
  const [sport, setSport] = useState<"da_bong" | "cau_long" | "keo_co">(
    initialActivity === "creative_lab" ||
      initialActivity === "ngoi_sao_bi_an" ||
      initialActivity === "vu_dieu_giang_sinh"
      ? "da_bong"
      : initialActivity
  );
  const [badmintonType, setBadmintonType] =
    useState<BadmintonSubCategory>("don_nam");
  const [hasBadmintonPartner, setHasBadmintonPartner] = useState(false);

  const [teamName, setTeamName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [department, setDepartment] = useState("");
  const [creativeDepartment, setCreativeDepartment] = useState<string>(
    CREATIVE_LAB_DEPARTMENTS[0]
  );

  // Ngôi sao bí ẩn fields
  const [starEmpId, setStarEmpId] = useState("");
  const [starName, setStarName] = useState("");
  const [starShift, setStarShift] = useState<string>(HIDDEN_STAR_SHIFTS[0]);
  const [starTalent, setStarTalent] = useState<string>(HIDDEN_STAR_TALENTS[0]);
  const [starDescription, setStarDescription] = useState("");
  const [starSupporters, setStarSupporters] = useState("");

  // Vũ điệu Giáng Sinh fields
  const [danceActName, setDanceActName] = useState("");
  const [danceDuration, setDanceDuration] = useState<string>("");
  const [danceMemberCount, setDanceMemberCount] = useState<string>("");
  const [dancePhone, setDancePhone] = useState("");

  const [members, setMembers] = useState<MemberItem[]>(() => {
    if (initialActivity === "creative_lab") {
      return [
        { employee_id: "", name: "" },
        { employee_id: "", name: "" },
      ];
    }
    if (initialActivity === "keo_co") {
      return createDefaultKeoCoMembers();
    }
    if (initialActivity === "cau_long") {
      return createDefaultBadmintonMembers("don_nam");
    }
    return [{ employee_id: "", name: "", weight: null }];
  });
  const [products, setProducts] = useState<CreativeProduct[]>(
    DEFAULT_PRODUCTS.map((p) => ({ ...p }))
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeActivity: ActivityType =
    group === "creative_lab"
      ? "creative_lab"
      : group === "ngoi_sao_bi_an"
        ? "ngoi_sao_bi_an"
        : group === "vu_dieu_giang_sinh"
          ? "vu_dieu_giang_sinh"
          : sport;

  const stats = useMemo(() => {
    const byActivity: Record<
      ActivityType,
      { teams: number; members: number }
    > = {
      da_bong: { teams: 0, members: 0 },
      cau_long: { teams: 0, members: 0 },
      keo_co: { teams: 0, members: 0 },
      creative_lab: { teams: 0, members: 0 },
      ngoi_sao_bi_an: { teams: 0, members: 0 },
      vu_dieu_giang_sinh: { teams: 0, members: 0 },
    };

    const byBadminton: Record<
      BadmintonSubCategory,
      { teams: number; members: number }
    > = {
      don_nam: { teams: 0, members: 0 },
      don_nu: { teams: 0, members: 0 },
      doi_nam_nu: { teams: 0, members: 0 },
    };

    for (const reg of existingRegistrations) {
      const count = isChristmasDanceDetails(reg.details)
        ? reg.details.member_count
        : (reg.members?.length ?? 0);
      const bucket = byActivity[reg.activity_type];
      if (bucket) {
        bucket.teams += 1;
        bucket.members += count;
      }
      if (reg.activity_type === "cau_long" && reg.sub_category) {
        const subBucket = byBadminton[reg.sub_category];
        if (subBucket) {
          subBucket.teams += 1;
          subBucket.members += count;
        }
      }
    }

    const hoiThaoTeams =
      byActivity.da_bong.teams +
      byActivity.cau_long.teams +
      byActivity.keo_co.teams;
    const hoiThaoMembers =
      byActivity.da_bong.members +
      byActivity.cau_long.members +
      byActivity.keo_co.members;

    return {
      byActivity,
      byBadminton,
      hoiThao: { teams: hoiThaoTeams, members: hoiThaoMembers },
    };
  }, [existingRegistrations]);

  const settingsByActivity = useMemo(() => {
    const map: Partial<Record<ActivityType, ActivitySetting>> = {};
    for (const s of activitySettings) {
      map[s.activity_type] = s;
    }
    return map;
  }, [activitySettings]);

  const currentSetting = settingsByActivity[activeActivity];
  const isCurrentActivityLocked = currentSetting?.is_locked ?? false;

  const activeSportSchedules = useMemo(() => {
    if (group !== "hoi_thao") return [];
    return matchSchedules.filter((m) => m.activity_type === sport);
  }, [group, sport, matchSchedules]);

  const handleGroupChange = (nextGroup: CategoryGroup) => {
    setGroup(nextGroup);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (nextGroup === "creative_lab") {
      setMembers([
        { employee_id: "", name: "" },
        { employee_id: "", name: "" },
      ]);
      onActivityChange?.("creative_lab");
    } else if (nextGroup === "ngoi_sao_bi_an") {
      onActivityChange?.("ngoi_sao_bi_an");
    } else if (nextGroup === "vu_dieu_giang_sinh") {
      onActivityChange?.("vu_dieu_giang_sinh");
    } else {
      handleSportChange(sport);
    }
  };

  const handleSportChange = (nextSport: "da_bong" | "cau_long" | "keo_co") => {
    setSport(nextSport);
    setErrorMsg(null);
    setSuccessMsg(null);
    onActivityChange?.(nextSport);
    if (nextSport === "cau_long") {
      setMembers(
        createDefaultBadmintonMembers(badmintonType, hasBadmintonPartner)
      );
    } else if (nextSport === "keo_co") {
      setMembers(createDefaultKeoCoMembers());
    } else {
      setMembers([{ employee_id: "", name: "", weight: null }]);
    }
  };

  const handleBadmintonTypeChange = (nextType: BadmintonSubCategory) => {
    setBadmintonType(nextType);
    const keepPartner = nextType === "doi_nam_nu" ? hasBadmintonPartner : false;
    if (nextType !== "doi_nam_nu") {
      setHasBadmintonPartner(false);
    }
    setMembers((prev) => {
      const defaults = createDefaultBadmintonMembers(nextType, keepPartner);
      return defaults.map((def, idx) => ({
        ...def,
        employee_id: prev[idx]?.employee_id ?? "",
        name: prev[idx]?.name ?? "",
      }));
    });
  };

  const handleBadmintonPartnerToggle = (checked: boolean) => {
    setHasBadmintonPartner(checked);
    setMembers((prev) => {
      if (checked) {
        const first = prev[0] ?? { employee_id: "", name: "", gender: "nam" };
        const secondGender: MemberGender =
          first.gender === "nu" ? "nam" : "nu";
        return [
          first,
          prev[1] ?? { employee_id: "", name: "", gender: secondGender },
        ];
      }
      return [prev[0] ?? { employee_id: "", name: "", gender: "nam" }];
    });
  };

  const addMemberRow = () => {
    if (activeActivity === "keo_co") {
      if (members.length >= 15) return;
      setMembers((prev) => [
        ...prev,
        {
          employee_id: "",
          name: "",
          weight: null,
          gender: "nam",
          role: "du_bi",
        },
      ]);
      return;
    }
    setMembers((prev) => [...prev, { employee_id: "", name: "", weight: null }]);
  };

  const removeMemberRow = (index: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMember = (
    index: number,
    field: "employee_id" | "name" | "weight" | "gender" | "role",
    value: string
  ) => {
    setMembers((prev) =>
      prev.map((m, i) => {
        if (i !== index) return m;
        if (field === "employee_id") return { ...m, employee_id: value };
        if (field === "name") return { ...m, name: value };
        if (field === "gender")
          return { ...m, gender: value as MemberGender };
        if (field === "role") return { ...m, role: value as MemberRole };
        const parsed = value === "" ? null : Number(value);
        return { ...m, weight: Number.isNaN(parsed) ? null : parsed };
      })
    );
  };

  const updateProduct = (
    index: number,
    field: "name" | "meaning",
    value: string
  ) => {
    setProducts((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  const resetForm = () => {
    setTeamName("");
    setCaptainName("");
    setDepartment("");
    setStarEmpId("");
    setStarName("");
    setStarDescription("");
    setStarSupporters("");
    setDanceActName("");
    setDanceDuration("");
    setDanceMemberCount("");
    setDancePhone("");
    setProducts(DEFAULT_PRODUCTS.map((p) => ({ ...p })));
    if (group === "hoi_thao" && sport === "cau_long") {
      setHasBadmintonPartner(false);
      setMembers(createDefaultBadmintonMembers(badmintonType, false));
    } else if (group === "hoi_thao" && sport === "keo_co") {
      setMembers(createDefaultKeoCoMembers());
    } else if (group === "creative_lab") {
      setMembers([
        { employee_id: "", name: "" },
        { employee_id: "", name: "" },
      ]);
    } else {
      setMembers([{ employee_id: "", name: "", weight: null }]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (isCurrentActivityLocked) {
      setErrorMsg("Hạng mục này đã được khoá đăng ký.");
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMsg(
        "Chưa cấu hình kết nối Supabase. Vui lòng thiết lập NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    // Luồng riêng cho Hạng mục C: Ngôi Sao Bí Ẩn
    if (activeActivity === "ngoi_sao_bi_an") {
      const cleanId = starEmpId.trim().toUpperCase();
      const cleanName = starName.trim();
      const cleanDept = department.trim();
      const cleanDesc = starDescription.trim();

      if (!cleanId || !cleanName || !cleanDept || !cleanDesc) {
        setErrorMsg(
          "Vui lòng điền đầy đủ Mã NV, Họ tên, Bộ phận và Mô tả tiết mục."
        );
        return;
      }

      const duplicateStar = existingRegistrations.find(
        (r) =>
          r.activity_type === "ngoi_sao_bi_an" &&
          (r.members ?? []).some(
            (m) => m.employee_id && normalizeEmpId(m.employee_id) === normalizeEmpId(cleanId)
          )
      );
      if (duplicateStar) {
        setErrorMsg(
          `Mã nhân viên "${cleanId}" đã đăng ký tham gia Ngôi Sao Bí Ẩn trước đó. Mỗi người chỉ tham gia với vai trò nhân vật bí ẩn chính trong 01 tiết mục.`
        );
        return;
      }

      const supabase = getSupabaseClient();
      if (!supabase) return;

      setSubmitting(true);
      try {
        const details: HiddenStarDetails = {
          shift: starShift,
          talent_type: starTalent,
          description: cleanDesc,
          supporters: starSupporters.trim() || null,
        };

        const { error } = await supabase.from("registrations").insert({
          category_group: "ngoi_sao_bi_an",
          activity_type: "ngoi_sao_bi_an",
          sub_category: null,
          team_name: `${cleanName} (${starTalent})`,
          captain_name: cleanName,
          department: cleanDept,
          members: [{ employee_id: cleanId, name: cleanName }],
          products: null,
          details,
        });

        if (error) throw error;

        setSuccessMsg(
          `Đăng ký casting Ngôi Sao Bí Ẩn thành công cho "${cleanName}"! Hồ sơ của bạn được bảo mật để phục vụ vòng casting 05/12.`
        );
        resetForm();
        await onRegistered();
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Đã có lỗi xảy ra khi lưu đăng ký.";
        setErrorMsg(`Không thể lưu đăng ký: ${message}`);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Luồng riêng cho Hạng mục D: Vũ Điệu Giáng Sinh
    if (activeActivity === "vu_dieu_giang_sinh") {
      const cleanDept = department.trim();
      const cleanAct = danceActName.trim();
      const cleanPhone = dancePhone.trim();
      const dur = Number(danceDuration);
      const count = Number(danceMemberCount);

      if (!cleanDept || !cleanAct || !cleanPhone) {
        setErrorMsg(
          "Vui lòng điền đầy đủ Bộ phận, Tên tiết mục và SĐT liên hệ."
        );
        return;
      }

      if (Number.isNaN(dur) || dur <= 0 || dur > 5) {
        setErrorMsg(
          "Thời lượng tiết mục phải lớn hơn 0 và không quá 5 phút theo quy định."
        );
        return;
      }

      if (!Number.isInteger(count) || count < 1) {
        setErrorMsg("Vui lòng nhập số lượng thành viên hợp lệ (ít nhất 1).");
        return;
      }

      const supabase = getSupabaseClient();
      if (!supabase) return;

      setSubmitting(true);
      try {
        const supportTier = getDanceSupportTier(count);
        const details: ChristmasDanceDetails = {
          duration_minutes: dur,
          member_count: count,
          contact_phone: cleanPhone,
          support_tier: supportTier,
        };

        const { error } = await supabase.from("registrations").insert({
          category_group: "vu_dieu_giang_sinh",
          activity_type: "vu_dieu_giang_sinh",
          sub_category: null,
          team_name: cleanAct,
          captain_name: cleanPhone,
          department: cleanDept,
          members: [],
          products: null,
          details,
        });

        if (error) throw error;

        setSuccessMsg(
          `Đăng ký tiết mục "${cleanAct}" thành công! Mức hỗ trợ văn nghệ dự kiến: ${supportTier}.`
        );
        resetForm();
        await onRegistered();
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Đã có lỗi xảy ra khi lưu đăng ký.";
        setErrorMsg(`Không thể lưu đăng ký: ${message}`);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const trimmedTeam = teamName.trim();
    const finalDepartment =
      group === "creative_lab" ? creativeDepartment : department.trim();

    if (!trimmedTeam) {
      setErrorMsg("Vui lòng nhập tên đội.");
      return;
    }

    if (!finalDepartment) {
      setErrorMsg("Vui lòng nhập hoặc chọn bộ phận.");
      return;
    }

    const needsCaptain =
      activeActivity === "da_bong" || activeActivity === "keo_co";
    if (needsCaptain && !captainName.trim()) {
      setErrorMsg("Vui lòng nhập tên đội trưởng.");
      return;
    }

    const cleanedMembers = members
      .map((m) => ({
        employee_id: (m.employee_id ?? "").trim().toUpperCase(),
        name: m.name.trim(),
        ...(activeActivity === "da_bong" || activeActivity === "keo_co"
          ? { weight: m.weight ?? null }
          : {}),
        ...(activeActivity === "cau_long" || activeActivity === "keo_co"
          ? { gender: m.gender ?? "nam" }
          : {}),
        ...(activeActivity === "keo_co"
          ? { role: m.role ?? "chinh_thuc" }
          : {}),
      }))
      .filter((m) => m.name.length > 0 || m.employee_id.length > 0);

    if (cleanedMembers.length === 0) {
      setErrorMsg("Vui lòng nhập ít nhất 1 thành viên.");
      return;
    }

    const missingEmpInfo = cleanedMembers.some(
      (m) => !m.employee_id || !m.name
    );
    if (missingEmpInfo) {
      setErrorMsg(
        "Vui lòng nhập đầy đủ Mã nhân viên và Họ tên cho tất cả thành viên."
      );
      return;
    }

    if (activeActivity === "da_bong") {
      const missingWeight = cleanedMembers.some(
        (m) => m.weight === null || m.weight === undefined || m.weight <= 0
      );
      if (missingWeight) {
        setErrorMsg("Vui lòng nhập đầy đủ cân nặng (kg) cho các thành viên đá bóng.");
        return;
      }
    }

    if (activeActivity === "keo_co") {
      const missingWeight = cleanedMembers.some(
        (m) => m.weight === null || m.weight === undefined || m.weight <= 0
      );
      if (missingWeight) {
        setErrorMsg(
          "Vui lòng nhập đầy đủ cân nặng (kg) cho tất cả thành viên Kéo co để kiểm tra hạng cân."
        );
        return;
      }

      const officials = cleanedMembers.filter((m) => m.role === "chinh_thuc");
      const reserves = cleanedMembers.filter((m) => m.role === "du_bi");
      const officialMen = officials.filter((m) => m.gender === "nam").length;
      const officialWomen = officials.filter((m) => m.gender === "nu").length;

      if (officials.length !== 8 || officialMen !== 4 || officialWomen !== 4) {
        setErrorMsg(
          `Đội hình thi đấu chính thức Kéo co bắt buộc đủ 8 VĐV gồm 4 Nam và 4 Nữ (hiện tại: ${officialMen} Nam, ${officialWomen} Nữ).`
        );
        return;
      }

      if (reserves.length > 7) {
        setErrorMsg("Số lượng VĐV dự bị Kéo co tối đa là 7 người.");
        return;
      }

      const totalOfficialWeight = officials.reduce(
        (sum, m) => sum + (m.weight ?? 0),
        0
      );
      if (totalOfficialWeight > 520) {
        setErrorMsg(
          `Tổng cân nặng 8 VĐV chính thức là ${totalOfficialWeight} kg, vượt quá giới hạn tối đa 520 kg.`
        );
        return;
      }
    }

    if (activeActivity === "cau_long") {
      const requiredCount =
        badmintonType === "doi_nam_nu" && hasBadmintonPartner ? 2 : 1;
      if (cleanedMembers.length !== requiredCount) {
        setErrorMsg(
          requiredCount === 2
            ? "Bạn đã tích có đồng đội, vui lòng nhập đủ 2 thành viên."
            : "Vui lòng nhập đầy đủ thông tin VĐV."
        );
        return;
      }
    }

    let cleanedProducts: CreativeProduct[] | null = null;
    if (activeActivity === "creative_lab") {
      // Kiểm tra quy tắc: mỗi người chỉ tham gia 01 đội trong Creative Lab (theo Mã NV và Họ tên)
      const existingCreativeTeams = existingRegistrations.filter(
        (r) => r.activity_type === "creative_lab"
      );
      const registeredEmpIds = new Map<string, string>();
      const registeredNames = new Map<string, string>();
      for (const reg of existingCreativeTeams) {
        for (const m of reg.members ?? []) {
          if (m.employee_id) {
            registeredEmpIds.set(
              normalizeEmpId(m.employee_id),
              reg.team_name
            );
          }
          if (m.name) {
            registeredNames.set(normalizeName(m.name), reg.team_name);
          }
        }
      }

      const seenEmpIds = new Set<string>();
      for (const m of cleanedMembers) {
        const normId = normalizeEmpId(m.employee_id);
        if (seenEmpIds.has(normId)) {
          setErrorMsg(
            `Mã nhân viên "${m.employee_id}" (${m.name}) bị trùng lặp trong danh sách đội.`
          );
          return;
        }
        seenEmpIds.add(normId);

        const existingTeamById = registeredEmpIds.get(normId);
        if (existingTeamById) {
          setErrorMsg(
            `Nhân viên "${m.employee_id} - ${m.name}" đã tham gia đội "${existingTeamById}" ở Creative Lab. Quy định: mỗi người chỉ tham gia 01 đội.`
          );
          return;
        }

        const existingTeamByName = registeredNames.get(normalizeName(m.name));
        if (existingTeamByName) {
          setErrorMsg(
            `Thành viên "${m.name}" đã tham gia đội "${existingTeamByName}" ở Creative Lab. Quy định: mỗi người chỉ tham gia 01 đội.`
          );
          return;
        }
      }

      cleanedProducts = products.map((p) => ({
        name: p.name.trim(),
        meaning: p.meaning.trim(),
      }));

      const incompleteProduct = cleanedProducts.some(
        (p) => !p.name || !p.meaning
      );
      if (incompleteProduct) {
        setErrorMsg(
          "Mỗi đội Creative Lab cần điền đầy đủ tên và ý nghĩa cho cả 3 sản phẩm."
        );
        return;
      }
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setSubmitting(true);
    try {
      const payload = {
        category_group: group,
        activity_type: activeActivity,
        sub_category: activeActivity === "cau_long" ? badmintonType : null,
        team_name: trimmedTeam,
        captain_name: captainName.trim() || null,
        department: finalDepartment,
        members: cleanedMembers,
        products: cleanedProducts,
      };

      const { error } = await supabase.from("registrations").insert(payload);
      if (error) {
        throw error;
      }

      setSuccessMsg(
        `Đăng ký thành công đội "${trimmedTeam}"! Chúc đội có một mùa Noel thật bùng nổ.`
      );
      resetForm();
      await onRegistered();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Đã có lỗi xảy ra khi lưu đăng ký.";
      setErrorMsg(`Không thể lưu đăng ký: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Chọn nhóm hoạt động lớn: A. Hội thao | B. Creative Lab | C. Ngôi sao bí ẩn | D. Vũ điệu Giáng Sinh */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => handleGroupChange("hoi_thao")}
          className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            group === "hoi_thao"
              ? "border-[#c93b3b]/45 bg-gradient-to-br from-[#eff8f3] via-white to-[#fdf2f2] shadow-xs ring-1 ring-[#c93b3b]/15"
              : "border-slate-200 bg-white hover:border-red-200"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              group === "hoi_thao"
                ? "bg-gradient-to-br from-[#c93b3b] to-[#1f7a4c] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#c93b3b]">
              Hạng mục A
            </p>
            <h2 className="text-base font-bold text-slate-900">HỘI THAO</h2>
            <p className="text-xs text-slate-500">
              Đá bóng, Cầu lông, Kéo co
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#165b38]">
              <span>{stats.hoiThao.teams} đội</span>
              <span>•</span>
              <span>{stats.hoiThao.members} thành viên</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupChange("creative_lab")}
          className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            group === "creative_lab"
              ? "border-[#c93b3b]/45 bg-gradient-to-br from-[#eff8f3] via-white to-[#fdf2f2] shadow-xs ring-1 ring-[#c93b3b]/15"
              : "border-slate-200 bg-white hover:border-red-200"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              group === "creative_lab"
                ? "bg-gradient-to-br from-[#c93b3b] to-[#1f7a4c] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#c93b3b]">
              Hạng mục B
            </p>
            <h2 className="text-base font-bold text-slate-900">
              CREATIVE LAB
            </h2>
            <p className="text-xs text-slate-500">
              Sáng tạo 3 sản phẩm & ý nghĩa
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#165b38]">
                <span>{stats.byActivity.creative_lab.teams} đội</span>
                <span>•</span>
                <span>{stats.byActivity.creative_lab.members} thành viên</span>
              </span>
              {settingsByActivity.creative_lab?.is_locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#c93b3b]">
                  🔒 Đã khoá
                </span>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupChange("ngoi_sao_bi_an")}
          className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            group === "ngoi_sao_bi_an"
              ? "border-[#c93b3b]/45 bg-gradient-to-br from-[#eff8f3] via-white to-[#fdf2f2] shadow-xs ring-1 ring-[#c93b3b]/15"
              : "border-slate-200 bg-white hover:border-red-200"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              group === "ngoi_sao_bi_an"
                ? "bg-gradient-to-br from-[#c93b3b] to-[#1f7a4c] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#c93b3b]">
              Hạng mục C
            </p>
            <h2 className="text-base font-bold text-slate-900">
              NGÔI SAO BÍ ẨN
            </h2>
            <p className="text-xs text-slate-500">
              The Hidden Star • Đăng ký / Casting
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-[#c93b3b]">
                <span>
                  {stats.byActivity.ngoi_sao_bi_an.teams} thí sinh đã đăng ký
                </span>
              </span>
              {settingsByActivity.ngoi_sao_bi_an?.is_locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#c93b3b]">
                  🔒 Đã khoá
                </span>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleGroupChange("vu_dieu_giang_sinh")}
          className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
            group === "vu_dieu_giang_sinh"
              ? "border-[#c93b3b]/45 bg-gradient-to-br from-[#eff8f3] via-white to-[#fdf2f2] shadow-xs ring-1 ring-[#c93b3b]/15"
              : "border-slate-200 bg-white hover:border-red-200"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              group === "vu_dieu_giang_sinh"
                ? "bg-gradient-to-br from-[#c93b3b] to-[#1f7a4c] text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Music className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#c93b3b]">
              Hạng mục D
            </p>
            <h2 className="text-base font-bold text-slate-900">
              VŨ ĐIỆU GIÁNG SINH
            </h2>
            <p className="text-xs text-slate-500">
              Văn nghệ tập thể • ≤ 5 phút
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#165b38]">
                <span>
                  {stats.byActivity.vu_dieu_giang_sinh.teams} tiết mục •{" "}
                  {stats.byActivity.vu_dieu_giang_sinh.members} TV
                </span>
              </span>
              {settingsByActivity.vu_dieu_giang_sinh?.is_locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#c93b3b]">
                  🔒 Đã khoá
                </span>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-2xl border border-red-100/80 bg-white p-5 shadow-sm sm:p-7 space-y-6"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#c93b3b] via-[#e05252] to-[#1f7a4c]"
        />
        {/* Chọn môn thi đấu nếu là Hội thao */}
        {group === "hoi_thao" && (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Chọn bộ môn thi đấu
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {(
                [
                  { id: "da_bong", label: "⚽ Đá bóng" },
                  { id: "cau_long", label: "🏸 Cầu lông" },
                  { id: "keo_co", label: "💪 Kéo co" },
                ] as const
              ).map((item) => {
                const s = stats.byActivity[item.id];
                const isSportLocked = settingsByActivity[item.id]?.is_locked;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSportChange(item.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-all cursor-pointer sm:px-3 sm:text-sm ${
                      sport === item.id
                        ? "border-[#1f7a4c] bg-[#1f7a4c] text-white shadow-xs"
                        : "border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-emerald-50/60"
                    }`}
                  >
                    <span>
                      {item.label} {isSportLocked ? "🔒" : ""}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        sport === item.id
                          ? "text-emerald-100"
                          : "text-slate-500"
                      }`}
                    >
                      {s.teams} đội • {s.members} TV
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Cơ cấu giải thưởng Hội thao */}
        {group === "hoi_thao" && <SportsPrizeBox sport={sport} />}

        {/* Thể lệ Cầu lông, Kéo co, Ngôi sao bí ẩn & Vũ điệu Giáng Sinh */}
        {(activeActivity === "cau_long" ||
          activeActivity === "keo_co" ||
          activeActivity === "ngoi_sao_bi_an" ||
          activeActivity === "vu_dieu_giang_sinh") && (
          <ActivityRulesBox activity={activeActivity} />
        )}

        {/* Trạng thái khoá hoặc Form đăng ký */}
        {isCurrentActivityLocked ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-5 text-center space-y-2">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-[#c93b3b]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-[#c93b3b]">
              Cổng đăng ký {ACTIVITY_LABELS[activeActivity]} đã đóng
            </h3>
            <p className="text-xs text-slate-600">
              {currentSetting?.lock_note
                ? currentSetting.lock_note
                : "Ban Tổ Chức đã khoá đăng ký cho hạng mục này. Vui lòng theo dõi lịch thi đấu và kết quả bên dưới (nếu có)."}
            </p>
          </div>
        ) : (
          <>
            {/* Form riêng cho Hạng mục D: Vũ Điệu Giáng Sinh */}
            {activeActivity === "vu_dieu_giang_sinh" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Bộ phận <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Ví dụ: Dệt Kim / Nhuộm / Văn Phòng..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Tên tiết mục <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={danceActName}
                      onChange={(e) => setDanceActName(e.target.value)}
                      placeholder="Ví dụ: Nhảy hiện đại Jingle Bell Rock"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Thời lượng tiết mục (phút — tối đa 5 phút){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      max={5}
                      step="0.5"
                      value={danceDuration}
                      onChange={(e) => setDanceDuration(e.target.value)}
                      placeholder="Ví dụ: 4.5"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Số lượng thành viên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      step={1}
                      value={danceMemberCount}
                      onChange={(e) => setDanceMemberCount(e.target.value)}
                      placeholder="Ví dụ: 8"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                    {Number(danceMemberCount) >= 1 && (
                      <p className="mt-1 text-xs font-medium text-[#165b38]">
                        💰 Mức hỗ trợ văn nghệ dự kiến:{" "}
                        <strong>
                          {getDanceSupportTier(Number(danceMemberCount))}
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      SĐT liên hệ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={dancePhone}
                      onChange={(e) => setDancePhone(e.target.value)}
                      placeholder="Số điện thoại người đại diện tiết mục"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </div>
                </div>
              </div>
            ) : activeActivity === "ngoi_sao_bi_an" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Mã nhân viên (Mã NV) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={starEmpId}
                  onChange={(e) => setStarEmpId(e.target.value)}
                  placeholder="Ví dụ: LC1234"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={starName}
                  onChange={(e) => setStarName(e.target.value)}
                  placeholder="Họ và tên thí sinh"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Bộ phận <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Ví dụ: Dệt Kim / Nhuộm / Văn Phòng..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Ca làm <span className="text-red-500">*</span>
                </label>
                <select
                  value={starShift}
                  onChange={(e) => setStarShift(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                >
                  {HIDDEN_STAR_SHIFTS.map((shift) => (
                    <option key={shift} value={shift}>
                      {shift}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Loại tài năng dự thi <span className="text-red-500">*</span>
                </label>
                <select
                  value={starTalent}
                  onChange={(e) => setStarTalent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                >
                  {HIDDEN_STAR_TALENTS.map((talent) => (
                    <option key={talent} value={talent}>
                      {talent}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Mô tả tiết mục (2–3 câu) <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={starDescription}
                  onChange={(e) => setStarDescription(e.target.value)}
                  placeholder="Mô tả ngắn gọn tiết mục dự kiến (tên bài hát/điệu nhảy/kỹ năng, thời lượng 3–4 phút, đạo cụ nếu có)..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Người hỗ trợ (nếu có — không bắt buộc)
                </label>
                <input
                  type="text"
                  value={starSupporters}
                  onChange={(e) => setStarSupporters(e.target.value)}
                  placeholder="Ghi rõ Họ tên & Mã NV người hỗ trợ để BTC quản lý bảo mật"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
          </div>
        ) : (
          <>

        {/* Ghi chú quy định Creative Lab */}
        {group === "creative_lab" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">Lưu ý Creative Lab:</span> Mỗi
              người chỉ được tham gia <strong>01 đội</strong> duy nhất và mỗi
              đội cần đăng ký <strong>03 sản phẩm</strong> kèm ý nghĩa.
            </div>
          </div>
        )}

        {/* Phân loại Cầu lông */}
        {activeActivity === "cau_long" && (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Phân loại nội dung Cầu lông <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {BADMINTON_SUBCATEGORIES.map((sub) => {
                const subStat = stats.byBadminton[sub.value];
                return (
                  <button
                    key={sub.value}
                    type="button"
                    onClick={() => handleBadmintonTypeChange(sub.value)}
                    className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                      badmintonType === sub.value
                        ? "border-red-600 bg-red-50 text-red-700 font-semibold"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>
                      {sub.value === "doi_nam_nu"
                        ? `${sub.label} (1–2 VĐV)`
                        : `${sub.label} (${sub.memberCount} VĐV)`}
                    </span>
                    <span className="text-[11px] font-medium opacity-80">
                      Đã đăng ký: {subStat.teams}{" "}
                      {sub.value === "doi_nam_nu" ? "cặp" : "VĐV"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Thông tin chung của đội */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Tên đội <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Ví dụ: Liên Châu United"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Bộ phận <span className="text-red-500">*</span>
            </label>
            {group === "creative_lab" ? (
              <select
                value={creativeDepartment}
                onChange={(e) => setCreativeDepartment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
              >
                {CREATIVE_LAB_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Ví dụ: Dệt Kim / Văn Phòng / Nhuộm..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
                required
              />
            )}
          </div>

          {activeActivity !== "cau_long" && (
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                {activeActivity === "creative_lab"
                  ? "Đội trưởng / Người đại diện (tuỳ chọn)"
                  : "Đội trưởng"}{" "}
                {(activeActivity === "da_bong" ||
                  activeActivity === "keo_co") && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                type="text"
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                placeholder="Họ và tên đội trưởng"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
                required={
                  activeActivity === "da_bong" || activeActivity === "keo_co"
                }
              />
            </div>
          )}
        </div>

        {/* Danh sách thành viên */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1f7a4c]" />
              <label className="text-sm font-semibold text-slate-700">
                {activeActivity === "cau_long"
                  ? "Thành viên thi đấu"
                  : activeActivity === "da_bong"
                    ? "Danh sách thành viên & Cân nặng (kg)"
                    : activeActivity === "keo_co"
                      ? "Đội hình Kéo co (8 chính thức: 4 Nam, 4 Nữ + tối đa 7 dự bị)"
                      : "Danh sách thành viên"}{" "}
                <span className="text-red-500">*</span>
              </label>
            </div>

            {activeActivity !== "cau_long" &&
              !(activeActivity === "keo_co" && members.length >= 15) && (
                <button
                  type="button"
                  onClick={addMemberRow}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#1f7a4c] transition hover:bg-emerald-100 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {activeActivity === "keo_co"
                      ? "Thêm VĐV dự bị"
                      : "Thêm thành viên"}
                  </span>
                </button>
              )}
          </div>

          {activeActivity === "keo_co" &&
            (() => {
              const officials = members.filter((m) => m.role === "chinh_thuc");
              const reserves = members.filter((m) => m.role === "du_bi");
              const menCount = officials.filter(
                (m) => m.gender === "nam"
              ).length;
              const womenCount = officials.filter(
                (m) => m.gender === "nu"
              ).length;
              const totalWeight = officials.reduce(
                (sum, m) => sum + (m.weight ?? 0),
                0
              );
              const overWeight = totalWeight > 520;
              return (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-100 bg-[#f6fbf8] px-3.5 py-2.5 text-xs">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      officials.length === 8 &&
                      menCount === 4 &&
                      womenCount === 4
                        ? "bg-emerald-100 text-[#165b38]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Chính thức: {officials.length}/8 ({menCount} Nam,{" "}
                    {womenCount} Nữ)
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      overWeight
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-[#165b38]"
                    }`}
                  >
                    Tổng cân chính thức: {totalWeight} / 520 kg
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                    Dự bị: {reserves.length}/7
                  </span>
                </div>
              );
            })()}

          {activeActivity === "cau_long" && badmintonType === "doi_nam_nu" && (
            <label className="flex items-center gap-2.5 rounded-xl border border-red-100 bg-red-50/50 px-3.5 py-2.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasBadmintonPartner}
                onChange={(e) => handleBadmintonPartnerToggle(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#1f7a4c] focus:ring-[#1f7a4c]"
              />
              <span>
                <strong>Đã có đồng đội</strong> (tích chọn để điền thêm thông
                tin đồng đội; bỏ trống nếu đăng ký cá nhân để BTC bốc thăm ghép
                cặp)
              </span>
            </label>
          )}

          <div className="space-y-2.5">
            {members.map((member, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 sm:flex-row sm:items-center sm:border-0 sm:bg-transparent sm:p-0"
              >
                <div className="flex items-center gap-2 sm:w-36 sm:shrink-0">
                  <span className="w-5 text-center text-xs font-semibold text-slate-400">
                    {index + 1}.
                  </span>
                  <input
                    type="text"
                    value={member.employee_id ?? ""}
                    onChange={(e) =>
                      updateMember(index, "employee_id", e.target.value)
                    }
                    placeholder="Mã NV"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm uppercase outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                </div>

                <input
                  type="text"
                  value={member.name}
                  onChange={(e) => updateMember(index, "name", e.target.value)}
                  placeholder={
                    activeActivity === "cau_long" &&
                    badmintonType === "doi_nam_nu"
                      ? `Họ tên VĐV ${index + 1}`
                      : `Họ tên thành viên ${index + 1}`
                  }
                  className="w-full flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                  required
                />

                <div className="flex flex-wrap items-center justify-end gap-2">
                  {activeActivity === "cau_long" &&
                    badmintonType === "doi_nam_nu" && (
                      <select
                        value={member.gender ?? "nam"}
                        onChange={(e) =>
                          updateMember(index, "gender", e.target.value)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1f7a4c]"
                      >
                        <option value="nam">Nam</option>
                        <option value="nu">Nữ</option>
                      </select>
                    )}

                  {activeActivity === "keo_co" && (
                    <>
                      <select
                        value={member.gender ?? "nam"}
                        onChange={(e) =>
                          updateMember(index, "gender", e.target.value)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1f7a4c]"
                      >
                        <option value="nam">Nam</option>
                        <option value="nu">Nữ</option>
                      </select>
                      <select
                        value={member.role ?? "chinh_thuc"}
                        onChange={(e) =>
                          updateMember(index, "role", e.target.value)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#1f7a4c]"
                      >
                        <option value="chinh_thuc">Chính thức</option>
                        <option value="du_bi">Dự bị</option>
                      </select>
                    </>
                  )}

                  {(activeActivity === "da_bong" ||
                    activeActivity === "keo_co") && (
                    <div className="relative flex-1 sm:w-28 sm:flex-none">
                      <input
                        type="number"
                        min={20}
                        max={200}
                        step="0.5"
                        value={member.weight ?? ""}
                        onChange={(e) =>
                          updateMember(index, "weight", e.target.value)
                        }
                        placeholder="Cân nặng"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 pr-8 text-sm outline-none transition focus:border-[#1f7a4c] focus:ring-2 focus:ring-emerald-100"
                        required
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                        kg
                      </span>
                    </div>
                  )}
                  {activeActivity !== "cau_long" && members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMemberRow(index)}
                      title="Xoá thành viên"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Sản phẩm cho Creative Lab */}
        {activeActivity === "creative_lab" && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Danh sách 03 sản phẩm dự thi{" "}
                <span className="text-red-500">*</span>
              </h3>
              <p className="text-xs text-slate-500">
                Mỗi đội bắt buộc đăng ký 3 sản phẩm và nêu rõ ý nghĩa của từng
                sản phẩm.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {products.map((product, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 space-y-3"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1d7a4c]">
                    Sản phẩm {index + 1}
                  </div>
                  <input
                    type="text"
                    value={product.name}
                    onChange={(e) =>
                      updateProduct(index, "name", e.target.value)
                    }
                    placeholder={`Tên sản phẩm ${index + 1}`}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                  <textarea
                    rows={2}
                    value={product.meaning}
                    onChange={(e) =>
                      updateProduct(index, "meaning", e.target.value)
                    }
                    placeholder={`Ý nghĩa sản phẩm ${index + 1}...`}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-[#1d7a4c] focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                </div>
              ))}
            </div>
          </div>
        )}
          </>
        )}

        {/* Thông báo lỗi / thành công */}
        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1d7a4c]" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f7a4c] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#165b38] disabled:opacity-60 cursor-pointer sm:w-auto"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? "Đang gửi đăng ký..." : "Gửi đăng ký"}</span>
          </button>
        </div>
          </>
        )}

        {/* Lịch thi đấu & Kết quả cho Hội thao (nếu đã cài đặt) */}
        {group === "hoi_thao" && activeSportSchedules.length > 0 && (
          <PublicScheduleSection
            sport={sport}
            schedules={activeSportSchedules}
          />
        )}
      </form>
    </div>
  );
}
