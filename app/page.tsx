"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
  loadMockRecords,
  createMockRecord,
  bulkCreateMockRecords,
  updateMockRecord,
  deleteMockRecord,
  bulkDeleteMockRecords,
} from "@/lib/mock-payroll";
import {
  DollarSign,
  Clock,
  HeartPulse,
  Banknote,
  Users,
  Search,
  Calendar,
  TrendingUp,
  CheckCircle2,
  PieChart as PieChartIcon,
  BarChart3,
  Briefcase,
  Layers,
  Sparkles,
  FileSpreadsheet,
  Info,
  Activity,
  PlusCircle,
  X,
  Save,
  UserPlus,
  ChevronDown,
  Pencil,
  Trash2,
  Trash,
  Loader2,
  CheckSquare,
  Square,
  Download,
  Upload,
  Filter,
  LogOut,
  AlertTriangle,
} from "lucide-react";

// Types & Interfaces
const MONTHS_LIST = [
  { value: "Jan", label: "Bulan Januari" },
  { value: "Feb", label: "Bulan Februari" },
  { value: "Mar", label: "Bulan Maret" },
  { value: "Apr", label: "Bulan April" },
  { value: "Mei", label: "Bulan Mei" },
  { value: "Jun", label: "Bulan Juni" },
  { value: "Jul", label: "Bulan Juli" },
  { value: "Agu", label: "Bulan Agustus" },
  { value: "Sep", label: "Bulan September" },
  { value: "Okt", label: "Bulan Oktober" },
  { value: "Nov", label: "Bulan November" },
  { value: "Des", label: "Bulan Desember" },
] as const;

type MonthType = (typeof MONTHS_LIST)[number]["value"] | "All";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS_LIST = Array.from({ length: 11 }, (_, i) =>
  (CURRENT_YEAR - 5 + i).toString(),
);

const LOCATIONS = ["Sukabumi"] as const;

const CANONICAL_DIVISIONS = [
  "Engineering",
  "Production",
  "Quality Assurance",
  "Warehouse",
  "HRGA",
  "PPIC",
  "EHS",
] as const;

type DivisionName = (typeof CANONICAL_DIVISIONS)[number];

interface EmployeeRecord {
  id: string;
  nik: string;
  name: string;
  gender: "Male" | "Female";
  status: "Permanent" | "Contract";
  division: DivisionName;
  dept: string;
  location: string;
  month: MonthType;
  year: string; // e.g. "2026", "2027"
  basicSalary: number;
  otHours: number;
  otAmount: number;
  medicalAmount: number;
  medicalType: "Outpatient" | "Inpatient";
  irregularBonus: number;
  workingHoursPerDay: number;
  attendanceStatus: "Hadir" | "Cuti" | "Ijin" | "Sakit";
}

interface DeptOvertime {
  name: string;
  code: string;
  percentage: number;
  hours: number;
  category: "Production" | "Safety & Eng" | "Admin & Sales";
  rank: number;
}

interface DivisionSalary {
  division: string;
  amount: number;
  headcount: number;
  color: string;
  percent: number;
}

export default function CompleteDropdownPayrollDashboard() {
  // Prevent SSR Hydration Mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(
        "payroll_dashboard_activeTab",
      ) as "overview" | "breakdown" | "employees" | null;
      if (
        saved === "overview" ||
        saved === "breakdown" ||
        saved === "employees"
      ) {
        setActiveTab(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  // State Filters & Active Sub Menu Tab
  const [selectedMonth, setSelectedMonth] = useState<MonthType>("All");
  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [selectedLocation, setSelectedLocation] = useState<string>("Sukabumi");
  const [selectedDept, setSelectedDept] = useState<string>("All");
  const [deptCategory, setDeptCategory] = useState<
    "All" | "Production" | "Safety & Eng" | "Admin & Sales"
  >("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<
    "overview" | "breakdown" | "employees"
  >("overview");
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem("payroll_dashboard_activeTab", activeTab);
  }, [activeTab, mounted]);

  // Unified Vintage Toast System
  const [toastState, setToastState] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "success",
  ) => {
    setToastState({ message, type });
    setTimeout(() => setToastState(null), 4000);
  };

  // Custom Vintage Confirm Modal System
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant: "danger" | "warning" | "info";
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    variant: "danger",
    confirmText: "Ya, Lanjutkan",
    onConfirm: () => {},
  });

  const triggerConfirmModal = ({
    title,
    message,
    variant = "danger",
    confirmText = "Ya, Lanjutkan",
    onConfirm,
  }: {
    title: string;
    message: string;
    variant?: "danger" | "warning" | "info";
    confirmText?: string;
    onConfirm: () => void;
  }) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      variant,
      confirmText,
      onConfirm: () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        onConfirm();
      },
    });
  };

  // File Input Refs for Excel Import
  const payrollFileInputRef = useRef<HTMLInputElement>(null);
  const employeesFileInputRef = useRef<HTMLInputElement>(null);

  // Selection, Edit & Loading State for Database CRUD
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Fetch records from local dummy store (Demo Mode)
  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      const data = loadMockRecords();
      setRecords(data as EmployeeRecord[]);
    } catch (error) {
      console.error("Error loading mock records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Initial Master Dataset state
  const [records, setRecords] = useState<EmployeeRecord[]>([]);

  // Form Input Fields State
  const [formData, setFormData] = useState<Partial<EmployeeRecord>>({
    nik: "EMP-202409",
    name: "",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 8000000,
    otHours: 15,
    otAmount: 750000,
    medicalAmount: 350000,
    medicalType: "Outpatient",
    irregularBonus: 1000000,
    workingHoursPerDay: 8.5,
    attendanceStatus: "Hadir",
  });

  // All 7 departments canonical list for Sukabumi
  const CANONICAL_DEPTS = [
    "OPR_Engineering",
    "OPR_Production Ice Cream",
    "OPR_Quality Assurance",
    "OPR_Warehouse",
    "OPR_HRGA",
    "OPR_PPIC",
    "OPR_EHS",
  ];

  // Unique Department List — canonical 7 merged with any extra from DB
  const departmentList = Array.from(
    new Set([...CANONICAL_DEPTS, ...records.map((r) => r.dept)]),
  )
    .filter(Boolean)
    .sort();

  const normalizeDivision = (value?: string): DivisionName => {
    const normalized = String(value || "").trim();

    if (CANONICAL_DIVISIONS.includes(normalized as DivisionName)) {
      return normalized as DivisionName;
    }

    switch (normalized) {
      case "OPR Engineering":
      case "Engineering":
        return "Engineering";
      case "OPR Production":
      case "MFG Operation":
      case "Operations":
        return "Production";
      case "OPR Quality":
      case "OPR Quality Assurance":
      case "Quality":
      case "SLS Sales":
        return "Quality Assurance";
      case "OPR Warehouse":
      case "ADM Fin & Acc":
        return "Warehouse";
      case "OPR HRGA":
      case "ADM HR":
        return "HRGA";
      case "OPR PPIC":
        return "PPIC";
      case "OPR EHS":
        return "EHS";
      default:
        return "Production";
    }
  };

  // Calculate Aggregated Metrics dynamically using filtered values
  const filteredRecords = records.filter(
    (r) =>
      (selectedMonth === "All" || r.month === selectedMonth) &&
      (selectedYear === "All" || r.year === selectedYear) &&
      (selectedLocation === "All" ||
        selectedLocation === "Sukabumi" ||
        r.location === selectedLocation) &&
      (selectedDept === "All" || r.dept === selectedDept) &&
      (searchQuery === "" ||
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.nik.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.dept.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  // ── UNIFIED EXCEL EXPORT & IMPORT HANDLERS ────────────────────────────────
  const exportToExcel = (
    dataToExport: EmployeeRecord[],
    filenamePrefix: string,
  ) => {
    // Map exactly to Form fields for clean export/import parity
    const exportData = dataToExport.map((item, index) => ({
      No: index + 1,
      NIK: item.nik,
      "Nama Karyawan": item.name,
      Gender: item.gender,
      "Status Karyawan": item.status,
      "Divisi Utama": item.division,
      Departemen: item.dept,
      Bulan: item.month,
      Tahun: item.year,
      "Gaji Gak Pokok Gaji (Rp)": item.basicSalary,
      "Gaji Pokok (Rp)": item.basicSalary,
      "Jam Lembur (Hrs)": item.otHours,
      "Nominal Lembur (Rp)": item.otAmount,
      "Klaim Medis (Rp)": item.medicalAmount,
      "Tipe Klaim Medis":
        item.medicalType === "Inpatient" ? "Rawat Inap" : "Rawat Jalan",
      "Bonus/THR (Irreguler Rp)": item.irregularBonus,
      "Rata-rata Jam Kerja/Hari": item.workingHoursPerDay,
      "Status Kehadiran": item.attendanceStatus,
    }));

    // Clean up key name for basic salary
    const formattedExportData = exportData.map(
      ({ "Gaji Gak Pokok Gaji (Rp)": _, ...rest }) => rest,
    );

    const worksheet = XLSX.utils.json_to_sheet(formattedExportData);
    worksheet["!cols"] = [
      { wch: 5 }, // No
      { wch: 14 }, // NIK
      { wch: 22 }, // Nama
      { wch: 10 }, // Gender
      { wch: 15 }, // Status Karyawan
      { wch: 18 }, // Divisi Utama
      { wch: 24 }, // Departemen
      { wch: 8 }, // Bulan
      { wch: 8 }, // Tahun
      { wch: 16 }, // Gaji Pokok
      { wch: 14 }, // Jam Lembur
      { wch: 16 }, // Nominal Lembur
      { wch: 16 }, // Klaim Medis
      { wch: 18 }, // Bonus/THR
      { wch: 18 }, // Jam Kerja/Hari
      { wch: 16 }, // Status Kehadiran
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Sukabumi");
    const timestamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(
      workbook,
      `${filenamePrefix}_Sukabumi_${selectedMonth}_${selectedYear}_${timestamp}.xlsx`,
    );
  };

  const downloadUnifiedTemplate = () => {
    const templateData = [
      {
        NIK: "EMP-202410",
        "Nama Karyawan": "Budi Santoso",
        Gender: "Male",
        "Status Karyawan": "Permanent",
        "Divisi Utama": "Production",
        Departemen: "OPR_Production Ice Cream",
        Bulan: "Apr",
        Tahun: "2026",
        "Gaji Pokok (Rp)": 8500000,
        "Jam Lembur (Hrs)": 24,
        "Nominal Lembur (Rp)": 1200000,
        "Klaim Medis (Rp)": 450000,
        "Bonus/THR (Irreguler Rp)": 2500000,
        "Rata-rata Jam Kerja/Hari": 8.8,
        "Status Kehadiran": "Hadir",
      },
      {
        NIK: "EMP-202411",
        "Nama Karyawan": "Siti Rahmawati",
        Gender: "Female",
        "Status Karyawan": "Contract",
        "Divisi Utama": "HRGA",
        Departemen: "OPR_HRGA",
        Bulan: "Apr",
        Tahun: "2026",
        "Gaji Pokok (Rp)": 7500000,
        "Jam Lembur (Hrs)": 10,
        "Nominal Lembur (Rp)": 500000,
        "Klaim Medis (Rp)": 200000,
        "Bonus/THR (Irreguler Rp)": 500000,
        "Rata-rata Jam Kerja/Hari": 8.0,
        "Status Kehadiran": "Cuti",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    ws["!cols"] = [
      { wch: 14 },
      { wch: 22 },
      { wch: 10 },
      { wch: 15 },
      { wch: 18 },
      { wch: 24 },
      { wch: 8 },
      { wch: 8 },
      { wch: 16 },
      { wch: 14 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 18 },
      { wch: 16 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Sukabumi");
    XLSX.writeFile(wb, "Template_Import_Sukabumi.xlsx");
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawData: any[] = XLSX.utils.sheet_to_json(ws);

        if (!rawData || rawData.length === 0) {
          alert("File Excel kosong atau format tidak valid!");
          return;
        }

        const parsedRecords = rawData.map((row: any, idx: number) => {
          const nik = row["NIK"] || row["nik"] || `EMP-${Date.now()}-${idx}`;
          const name =
            row["Nama Karyawan"] ||
            row["Nama"] ||
            row["name"] ||
            `Karyawan ${idx + 1}`;
          const genderStr = String(
            row["Gender"] || row["gender"] || "Male",
          ).toLowerCase();
          const gender =
            genderStr.includes("fem") || genderStr.includes("wanita")
              ? "Female"
              : "Male";
          const statusStr = String(
            row["Status Karyawan"] ||
              row["Status"] ||
              row["status"] ||
              "Permanent",
          ).toLowerCase();
          const status =
            statusStr.includes("cont") || statusStr.includes("kontrak")
              ? "Contract"
              : "Permanent";
          const division = normalizeDivision(
            row["Divisi Utama"] || row["division"],
          );
          const dept = row["Departemen"] || row["dept"] || "OPR_Production L&B";
          const location = "Sukabumi";
          const month = row["Bulan"] || row["month"] || "Apr";
          const year = String(row["Tahun"] || row["year"] || "2026");

          const basicSalary = Number(
            row["Gaji Pokok (Rp)"] ||
              row["Gaji Pokok"] ||
              row["basicSalary"] ||
              7500000,
          );
          const otHours = Number(
            row["Jam Lembur (Hrs)"] || row["Jam Lembur"] || row["otHours"] || 0,
          );
          const otAmount = Number(
            row["Nominal Lembur (Rp)"] ||
              row["Nominal Lembur"] ||
              row["otAmount"] ||
              0,
          );
          const medicalAmount = Number(
            row["Klaim Medis (Rp)"] ||
              row["Klaim Gaji Medis"] ||
              row["medicalAmount"] ||
              0,
          );
          const medicalType = "Outpatient";
          const irregularBonus = Number(
            row["Bonus/THR (Irreguler Rp)"] ||
              row["Bonus"] ||
              row["irregularBonus"] ||
              0,
          );
          const workingHoursPerDay = Number(
            row["Rata-rata Jam Kerja/Hari"] ||
              row["Jam Kerja"] ||
              row["workingHoursPerDay"] ||
              8.5,
          );
          const attendanceStatus =
            row["Status Kehadiran"] ||
            row["Status Presensi"] ||
            row["attendanceStatus"] ||
            "Hadir";

          return {
            nik,
            name,
            gender,
            status,
            division,
            dept,
            location,
            month,
            year,
            basicSalary,
            otHours,
            otAmount,
            medicalAmount,
            medicalType,
            irregularBonus,
            workingHoursPerDay,
            attendanceStatus,
          };
        });

        setIsLoading(true);

        const updated = bulkCreateMockRecords(
          parsedRecords as Partial<EmployeeRecord>[],
        );
        setRecords(updated as EmployeeRecord[]);
        showToast(
          `Berhasil mengimpor ${parsedRecords.length} data karyawan ke mode demo!`,
          "success",
        );
      } catch (err) {
        console.error("Error parsing Excel:", err);
        alert("Terjadi kesalahan saat membaca file Excel.");
      } finally {
        setIsLoading(false);
        e.target.value = "";
      }
    };

    reader.readAsBinaryString(file);
  };

  // ── REAL AGGREGATIONS FROM DATABASE RECORDS ────────────────────────────────

  // KPI Totals — sum directly from filteredRecords (no multipliers)
  const totalSalariesCalc = filteredRecords.reduce(
    (acc, r) => acc + r.basicSalary,
    0,
  );
  const totalOvertimeCalc = filteredRecords.reduce(
    (acc, r) => acc + r.otAmount,
    0,
  );
  const totalMedicalCalc = filteredRecords.reduce(
    (acc, r) => acc + r.medicalAmount,
    0,
  );
  const totalIrregularCalc = filteredRecords.reduce(
    (acc, r) => acc + r.irregularBonus,
    0,
  );
  const totalPayoutCalc =
    totalSalariesCalc +
    totalOvertimeCalc +
    totalMedicalCalc +
    totalIrregularCalc;

  // Gender Demographics — real count
  const totalMale = filteredRecords.filter((r) => r.gender === "Male").length;
  const totalFemale = filteredRecords.filter(
    (r) => r.gender === "Female",
  ).length;
  // Use filteredRecords.length as the authoritative total so UI stays consistent
  const totalEmployees = filteredRecords.length;

  // Realtime KPI helpers
  const totalOvertimeHours = filteredRecords.reduce(
    (acc, r) => acc + (Number(r.otHours) || 0),
    0,
  );

  // Salary percent change vs previous month (best-effort). If month not selected, compare year-over-year if possible.
  const MONTH_ORDER = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  let salaryPctChange = 0;
  let salaryChangeLabel = "vs tahun lalu";
  try {
    if (selectedMonth !== "All") {
      const idx = MONTH_ORDER.indexOf(selectedMonth);
      const prevIdx = (idx - 1 + 12) % 12;
      const prevMonth = MONTH_ORDER[prevIdx];
      const prevYear =
        idx === 0 && selectedYear !== "All"
          ? String(Number(selectedYear) - 1)
          : selectedYear;

      const prevSalary = records
        .filter(
          (r) =>
            (selectedYear === "All" || r.year === prevYear) &&
            (selectedLocation === "All" ||
              selectedLocation === "Sukabumi" ||
              r.location === selectedLocation) &&
            (selectedDept === "All" || r.dept === selectedDept) &&
            r.month === prevMonth,
        )
        .reduce((s, r) => s + (Number(r.basicSalary) || 0), 0);

      salaryPctChange =
        prevSalary > 0
          ? ((totalSalariesCalc - prevSalary) / prevSalary) * 100
          : 0;
      salaryChangeLabel = "vs bln lalu";
    } else if (selectedYear !== "All") {
      // Compare year-over-year total (selectedYear vs selectedYear-1)
      const prevYear = String(Number(selectedYear) - 1);
      const prevSalary = records
        .filter(
          (r) =>
            r.year === prevYear &&
            (selectedLocation === "All" ||
              selectedLocation === "Sukabumi" ||
              r.location === selectedLocation) &&
            (selectedDept === "All" || r.dept === selectedDept),
        )
        .reduce((s, r) => s + (Number(r.basicSalary) || 0), 0);
      salaryPctChange =
        prevSalary > 0
          ? ((totalSalariesCalc - prevSalary) / prevSalary) * 100
          : 0;
      salaryChangeLabel = "vs tahun lalu";
    }
  } catch (e) {
    salaryPctChange = 0;
  }

  // Medical approval proxy: percentage of records with a non-zero medical claim (best-effort without explicit approval flag)
  const medicalClaimCount = filteredRecords.filter(
    (r) => Number(r.medicalAmount) > 0,
  ).length;
  const medicalApprovalPct = totalEmployees
    ? Math.round((medicalClaimCount / totalEmployees) * 100)
    : 0;

  // Department Overtime List — computed from filteredRecords grouped by dept
  const deptOTMap: Record<
    string,
    { hours: number; category: "Production" | "Safety & Eng" | "Admin & Sales" }
  > = {};
  // Ensure canonical departments exist in the map (so Warehouse appears even with 0 hours)
  CANONICAL_DEPTS.forEach((d) => {
    const dl = d.toLowerCase();
    const cat: "Production" | "Safety & Eng" | "Admin & Sales" =
      dl.includes("production") || dl.includes("opr_production")
        ? "Production"
        : dl.includes("safety") ||
            dl.includes("engineering") ||
            dl.includes("quality") ||
            dl.includes("qa")
          ? "Safety & Eng"
          : "Admin & Sales";

    if (!deptOTMap[d]) deptOTMap[d] = { hours: 0, category: cat };
  });

  // Aggregate overtime hours from filtered records
  filteredRecords.forEach((r) => {
    const deptLower = String(r.dept || "").toLowerCase();
    const cat: "Production" | "Safety & Eng" | "Admin & Sales" =
      deptLower.includes("safety") ||
      deptLower.includes("engineering") ||
      deptLower.includes("quality") ||
      deptLower.includes("qa")
        ? "Safety & Eng"
        : deptLower.includes("production") ||
            deptLower.includes("opr_production")
          ? "Production"
          : "Admin & Sales";

    if (!deptOTMap[r.dept]) {
      deptOTMap[r.dept] = { hours: 0, category: cat };
    }
    deptOTMap[r.dept].hours += r.otHours;
  });

  const totalOTHoursAll =
    Object.values(deptOTMap).reduce((s, v) => s + v.hours, 0) || 1;

  const deptOvertimeList: DeptOvertime[] = Object.entries(deptOTMap)
    .sort((a, b) => b[1].hours - a[1].hours)
    .map(([name, val], i) => ({
      name,
      code: name, // Unique key matching exact department name to prevent React key collisions
      percentage: parseFloat(((val.hours / totalOTHoursAll) * 100).toFixed(1)),
      hours: val.hours,
      category: val.category,
      rank: i + 1,
    }));

  const filteredDepts = deptOvertimeList.filter(
    (d) => deptCategory === "All" || d.category === deptCategory,
  );

  // Show all departments for Rincian Gaji & Lembur, not just top 6
  const displayDeptsForBreakdown: DeptOvertime[] = filteredDepts;

  // Monthly Medical Trend — grouped from ALL records (not filtered by month, so full trend is visible)
  const medicalByMonth: Record<
    string,
    { outpatient: number; inpatient: number }
  > = {};
  const allRecordsForTrend = records.filter(
    (r) =>
      (selectedYear === "All" || r.year === selectedYear) &&
      (selectedLocation === "All" ||
        selectedLocation === "Sukabumi" ||
        r.location === selectedLocation) &&
      (selectedDept === "All" || r.dept === selectedDept),
  );

  allRecordsForTrend.forEach((r) => {
    if (!medicalByMonth[r.month]) {
      medicalByMonth[r.month] = { outpatient: 0, inpatient: 0 };
    }
    if (r.medicalType === "Outpatient") {
      medicalByMonth[r.month].outpatient += r.medicalAmount;
    } else {
      medicalByMonth[r.month].inpatient += r.medicalAmount;
    }
  });

  const monthlyMedicalTrend = MONTH_ORDER.filter((m) => medicalByMonth[m]).map(
    (m) => ({
      month: m,
      outpatient: medicalByMonth[m].outpatient,
      inpatient: medicalByMonth[m].inpatient,
      total: medicalByMonth[m].outpatient + medicalByMonth[m].inpatient,
      label: `Rp ${((medicalByMonth[m].outpatient + medicalByMonth[m].inpatient) / 1_000_000).toFixed(1).replace(".", ",")}Jt`,
    }),
  );

  // Monthly Overtime Ratio Trend — computed dynamically from allRecordsForTrend
  const overtimeByMonth: Record<
    string,
    { otAmount: number; basicSalary: number }
  > = {};
  allRecordsForTrend.forEach((r) => {
    if (!overtimeByMonth[r.month]) {
      overtimeByMonth[r.month] = { otAmount: 0, basicSalary: 0 };
    }
    overtimeByMonth[r.month].otAmount += r.otAmount;
    overtimeByMonth[r.month].basicSalary += r.basicSalary;
  });

  const monthlyOvertimeTrend = MONTH_ORDER.filter(
    (m) => overtimeByMonth[m],
  ).map((m) => {
    const ot = overtimeByMonth[m].otAmount;
    const salary = overtimeByMonth[m].basicSalary;
    const ratio = salary > 0 ? (ot / salary) * 100 : 0;
    return {
      month: m,
      ratio: parseFloat(ratio.toFixed(1)),
    };
  });

  // Calculate SVG Coordinates for Overtime Trend (Target 8% is y = 50)
  const otTrendPoints = monthlyOvertimeTrend.map((pt, idx) => {
    const totalPts = monthlyOvertimeTrend.length;
    const x = totalPts > 1 ? 30 + (idx / (totalPts - 1)) * 240 : 150;
    const y = Math.max(10, Math.min(105, 100 - (pt.ratio / 16) * 90));
    return { x, y, val: `${pt.ratio}%`, month: pt.month };
  });

  const otPathD = otTrendPoints.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x},${pt.y}`;
    const prev = arr[i - 1];
    const cx1 = prev.x + (pt.x - prev.x) / 2;
    const cy1 = prev.y;
    const cx2 = prev.x + (pt.x - prev.x) / 2;
    const cy2 = pt.y;
    return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${pt.x},${pt.y}`;
  }, "");

  const firstOtPt = otTrendPoints[0] || { x: 20, y: 85 };
  const lastOtPt = otTrendPoints[otTrendPoints.length - 1] || { x: 280, y: 30 };
  const otGradientD = otPathD
    ? `${otPathD} L ${lastOtPt.x},110 L ${firstOtPt.x},110 Z`
    : "";

  // Division Salary Breakdown — computed from filteredRecords grouped by division
  const divMap: Record<
    DivisionName,
    { amount: number; count: number; color: string }
  > = {
    Engineering: { amount: 0, count: 0, color: "#C9933B" },
    Production: { amount: 0, count: 0, color: "#C86D51" },
    "Quality Assurance": { amount: 0, count: 0, color: "#5C4A3E" },
    Warehouse: { amount: 0, count: 0, color: "#627A8A" },
    HRGA: { amount: 0, count: 0, color: "#3E6B56" },
    PPIC: { amount: 0, count: 0, color: "#8B7D5C" },
    EHS: { amount: 0, count: 0, color: "#4F7F7A" },
  };
  filteredRecords.forEach((r) => {
    // If division is missing or legacy, infer from dept as fallback
    const key = normalizeDivision(r.division || r.dept);
    if (divMap[key] !== undefined) {
      divMap[key].amount += r.basicSalary + r.otAmount + r.irregularBonus;
      divMap[key].count += 1;
    }
  });
  const totalDivAmount =
    Object.values(divMap).reduce((s, v) => s + v.amount, 0) || 1;

  const divisionSalaries: DivisionSalary[] = Object.entries(divMap).map(
    ([division, val]) => ({
      division,
      amount: val.amount,
      headcount: val.count,
      color: val.color,
      percent: parseFloat(((val.amount / totalDivAmount) * 100).toFixed(1)),
    }),
  );

  // Reset Form Data Helper
  const resetFormData = () => {
    setFormData({
      nik: `EMP-${Math.floor(100000 + Math.random() * 900000)}`,
      name: "",
      gender: "Male",
      status: "Permanent",
      division: "Production",
      dept: "OPR_Production Ice Cream",
      location: "Sukabumi",
      month: "Apr",
      year: "2026",
      basicSalary: 8000000,
      otHours: 15,
      otAmount: 750000,
      medicalAmount: 350000,
      medicalType: "Outpatient",
      irregularBonus: 0,
      workingHoursPerDay: 8.0,
      attendanceStatus: "Hadir",
    });
  };

  // Open Form modal for Add
  const handleOpenAdd = () => {
    setEditingId(null);
    resetFormData();
    setIsFormOpen(true);
  };

  // Open Form modal for Edit
  const handleOpenEdit = (emp: EmployeeRecord) => {
    setEditingId(emp.id);
    setFormData({
      nik: emp.nik,
      name: emp.name,
      gender: emp.gender,
      status: emp.status,
      division: emp.division,
      dept: emp.dept,
      location: emp.location,
      month: emp.month,
      year: emp.year,
      basicSalary: emp.basicSalary,
      otHours: emp.otHours,
      otAmount: emp.otAmount,
      medicalAmount: emp.medicalAmount,
      medicalType: emp.medicalType,
      irregularBonus: emp.irregularBonus,
      workingHoursPerDay: emp.workingHoursPerDay,
      attendanceStatus: emp.attendanceStatus,
    });
    setIsFormOpen(true);
  };

  // Form Submission (Add or Edit via Database API)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.nik) {
      alert("Mohon isi Nama Karyawan dan NIK!");
      return;
    }

    setIsLoading(true);
    try {
      if (editingId) {
        const updated = updateMockRecord(editingId, formData);
        setRecords(updated as EmployeeRecord[]);
        showToast(
          `Data karyawan ${formData.name} berhasil diperbarui!`,
          "success",
        );
      } else {
        const updated = createMockRecord(formData);
        setRecords(updated as EmployeeRecord[]);
        showToast(
          `Data karyawan ${formData.name} berhasil ditambahkan!`,
          "success",
        );
      }

      setIsFormOpen(false);
      setEditingId(null);
      resetFormData();
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan data demo!");
    } finally {
      setIsLoading(false);
    }
  };

  // Single Delete Handler (Vintage Confirmation Modal)
  const handleDeleteSingle = (id: string, name: string) => {
    triggerConfirmModal({
      title: "Hapus Data Karyawan?",
      message: `Apakah Anda yakin ingin menghapus data "${name}" secara permanen dari database?`,
      variant: "danger",
      confirmText: "Ya, Hapus Data",
      onConfirm: async () => {
        setIsLoading(true);
        try {
          const updated = deleteMockRecord(id);
          setRecords(updated as EmployeeRecord[]);
          showToast(`Data karyawan ${name} berhasil dihapus.`, "success");
          setSelectedIds((prev) => prev.filter((item) => item !== id));
        } catch (err) {
          console.error(err);
          showToast("Terjadi kesalahan saat menghapus data.", "error");
        } finally {
          setIsLoading(false);
        }
      },
    });
  };

  // Bulk Delete Handler (Vintage Confirmation Modal)
  const handleDeleteBulk = () => {
    if (selectedIds.length === 0) return;
    triggerConfirmModal({
      title: `Hapus ${selectedIds.length} Data Terpilih?`,
      message: `Apakah Anda yakin ingin menghapus ${selectedIds.length} data karyawan terpilih secara sekaligus?`,
      variant: "danger",
      confirmText: `Ya, Hapus (${selectedIds.length}) Data`,
      onConfirm: async () => {
        setIsLoading(true);
        try {
          const count = selectedIds.length;
          const updated = bulkDeleteMockRecords(selectedIds);
          setRecords(updated as EmployeeRecord[]);
          showToast(`${count} data berhasil dihapus!`, "success");
          setSelectedIds([]);
        } catch (err) {
          console.error(err);
          showToast("Terjadi kesalahan saat menghapus data bulk.", "error");
        } finally {
          setIsLoading(false);
        }
      },
    });
  };

  // Row Selection Handlers
  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredRecords.map((r) => r.id);
    const isAllSelected =
      filteredIds.length > 0 &&
      filteredIds.every((id) => selectedIds.includes(id));

    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatRupiahCompact = (val: number) => {
    if (val >= 1_000_000_000) {
      return `Rp ${(val / 1_000_000_000).toFixed(2).replace(".", ",")} M`;
    } else if (val >= 1_000_000) {
      return `Rp ${(val / 1_000_000).toFixed(1).replace(".", ",")} Jt`;
    }
    return formatRupiah(val);
  };

  const formatNumber = (num: number) => {
    if (!mounted) return num.toString();
    return num.toLocaleString("id-ID");
  };

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#2C2825] p-2 sm:p-4 lg:p-6 selection:bg-[#E2D9C8]">
      {/* Main Container */}
      <div className="max-w-[1640px] mx-auto flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-3 lg:sticky lg:top-4">
          {/* Profile Card & Demographics */}
          <div className="vintage-card p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-3 w-full border-b border-[#E9E3D5] pb-3">
              <div className="text-left min-w-0">
                <h3 className="font-extrabold text-sm text-[#2C2825] truncate">
                  Factory HRGA
                </h3>
                <p className="text-[11px] text-[#6E675F] font-medium truncate">
                  Sukabumi
                </p>
                <p className="text-[10px] font-bold text-[#3E6B56] mt-0.5">
                  HR Admin Mode
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="w-full grid grid-cols-2 gap-2">
              <div className="vintage-inset p-2 text-center">
                <span className="text-[9px] text-[#6E675F] font-bold block uppercase tracking-wider">
                  Karyawan
                </span>
                <span
                  className="text-sm font-black text-[#2C2825]"
                  suppressHydrationWarning
                >
                  {formatNumber(totalEmployees)}
                </span>
              </div>
              <div className="vintage-inset p-2 text-center">
                <span className="text-[9px] text-[#3E6B56] font-bold block uppercase tracking-wider">
                  Plant
                </span>
                <span className="text-xs font-black text-[#2C2825] truncate block">
                  Sukabumi
                </span>
              </div>
            </div>

            {/* Demografi Gender */}
            <div className="pt-2 border-t border-[#E9E3D5] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-[#3E6B56] uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#3E6B56]" /> DEMOGRAFI GENDER
                </span>
                <span
                  className="text-[9px] font-extrabold text-[#6E675F] bg-[#EFEAE0] px-1.5 py-0.5 rounded"
                  suppressHydrationWarning
                >
                  {formatNumber(totalEmployees)} Staff
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="vintage-card-flat p-2 flex items-center gap-2 bg-[#E8F0EC] border border-[#C5DACF]">
                  <div className="w-7 h-7 rounded-md bg-[#3E6B56] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
                    👨
                  </div>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black text-[#3E6B56] block uppercase">
                      MALE
                    </span>
                    <span
                      className="text-xs font-black text-[#1E382B] block leading-tight"
                      suppressHydrationWarning
                    >
                      {formatNumber(totalMale)}
                    </span>
                    <span className="text-[8px] text-[#3E6B56] font-bold block">
                      (
                      {totalEmployees
                        ? ((totalMale / totalEmployees) * 100).toFixed(1)
                        : "0.0"}
                      %)
                    </span>
                  </div>
                </div>

                <div className="vintage-card-flat p-2 flex items-center gap-2 bg-[#FDF0EC] border border-[#EACEC5]">
                  <div className="w-7 h-7 rounded-md bg-[#C86D51] text-white flex items-center justify-center font-black text-xs flex-shrink-0">
                    👩
                  </div>
                  <div className="min-w-0">
                    <span className="text-[8px] font-black text-[#C86D51] block uppercase">
                      FEMALE
                    </span>
                    <span
                      className="text-xs font-black text-[#5C2B1C] block leading-tight"
                      suppressHydrationWarning
                    >
                      {formatNumber(totalFemale)}
                    </span>
                    <span className="text-[8px] text-[#C86D51] font-bold block">
                      (
                      {totalEmployees
                        ? ((totalFemale / totalEmployees) * 100).toFixed(1)
                        : "0.0"}
                      %)
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full h-2.5 bg-[#EFEAE0] rounded-full overflow-hidden flex p-0.5 mt-0.5">
                <div
                  className="h-full bg-[#3E6B56] rounded-l-full"
                  style={{
                    width: `${totalEmployees ? (totalMale / totalEmployees) * 100 : 0}%`,
                  }}
                  title={`Male: ${totalMale}`}
                />
                <div
                  className="h-full bg-[#C86D51] rounded-r-full"
                  style={{
                    width: `${totalEmployees ? (totalFemale / totalEmployees) * 100 : 0}%`,
                  }}
                  title={`Female: ${totalFemale}`}
                />
              </div>
            </div>
          </div>

          {/* Action CTA Button */}
          <button
            onClick={() => setIsFormOpen(true)}
            className="w-full vintage-card vintage-sage p-3.5 text-white flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-md"
          >
            <UserPlus className="w-5 h-5 text-emerald-300" />
            <span className="font-extrabold text-xs">
              Form Input Data Payroll
            </span>
          </button>

          {/* Navigation Menu Tabs */}
          <nav className="vintage-card p-2 flex flex-col gap-1">
            {[
              {
                id: "overview",
                label: "Dashboard Ringkasan",
                icon: Layers,
                active: activeTab === "overview",
              },
              {
                id: "breakdown",
                label: "Rincian Gaji & Lembur",
                icon: BarChart3,
                active: activeTab === "breakdown",
              },
              {
                id: "employees",
                label: "Data Karyawan & Presensi",
                icon: Users,
                active: activeTab === "employees",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all duration-150 text-left ${
                    item.active
                      ? "vintage-pill-active scale-[1.01]"
                      : "text-[#554E46] hover:text-[#2C2825] hover:bg-[#EFEAE0]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${item.active ? "text-white" : "text-[#3E6B56]"}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            id="logout-btn"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/login";
            }}
            title="Keluar dari sistem"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#FDF0EC] text-[#C86D51] border border-[#EACEC5] font-semibold hover:bg-[#EACEC5] transition-all duration-150"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </aside>

        {/* ================= MAIN CONTENT AREA ================= */}
        <main className="flex-1 flex flex-col gap-4 min-w-0 w-full">
          {/* Header Bar */}
          <header className="vintage-card p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-[#2C2825] tracking-tight">
                  HR DASHBOARD
                </h1>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#FAF5E8] text-[#C9933B] border border-[#E9E3D5] rounded-md uppercase">
                  Sub-Menu:{" "}
                  {activeTab === "overview"
                    ? "Dashboard Grafik (Ringkasan)"
                    : activeTab === "breakdown"
                      ? "Rincian Gaji & Lembur"
                      : "Data Karyawan & Presensi"}
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#EEF5F0] text-[#3E6B56] border border-[#C6DFCD] rounded-md uppercase">
                  Demo Mode (Dummy Data)
                </span>
              </div>
              <p className="text-xs text-[#6E675F] font-semibold mt-0.5">
                DATA ANALYSTIC SUMMARY SALARIES, TMS & WORKING HOURS
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative flex-1 sm:w-78 min-w-[150px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C8275]" />
                <input
                  type="text"
                  placeholder="Cari NIK / Nama..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl vintage-inset text-xs font-semibold text-[#2C2825] placeholder-[#8C8275] focus:outline-none focus:ring-1 focus:ring-[#3E6B56]"
                />
              </div>
            </div>
          </header>

          {/* ================= YEAR & MONTH FILTER BAR (FULLY DROPDOWNS) ================= */}
          <div className="vintage-card p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-[#3E6B56]" />
                <span className="font-extrabold text-[#2C2825]">
                  Filter Periode:
                </span>
              </div>

              {/* MONTH DROPDOWN */}
              <div className="relative inline-block">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value as any)}
                  className="appearance-none vintage-pill px-4 py-2 pr-9 text-xs font-black text-[#2A4A3B] bg-[#FAF7F0] border-2 border-[#3E6B56] rounded-xl cursor-pointer shadow-sm hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#3E6B56] transition-all"
                >
                  <option value="All">Semua Bulan</option>
                  {MONTHS_LIST.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#3E6B56] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* YEAR DROPDOWN (Dynamic) */}
              <div className="relative inline-block">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="appearance-none vintage-pill px-4 py-2 pr-9 text-xs font-black text-[#C86D51] bg-[#FAF7F0] border-2 border-[#C86D51] rounded-xl cursor-pointer shadow-sm hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#C86D51] transition-all"
                >
                  <option value="All">Semua Tahun</option>
                  {YEARS_LIST.map((y) => (
                    <option key={y} value={y}>
                      Tahun {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#C86D51] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* DEPARTMENT DROPDOWN */}
              <div className="relative inline-block">
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="appearance-none vintage-pill px-4 py-2 pr-9 text-xs font-black text-[#3E6B56] bg-[#FAF7F0] border-2 border-[#3E6B56] rounded-xl cursor-pointer shadow-sm hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#3E6B56] transition-all"
                >
                  <option value="All">Semua Departemen</option>
                  {departmentList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#3E6B56] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 bg-[#FAF5E8] text-[#C9933B] rounded-lg border border-[#E9E3D5] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C9933B]" />
                Plant: <strong>Sukabumi</strong>
              </span>
              <span className="px-3 py-1 bg-[#E8F0EC] text-[#2A4A3B] rounded-lg border border-[#C5DACF] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#3E6B56]" />
                Total Karyawan: <strong>{filteredRecords.length} Staff</strong>
              </span>
            </div>
          </div>

          {/* 5 KPI CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="vintage-card p-3 sm:p-4 flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] sm:text-[10px] font-black tracking-wider text-[#6E675F] uppercase truncate mr-1">
                  SALARIES
                </span>
                <DollarSign className="w-4 h-4 text-[#3E6B56] flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-[#2C2825] leading-tight break-all">
                  {formatRupiahCompact(totalSalariesCalc)}
                </h2>
                <p className="text-[9px] text-[#2C2825]/50 font-semibold mt-0.5 truncate">
                  {formatRupiah(totalSalariesCalc)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-[#3E6B56]">
                  <TrendingUp className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">
                    {(salaryPctChange >= 0 ? "+" : "") +
                      salaryPctChange.toFixed(1) +
                      "% vs tahun lalu"}
                  </span>
                </div>
              </div>
            </div>

            <div className="vintage-card p-3 sm:p-4 flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] sm:text-[10px] font-black tracking-wider text-[#6E675F] uppercase truncate mr-1">
                  OVERTIME
                </span>
                <Clock className="w-4 h-4 text-[#C86D51] flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-[#2C2825] leading-tight break-all">
                  {formatRupiahCompact(totalOvertimeCalc)}
                </h2>
                <p className="text-[9px] text-[#2C2825]/50 font-semibold mt-0.5 truncate">
                  {formatRupiah(totalOvertimeCalc)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-[#C86D51]">
                  <span className="truncate">
                    {formatNumber(totalOvertimeHours)} hrs lembur
                  </span>
                </div>
              </div>
            </div>

            <div className="vintage-card p-3 sm:p-4 flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] sm:text-[10px] font-black tracking-wider text-[#6E675F] uppercase truncate mr-1">
                  MEDICAL
                </span>
                <HeartPulse className="w-4 h-4 text-[#A44F35] flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-[#2C2825] leading-tight break-all">
                  {formatRupiahCompact(totalMedicalCalc)}
                </h2>
                <p className="text-[9px] text-[#2C2825]/50 font-semibold mt-0.5 truncate">
                  {formatRupiah(totalMedicalCalc)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-[#A44F35]">
                  <span className="truncate">
                    {medicalApprovalPct}% Disetujui HR
                  </span>
                </div>
              </div>
            </div>

            <div className="vintage-card p-3 sm:p-4 flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] sm:text-[10px] font-black tracking-wider text-[#6E675F] uppercase truncate mr-1">
                  IRREGULER
                </span>
                <Banknote className="w-4 h-4 text-[#C9933B] flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-[#2C2825] leading-tight break-all">
                  {formatRupiahCompact(totalIrregularCalc)}
                </h2>
                <p className="text-[9px] text-[#2C2825]/50 font-semibold mt-0.5 truncate">
                  {formatRupiah(totalIrregularCalc)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-[#C9933B]">
                  <span className="truncate">Bonus / THR</span>
                </div>
              </div>
            </div>

            <div className="vintage-card vintage-sage p-3 sm:p-4 flex flex-col justify-between text-white min-w-0 overflow-hidden col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] sm:text-[10px] font-black tracking-wider uppercase text-emerald-100 truncate mr-1">
                  TOTAL PAYOUT
                </span>
                <Sparkles className="w-4 h-4 text-amber-300 flex-shrink-0" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-white leading-tight break-all">
                  {formatRupiahCompact(totalPayoutCalc)}
                </h2>
                <p className="text-[9px] text-emerald-100/70 font-semibold mt-0.5 truncate">
                  {formatRupiah(totalPayoutCalc)}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-300 flex-shrink-0" />
                  <span className="truncate">Total Bersih</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= 1. SUB-MENU "Dashboard Ringkasan" (PURE CHARTS ONLY) ================= */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* COLUMN 1 & 2 (2/3 width): Dept Overtime & Dual Trends */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                {/* Overtime By Department */}
                <div className="vintage-card p-4 sm:p-5 flex flex-col gap-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E9E3D5] pb-3">
                    <div>
                      <h3 className="text-sm font-black text-[#2C2825] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#3E6B56]" />{" "}
                        OVERTIME BY DEPARTEMEN (%)
                      </h3>
                      <p className="text-[11px] text-[#6E675F] font-semibold">
                        Alokasi biaya & jam lembur per divisi kerja
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {filteredDepts.map((item) => (
                      <div
                        key={item.code}
                        className="vintage-card-flat p-2.5 flex flex-col gap-1 hover:border-[#D6CBB9] transition-all"
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <div className="flex items-center gap-1.5 truncate max-w-[170px]">
                            <span className="w-4 h-4 rounded-full bg-[#EFEAE0] border border-[#DCD4C4] text-[9px] font-black text-[#3E6B56] flex items-center justify-center flex-shrink-0">
                              #{item.rank}
                            </span>
                            <span className="text-[#2C2825] truncate">
                              {String(item.name)}
                            </span>
                          </div>
                          <span className="text-[#3E6B56] font-extrabold">
                            {item.percentage}%
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#EFEAE0] rounded-full overflow-hidden p-0.5">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              item.rank <= 3
                                ? "vintage-bar-terracotta"
                                : item.rank <= 6
                                  ? "vintage-bar-sage"
                                  : "vintage-bar-brass"
                            }`}
                            style={{
                              width: `${Math.max(item.percentage * 8.5, 4)}%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-[#6E675F] font-medium">
                          <span>Est: {item.hours} Jam</span>
                          <span>
                            {formatRupiah(
                              Math.round(
                                (totalOvertimeCalc * item.percentage) / 100,
                              ),
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* DUAL VISUAL CHARTS: Spline Wave Chart + Stacked Column Bar Chart */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* TREND OVERTIME (%) */}
                  <div className="vintage-card p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="text-xs font-extrabold text-[#2C2825] flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-[#3E6B56]" />{" "}
                          TREND OVERTIME (Spline Curve)
                        </h3>
                        <p className="text-[10px] text-[#6E675F]">
                          Kurva rasio lembur vs target 8%
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-[#3E6B56] bg-[#E8F0EC] px-2 py-0.5 rounded-md">
                        {selectedYear} Area
                      </span>
                    </div>

                    <div className="relative w-full pt-4 pb-2">
                      <svg
                        className="w-full h-auto overflow-visible"
                        viewBox="0 0 300 120"
                        preserveAspectRatio="xMidYMid meet"
                      >
                        <defs>
                          <linearGradient
                            id="sageGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#3E6B56"
                              stopOpacity="0.45"
                            />
                            <stop
                              offset="100%"
                              stopColor="#3E6B56"
                              stopOpacity="0.0"
                            />
                          </linearGradient>
                        </defs>

                        <line
                          x1="0"
                          y1="50"
                          x2="300"
                          y2="50"
                          stroke="#C9933B"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                        <text
                          x="5"
                          y="44"
                          fill="#C9933B"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          Target Benchmark (8%)
                        </text>

                        {otGradientD && (
                          <path d={otGradientD} fill="url(#sageGradient)" />
                        )}

                        {otPathD && (
                          <path
                            d={otPathD}
                            fill="none"
                            stroke="#3E6B56"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                        )}

                        {otTrendPoints.map((pt) => (
                          <g key={pt.month} className="cursor-pointer group">
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="5"
                              fill="#FAF7F0"
                              stroke="#3E6B56"
                              strokeWidth="2.5"
                            />
                            <circle cx={pt.x} cy={pt.y} r="2" fill="#3E6B56" />
                            <text
                              x={pt.x}
                              y={pt.y - 10}
                              textAnchor="middle"
                              fill="#2C2825"
                              fontSize="10"
                              fontWeight="bold"
                            >
                              {pt.val}
                            </text>
                            <text
                              x={pt.x}
                              y="118"
                              textAnchor="middle"
                              fill="#6E675F"
                              fontSize="10"
                              fontWeight="bold"
                            >
                              {pt.month}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>

                    <p className="text-[10px] text-[#6E675F] font-semibold text-center mt-2 border-t border-[#E9E3D5] pt-2">
                      Rasio lembur dipantau real-time pada periode tahun{" "}
                      {selectedYear}
                    </p>
                  </div>

                  {/* TREND MEDICAL (Rp) */}
                  <div className="vintage-card p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="text-xs font-extrabold text-[#2C2825] flex items-center gap-1.5">
                          <HeartPulse className="w-3.5 h-3.5 text-[#C86D51]" />{" "}
                          TREND MEDICAL (Rawat Jalan vs Rawat Inap)
                        </h3>
                        <p className="text-[10px] text-[#6E675F]">
                          Perbandingan Biaya Per Bulan
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 text-[9px] font-bold">
                        <span className="flex items-center gap-1 text-[#6E675F]">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#C86D51]" />{" "}
                          Rawat Jalan
                        </span>
                        <span className="flex items-center gap-1 text-[#6E675F]">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#5C4A3E]" />{" "}
                          Rawat Inap
                        </span>
                      </div>
                    </div>

                    <div className="relative h-44 border-b border-[#E9E3D5] pb-1 pt-4 flex flex-col justify-end">
                      {/* Grid background lines */}
                      <div className="absolute inset-0 top-4 bottom-6 flex flex-col justify-between pointer-events-none opacity-40">
                        <div className="border-b border-dashed border-[#8C8275]" />
                        <div className="border-b border-dashed border-[#8C8275]" />
                        <div className="border-b border-dashed border-[#8C8275]" />
                      </div>

                      <div className="relative z-10 flex items-end justify-between gap-2 h-full overflow-hidden min-w-0">
                        {monthlyMedicalTrend.map((t) => {
                          const isSelected = selectedMonth === t.month;
                          const maxVal = 50000000;
                          const maxBarHeight = 92;
                          const outpatientHeight = Math.max(
                            6,
                            (t.outpatient / maxVal) * maxBarHeight,
                          );
                          const inpatientHeight = Math.max(
                            6,
                            (t.inpatient / maxVal) * maxBarHeight,
                          );

                          const outpatientLabel = `${(t.outpatient / 1000000).toFixed(1).replace(".", ",")}Jt`;
                          const inpatientLabel = `${(t.inpatient / 1000000).toFixed(1).replace(".", ",")}Jt`;

                          return (
                            <div
                              key={t.month}
                              className="flex-1 min-w-0 flex flex-col items-center h-full justify-end group cursor-pointer"
                            >
                              {/* 2 Side-by-side Bars Container */}
                              <div className="flex items-end justify-center gap-1 sm:gap-1.5 w-full h-[90px] sm:h-[120px]">
                                {/* Rawat Jalan Bar */}
                                <div className="flex flex-col items-center justify-end h-full">
                                  <span className="text-[8px] sm:text-[9px] font-extrabold text-[#C86D51] mb-0.5 truncate max-w-[56px]">
                                    {outpatientLabel}
                                  </span>
                                  <div
                                    className={`w-3.5 sm:w-4.5 bg-[#C86D51] rounded-t hover:brightness-110 transition-all shadow-sm ${
                                      isSelected
                                        ? "ring-2 ring-[#C86D51]/50"
                                        : ""
                                    }`}
                                    style={{ height: `${outpatientHeight}px` }}
                                    title={`Rawat Jalan (${t.month}): ${formatRupiah(t.outpatient)}`}
                                  />
                                </div>

                                {/* Rawat Inap Bar */}
                                <div className="flex flex-col items-center justify-end h-full">
                                  <span className="text-[8px] sm:text-[9px] font-extrabold text-[#5C4A3E] mb-0.5 truncate max-w-[56px]">
                                    {inpatientLabel}
                                  </span>
                                  <div
                                    className={`w-3.5 sm:w-4.5 bg-[#5C4A3E] rounded-t hover:brightness-110 transition-all shadow-sm ${
                                      isSelected
                                        ? "ring-2 ring-[#5C4A3E]/50"
                                        : ""
                                    }`}
                                    style={{ height: `${inpatientHeight}px` }}
                                    title={`Rawat Inap (${t.month}): ${formatRupiah(t.inpatient)}`}
                                  />
                                </div>
                              </div>

                              {/* Month X-Axis Label */}
                              <span
                                className={`text-[11px] font-extrabold mt-1.5 ${
                                  isSelected
                                    ? "text-[#C86D51] underline underline-offset-2"
                                    : "text-[#8C8275]"
                                }`}
                              >
                                {t.month}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <p className="text-[10px] text-[#6E675F] font-semibold text-center mt-2">
                      Grafik tren pengeluaran asuransi medis staf di tahun{" "}
                      {selectedYear}
                    </p>
                  </div>
                </div>
              </div>

              {/* COLUMN 3 (1/3 width): Gauge, Donut & Division Treemap */}
              <div className="flex flex-col gap-4">
                {/* Speedometer Circular Dial Gauge (Dynamic) */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <div className="border-b border-[#E9E3D5] pb-2 flex items-center justify-between">
                    <h3 className="text-xs font-black text-[#2C2825] flex items-center gap-1.5 uppercase tracking-wide">
                      <Activity className="w-3.5 h-3.5 text-[#3E6B56]" />{" "}
                      WORKING HOURS GAUGE
                    </h3>
                    <span className="text-[10px] font-bold bg-[#E8F0EC] text-[#3E6B56] px-2 py-0.5 rounded-md">
                      Standard 8:00
                    </span>
                  </div>

                  {(() => {
                    const avgHours =
                      filteredRecords.length > 0
                        ? filteredRecords.reduce(
                            (acc, r) => acc + r.workingHoursPerDay,
                            0,
                          ) / filteredRecords.length
                        : 8;
                    const hh = Math.floor(avgHours);
                    const mm = Math.round((avgHours - hh) * 60)
                      .toString()
                      .padStart(2, "0");
                    const diffOt = Math.max(0, avgHours - 8);
                    const otHh = Math.floor(diffOt);
                    const otMm = Math.round((diffOt - otHh) * 60)
                      .toString()
                      .padStart(2, "0");

                    // Gauge Needle Angle Mapping
                    const angleDeg = Math.min(
                      60,
                      Math.max(-60, (avgHours - 8) * 30),
                    );
                    const rad = ((angleDeg - 90) * Math.PI) / 180;
                    const needleX = 80 + 45 * Math.cos(rad);
                    const needleY = 80 + 45 * Math.sin(rad);

                    return (
                      <div className="flex flex-col items-center justify-center relative py-1">
                        <svg
                          className="w-full max-w-[176px] h-auto overflow-visible"
                          viewBox="0 0 160 90"
                        >
                          <path
                            d="M 15 80 A 65 65 0 0 1 145 80"
                            fill="none"
                            stroke="#EFEAE0"
                            strokeWidth="14"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 15 80 A 65 65 0 0 1 135 40"
                            fill="none"
                            stroke="url(#gaugeGrad)"
                            strokeWidth="14"
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient
                              id="gaugeGrad"
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="0"
                            >
                              <stop offset="0%" stopColor="#3E6B56" />
                              <stop offset="70%" stopColor="#C9933B" />
                              <stop offset="100%" stopColor="#C86D51" />
                            </linearGradient>
                          </defs>

                          <line
                            x1="80"
                            y1="80"
                            x2={needleX}
                            y2={needleY}
                            stroke="#2C2825"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                          <circle
                            cx="80"
                            cy="80"
                            r="7"
                            fill="#C9933B"
                            stroke="#2C2825"
                            strokeWidth="2"
                          />
                        </svg>

                        <div className="text-center">
                          <span className="text-2xl font-black text-[#2C2825]">
                            {hh}:{mm}
                          </span>
                          <span className="text-[10px] text-[#6E675F] block font-bold">
                            Jam Rata-rata / Hari
                          </span>
                          <span className="inline-block mt-1 text-[9px] text-[#3E6B56] bg-[#E8F0EC] font-extrabold px-2 py-0.5 rounded border border-[#C5DACF]">
                            +{otHh}:{otMm} Jam OT Normal
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* SVG Vintage Donut Chart (Dynamic) */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <div className="border-b border-[#E9E3D5] pb-2 flex items-center justify-between">
                    <h3 className="text-xs font-black text-[#2C2825] flex items-center gap-1.5 uppercase tracking-wide">
                      <PieChartIcon className="w-3.5 h-3.5 text-[#3E6B56]" />{" "}
                      PRESENSI
                    </h3>
                    <span
                      className="text-[10px] font-bold text-[#6E675F]"
                      suppressHydrationWarning
                    >
                      {formatNumber(filteredRecords.length)} Staff
                    </span>
                  </div>

                  {(() => {
                    const totalRec = filteredRecords.length || 1;
                    const hadirCount = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Hadir",
                    ).length;
                    const cutiCount = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Cuti",
                    ).length;
                    const sakitCount = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Sakit",
                    ).length;
                    const ijinCount = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Ijin",
                    ).length;

                    const pctHadir = Math.round((hadirCount / totalRec) * 100);
                    const pctCuti = Math.round((cutiCount / totalRec) * 100);
                    const pctSakit = Math.round((sakitCount / totalRec) * 100);
                    const pctIjin = Math.round((ijinCount / totalRec) * 100);

                    return (
                      <div className="flex items-center justify-around gap-2 py-1">
                        <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-full h-full transform -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#EFEAE0"
                              strokeWidth="3.8"
                            />
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#3E6B56"
                              strokeWidth="4"
                              strokeDasharray={`${pctHadir + pctCuti}, 100`}
                            />
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#C86D51"
                              strokeWidth="4"
                              strokeDasharray={`${pctSakit}, 100`}
                              strokeDashoffset={`-${pctHadir + pctCuti}`}
                            />
                            {/* IJIN segment (remaining) */}
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#6E675F"
                              strokeWidth="4"
                              strokeDasharray={`${pctIjin}, 100`}
                              strokeDashoffset={`-${pctHadir + pctCuti + pctSakit}`}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-xs font-black text-[#2C2825]">
                              {pctHadir + pctCuti}%
                            </span>
                            <span className="text-[8px] text-[#6E675F] font-bold uppercase">
                              HADIR/CUTI
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 text-xs font-bold">
                          <div className="vintage-card-flat px-2.5 py-1 flex items-center justify-between gap-3 bg-[#E8F0EC]">
                            <span className="flex items-center gap-1.5 text-[#3E6B56]">
                              <span className="w-2 h-2 rounded-full bg-[#3E6B56]" />{" "}
                              HADIR/CUTI
                            </span>
                            <span className="font-black text-[#2A4A3B]">
                              {pctHadir + pctCuti}%
                            </span>
                          </div>
                          <div className="vintage-card-flat px-2.5 py-1 flex items-center justify-between gap-3 bg-[#FDF0EC]">
                            <span className="flex items-center gap-1.5 text-[#C86D51]">
                              <span className="w-2 h-2 rounded-full bg-[#C86D51]" />{" "}
                              SAKIT
                            </span>
                            <span className="font-black text-[#8A3F28]">
                              {pctSakit}%
                            </span>
                          </div>
                          <div className="vintage-card-flat px-2.5 py-1 flex items-center justify-between gap-3 bg-[#FAF7F0]">
                            <span className="flex items-center gap-1.5 text-[#6E675F]">
                              <span className="w-2 h-2 rounded-full bg-[#6E675F]" />{" "}
                              IJIN
                            </span>
                            <span className="font-black text-[#2C2825]">
                              {pctIjin}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Salaries By Division Treemap Bar */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-[#E9E3D5] pb-2">
                    <h3 className="text-xs font-black text-[#2C2825] flex items-center gap-1.5 uppercase tracking-wide">
                      <Briefcase className="w-3.5 h-3.5 text-[#3E6B56]" />{" "}
                      ALOKASI GAJI PER DIVISI
                    </h3>
                  </div>

                  <div className="w-full h-4 bg-[#EFEAE0] rounded-lg overflow-hidden flex p-0.5 shadow-inner">
                    {divisionSalaries.map((div) => (
                      <div
                        key={div.division}
                        className="h-full first:rounded-l-md last:rounded-r-md transition-all hover:opacity-90"
                        style={{
                          width: `${div.percent}%`,
                          backgroundColor: div.color,
                        }}
                        title={`${div.division}: ${div.percent}% (${formatRupiah(div.amount)})`}
                      />
                    ))}
                  </div>

                  <div className="max-h-[240px] overflow-y-auto pr-2">
                    <div className="flex flex-col gap-1.5">
                      {divisionSalaries.map((div) => (
                        <div
                          key={div.division}
                          className="vintage-card-flat p-2 flex justify-between items-center text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-sm"
                              style={{ backgroundColor: div.color }}
                            />
                            <span className="font-extrabold text-[#2C2825]">
                              {div.division}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-[#3E6B56] block">
                              {formatRupiah(div.amount)}
                            </span>
                            <span className="text-[9px] text-[#6E675F] font-bold">
                              {div.percent}% total
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= 2. SUB-MENU "Rincian Gaji & Lembur" ================= */}
          {activeTab === "breakdown" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Overtime By Department */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-black text-[#2C2825] flex items-center gap-2 border-b border-[#E9E3D5] pb-2">
                    <BarChart3 className="w-4 h-4 text-[#3E6B56]" /> ALOKASI
                    BIAYA LEMBUR PER DEPARTEMEN ({selectedYear})
                  </h3>
                  <div className="max-h-[300px] overflow-y-auto pr-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {displayDeptsForBreakdown.map((item) => (
                        <div
                          key={item.code}
                          className="vintage-card-flat p-2 flex flex-col gap-1"
                        >
                          <div className="flex justify-between items-center text-xs font-bold">
                            <span className="truncate">
                              {String(item.name)}
                            </span>
                            <span className="text-[#3E6B56]">
                              {item.percentage}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#EFEAE0] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#3E6B56]"
                              style={{ width: `${item.percentage * 9}%` }}
                            />
                          </div>
                          <span className="text-[9px] text-[#6E675F]">
                            {formatRupiah(
                              Math.round(
                                (totalOvertimeCalc * item.percentage) / 100,
                              ),
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Salaries By Division Breakdown */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-black text-[#2C2825] flex items-center gap-2 border-b border-[#E9E3D5] pb-2">
                    <Briefcase className="w-4 h-4 text-[#3E6B56]" /> RINCIAN
                    GAJI POKOK PER DIVISI ({selectedYear})
                  </h3>
                  <div className="max-h-[320px] overflow-y-auto pr-2">
                    <div className="flex flex-col gap-2">
                      {divisionSalaries.map((div) => (
                        <div
                          key={div.division}
                          className="vintage-card-flat p-2.5 flex justify-between items-center text-xs"
                        >
                          <div>
                            <span className="font-extrabold text-[#2C2825] block">
                              {div.division}
                            </span>
                            <span className="text-[10px] text-[#6E675F]">
                              {div.headcount} Karyawan
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-[#3E6B56] block">
                              {formatRupiah(div.amount)}
                            </span>
                            <span className="text-[9px] text-[#C9933B] font-bold">
                              {div.percent}% Budget
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabel Catatan Payroll */}
              <div className="vintage-card p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E9E3D5] pb-3">
                  <div>
                    <h3 className="text-sm font-black text-[#2C2825] flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-[#3E6B56]" />{" "}
                      TABEL CATATAN PAYROLL & RINCIAN LEMBUR (
                      {filteredRecords.length} ENTRI)
                    </h3>
                    <p className="text-[11px] text-[#6E675F] font-semibold mt-0.5">
                      Menampilkan periode{" "}
                      {selectedMonth === "All" ? "Semua Bulan" : selectedMonth}{" "}
                      tahun {selectedYear}
                    </p>
                  </div>

                  <div className="w-full sm:w-auto flex items-center gap-2 flex-wrap justify-end">
                    {/* Hidden File Input for Payroll Import */}
                    <input
                      type="file"
                      ref={payrollFileInputRef}
                      onChange={handleImportExcel}
                      accept=".xlsx, .xls, .csv"
                      className="hidden"
                    />

                    <button
                      onClick={() => payrollFileInputRef.current?.click()}
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#E8F0EC] text-[#2A4A3B] text-xs font-extrabold flex items-center justify-center gap-1.5 border border-[#C5DACF] hover:bg-[#d8e6df] transition-colors shadow-sm"
                      title="Impor Data Payroll dari File Excel"
                    >
                      <Upload className="w-3.5 h-3.5" /> Impor Excel
                    </button>

                    <button
                      onClick={() =>
                        exportToExcel(filteredRecords, "Payroll_Lembur")
                      }
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#2A4A3B] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-[#1e382b] transition-colors shadow-sm"
                      title="Ekspor Data Payroll saat ini ke File Excel"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-300" />{" "}
                      Ekspor Excel
                    </button>

                    <button
                      onClick={downloadUnifiedTemplate}
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#FAF5E8] text-[#C9933B] text-xs font-extrabold flex items-center justify-center gap-1.5 border border-[#E9E3D5] hover:bg-[#f3ead4] transition-colors"
                      title="Download Format Template Excel Payroll"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" /> Template Excel
                    </button>

                    {selectedIds.length > 0 && (
                      <button
                        onClick={handleDeleteBulk}
                        className="w-full sm:w-auto bg-[#C86D51] text-white px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow hover:bg-[#b05a40] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus (
                        {selectedIds.length}) Terpilih
                      </button>
                    )}
                  </div>
                </div>

                {/* Bulk selection info banner if items selected */}
                {selectedIds.length > 0 && (
                  <div className="bg-[#FAF0E6] border border-[#E8C8B8] rounded-xl px-4 py-2 flex items-center justify-between text-xs font-extrabold text-[#C86D51]">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-[#C86D51]" />
                      <span>{selectedIds.length} data karyawan dipilih</span>
                    </div>
                    <button
                      onClick={() => setSelectedIds([])}
                      className="text-[11px] underline font-bold hover:text-[#9e462d]"
                    >
                      Batal Pilih
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold text-[#2C2825] border-separate border-spacing-y-1.5">
                    <thead>
                      <tr className="text-[#6E675F] uppercase text-[9px] tracking-wider font-extrabold px-3">
                        <th className="py-1.5 px-3 w-8">
                          <input
                            type="checkbox"
                            className="rounded accent-[#3E6B56] cursor-pointer"
                            checked={
                              filteredRecords.length > 0 &&
                              filteredRecords.every((r) =>
                                selectedIds.includes(r.id),
                              )
                            }
                            onChange={handleSelectAllFiltered}
                            title="Pilih Semua"
                          />
                        </th>
                        <th className="py-1.5 px-3">NIK & Nama Karyawan</th>
                        <th className="py-1.5 px-3">Departemen</th>
                        <th className="py-1.5 px-3">Gaji Pokok</th>
                        <th className="py-1.5 px-3">Uang Lembur</th>
                        <th className="py-1.5 px-3">Klaim Medis</th>
                        <th className="py-1.5 px-3">Bonus / Irreguler</th>
                        <th className="py-1.5 px-3">Total Payout</th>
                        <th className="py-1.5 px-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecords.map((emp) => {
                        const totalEmp =
                          emp.basicSalary +
                          emp.otAmount +
                          emp.medicalAmount +
                          emp.irregularBonus;
                        const isChecked = selectedIds.includes(emp.id);

                        return (
                          <tr
                            key={emp.id}
                            className={`vintage-card-flat hover:bg-[#EFEAE0] transition-colors ${
                              isChecked
                                ? "bg-[#F3ECE0] ring-1 ring-[#3E6B56]"
                                : ""
                            }`}
                          >
                            <td className="py-2.5 px-3 rounded-l-xl">
                              <input
                                type="checkbox"
                                className="rounded accent-[#3E6B56] cursor-pointer"
                                checked={isChecked}
                                onChange={() => handleSelectRow(emp.id)}
                              />
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#2C2825]">
                              <div>{emp.name}</div>
                              <div className="text-[9px] text-[#6E675F] font-normal">
                                {emp.nik} ({emp.year})
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-semibold">
                              {emp.dept}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#2C2825]">
                              {formatRupiah(emp.basicSalary)}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#C9933B]">
                              {formatRupiah(emp.otAmount)} ({emp.otHours} hrs)
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#C86D51]">
                              <div>{formatRupiah(emp.medicalAmount)}</div>
                              <div className="text-[9px] font-semibold text-[#8A3F28]">
                                {emp.medicalType === "Inpatient"
                                  ? "🏥 Rawat Inap"
                                  : "🏥 Rawat Jalan"}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#3E6B56]">
                              {formatRupiah(emp.irregularBonus)}
                            </td>
                            <td className="py-2.5 px-3 font-black text-[#2A4A3B]">
                              {formatRupiah(totalEmp)}
                            </td>
                            <td className="py-2.5 px-3 rounded-r-xl text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => handleOpenEdit(emp)}
                                  className="p-1.5 rounded-lg bg-[#EAE3D2] text-[#3E6B56] hover:bg-[#3E6B56] hover:text-white transition-colors"
                                  title="Edit Data Karyawan"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteSingle(emp.id, emp.name)
                                  }
                                  className="p-1.5 rounded-lg bg-[#F5E6E1] text-[#C86D51] hover:bg-[#C86D51] hover:text-white transition-colors"
                                  title="Hapus Data Karyawan"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= 3. SUB-MENU "Data Karyawan & Presensi" ================= */}
          {activeTab === "employees" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Working Hours Speedometer */}
                <div className="vintage-card p-4 flex flex-col items-center justify-center text-center gap-2">
                  <h3 className="text-xs font-black text-[#2C2825] uppercase tracking-wide border-b border-[#E9E3D5] pb-2 w-full">
                    AVERAGE WORKING HOURS GAUGE
                  </h3>
                  <div className="flex flex-col items-center py-2">
                    {(() => {
                      const avgHours =
                        filteredRecords.length > 0
                          ? filteredRecords.reduce(
                              (acc, r) => acc + r.workingHoursPerDay,
                              0,
                            ) / filteredRecords.length
                          : 0;
                      const hh = Math.floor(avgHours);
                      const mm = Math.round((avgHours - hh) * 60)
                        .toString()
                        .padStart(2, "0");
                      return (
                        <span className="text-3xl font-black text-[#2C2825]">
                          {hh}:{mm}
                        </span>
                      );
                    })()}
                    <span className="text-xs text-[#6E675F] font-bold">
                      Rata-rata Jam Kerja Per Hari ({selectedYear})
                    </span>
                    <span className="mt-1 text-[10px] text-[#3E6B56] bg-[#E8F0EC] font-extrabold px-2.5 py-1 rounded-md border border-[#C5DACF]">
                      Standard 8:00 Jam Normal
                    </span>
                  </div>
                </div>

                {/* Presensi Donut */}
                <div className="vintage-card p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-black text-[#2C2825] uppercase tracking-wide border-b border-[#E9E3D5] pb-2">
                    STATUS KEHADIRAN & PRESENSI STAFF
                  </h3>
                  {(() => {
                    const total = filteredRecords.length || 1;
                    const hadir = filteredRecords.filter(
                      (r) =>
                        r.attendanceStatus === "Hadir" ||
                        r.attendanceStatus === "Cuti",
                    ).length;
                    const ijin = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Ijin",
                    ).length;
                    const sakit = filteredRecords.filter(
                      (r) => r.attendanceStatus === "Sakit",
                    ).length;
                    return (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="vintage-card-flat p-2.5 bg-[#E8F0EC]">
                          <span className="text-[10px] text-[#3E6B56] font-extrabold block">
                            HADIR / CUTI
                          </span>
                          <span className="text-lg font-black text-[#2A4A3B]">
                            {Math.round((hadir / total) * 100)}%
                          </span>
                          <span className="text-[9px] text-[#3E6B56] font-bold block">
                            {hadir} orang
                          </span>
                        </div>
                        <div className="vintage-card-flat p-2.5 bg-[#FAF7F0]">
                          <span className="text-[10px] text-[#6E675F] font-extrabold block">
                            IJIN
                          </span>
                          <span className="text-lg font-black text-[#2C2825]">
                            {Math.round((ijin / total) * 100)}%
                          </span>
                          <span className="text-[9px] text-[#6E675F] font-bold block">
                            {ijin} orang
                          </span>
                        </div>
                        <div className="vintage-card-flat p-2.5 bg-[#FDF0EC]">
                          <span className="text-[10px] text-[#C86D51] font-extrabold block">
                            SAKIT
                          </span>
                          <span className="text-lg font-black text-[#8A3F28]">
                            {Math.round((sakit / total) * 100)}%
                          </span>
                          <span className="text-[9px] text-[#C86D51] font-bold block">
                            {sakit} orang
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Tabel Data Karyawan */}
              <div className="vintage-card p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E9E3D5] pb-3">
                  <div>
                    <h3 className="text-sm font-black text-[#2C2825] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#3E6B56]" /> DAFTAR
                      PRESENSI & DEMOGRAFI KARYAWAN ({filteredRecords.length}{" "}
                      STAF)
                    </h3>
                    <p className="text-[11px] text-[#6E675F] font-semibold mt-0.5">
                      Catatan keaktifan presensi, jam kerja harian, status staf,
                      dan area kerja
                    </p>
                  </div>

                  <div className="w-full sm:w-auto flex items-center gap-2 flex-wrap justify-end">
                    {/* Hidden File Input for Employees Import */}
                    <input
                      type="file"
                      ref={employeesFileInputRef}
                      onChange={handleImportExcel}
                      accept=".xlsx, .xls, .csv"
                      className="hidden"
                    />

                    <button
                      onClick={() => employeesFileInputRef.current?.click()}
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#E8F0EC] text-[#2A4A3B] text-xs font-extrabold flex items-center justify-center gap-1.5 border border-[#C5DACF] hover:bg-[#d8e6df] transition-colors shadow-sm"
                      title="Impor Data Presensi dari File Excel"
                    >
                      <Upload className="w-3.5 h-3.5" /> Impor Excel
                    </button>

                    <button
                      onClick={() =>
                        exportToExcel(filteredRecords, "Presensi_Demografi")
                      }
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#2A4A3B] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-[#1e382b] transition-colors shadow-sm"
                      title="Ekspor Data Presensi saat ini ke File Excel"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-300" />{" "}
                      Ekspor Excel
                    </button>

                    <button
                      onClick={downloadUnifiedTemplate}
                      className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-[#FAF5E8] text-[#C9933B] text-xs font-extrabold flex items-center justify-center gap-1.5 border border-[#E9E3D5] hover:bg-[#f3ead4] transition-colors"
                      title="Download Format Template Excel Presensi"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" /> Template Excel
                    </button>

                    {selectedIds.length > 0 && (
                      <button
                        onClick={handleDeleteBulk}
                        className="w-full sm:w-auto bg-[#C86D51] text-white px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow hover:bg-[#b05a40] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus (
                        {selectedIds.length}) Terpilih
                      </button>
                    )}
                  </div>
                </div>

                {/* Bulk selection info banner if items selected */}
                {selectedIds.length > 0 && (
                  <div className="bg-[#FAF0E6] border border-[#E8C8B8] rounded-xl px-4 py-2 flex items-center justify-between text-xs font-extrabold text-[#C86D51]">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-[#C86D51]" />
                      <span>{selectedIds.length} data karyawan dipilih</span>
                    </div>
                    <button
                      onClick={() => setSelectedIds([])}
                      className="text-[11px] underline font-bold hover:text-[#9e462d]"
                    >
                      Batal Pilih
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-semibold text-[#2C2825] border-separate border-spacing-y-1.5">
                    <thead>
                      <tr className="text-[#6E675F] uppercase text-[9px] tracking-wider font-extrabold px-3">
                        <th className="py-1.5 px-3 w-8">
                          <input
                            type="checkbox"
                            className="rounded accent-[#3E6B56] cursor-pointer"
                            checked={
                              filteredRecords.length > 0 &&
                              filteredRecords.every((r) =>
                                selectedIds.includes(r.id),
                              )
                            }
                            onChange={handleSelectAllFiltered}
                            title="Pilih Semua"
                          />
                        </th>
                        <th className="py-1.5 px-3">NIK & Nama Karyawan</th>
                        <th className="py-1.5 px-3">Gender & Status</th>
                        <th className="py-1.5 px-3">Departemen</th>
                        <th className="py-1.5 px-3">Area Pabrik</th>
                        <th className="py-1.5 px-3">Jam Kerja / Hari</th>
                        <th className="py-1.5 px-3">Status Presensi</th>
                        <th className="py-1.5 px-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecords.map((emp) => {
                        const isChecked = selectedIds.includes(emp.id);
                        return (
                          <tr
                            key={emp.id}
                            className={`vintage-card-flat hover:bg-[#EFEAE0] transition-colors ${
                              isChecked
                                ? "bg-[#F3ECE0] ring-1 ring-[#3E6B56]"
                                : ""
                            }`}
                          >
                            <td className="py-2.5 px-3 rounded-l-xl">
                              <input
                                type="checkbox"
                                className="rounded accent-[#3E6B56] cursor-pointer"
                                checked={isChecked}
                                onChange={() => handleSelectRow(emp.id)}
                              />
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#2C2825]">
                              <div>{emp.name}</div>
                              <div className="text-[9px] text-[#6E675F] font-normal">
                                {emp.nik} ({emp.year})
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                  emp.gender === "Male"
                                    ? "bg-[#E8F0EC] text-[#2A4A3B]"
                                    : "bg-[#FDF0EC] text-[#C86D51]"
                                }`}
                              >
                                {emp.gender === "Male"
                                  ? "👨 Male"
                                  : "👩 Female"}{" "}
                                ({emp.status})
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold">
                              {emp.dept}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#6E675F]">
                              {emp.location}
                            </td>
                            <td className="py-2.5 px-3 font-black text-[#3E6B56]">
                              {emp.workingHoursPerDay} Jam/Hari
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                  emp.attendanceStatus === "Hadir"
                                    ? "bg-[#E8F0EC] text-[#2A4A3B]"
                                    : emp.attendanceStatus === "Cuti"
                                      ? "bg-[#FAF5E8] text-[#C9933B]"
                                      : "bg-[#FDF0EC] text-[#C86D51]"
                                }`}
                              >
                                {emp.attendanceStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 rounded-r-xl text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => handleOpenEdit(emp)}
                                  className="p-1.5 rounded-lg bg-[#EAE3D2] text-[#3E6B56] hover:bg-[#3E6B56] hover:text-white transition-colors"
                                  title="Edit Data Karyawan"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteSingle(emp.id, emp.name)
                                  }
                                  className="p-1.5 rounded-lg bg-[#F5E6E1] text-[#C86D51] hover:bg-[#C86D51] hover:text-white transition-colors"
                                  title="Hapus Data Karyawan"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= FORM INPUT MODAL ================= */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="vintage-card bg-[#FAF7F0] w-full max-w-2xl p-5 sm:p-6 rounded-2xl shadow-2xl border-2 border-[#DCD4C4] relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-[#E9E3D5] pb-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#2C2825] flex items-center gap-2">
                  {editingId ? (
                    <>
                      <Pencil className="w-5 h-5 text-[#3E6B56]" /> FORM EDIT
                      DATA PAYROLL & HR
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5 text-[#3E6B56]" /> FORM INPUT
                      DATA PAYROLL & HR
                    </>
                  )}
                </h3>
                <p className="text-xs text-[#6E675F] font-semibold mt-0.5">
                  {editingId
                    ? "Perbarui informasi data karyawan & komponen gaji di database"
                    : "Isi formulir di bawah ini untuk mencatat data karyawan baru & komponen gaji"}
                </p>
              </div>

              <button
                onClick={() => setIsFormOpen(false)}
                className="w-8 h-8 rounded-xl vintage-inset flex items-center justify-center text-[#6E675F] hover:text-[#2C2825]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-black text-[#3E6B56] uppercase tracking-wider">
                  1. Informasi Karyawan
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      NIK (Nomor Induk Karyawan)
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nik || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, nik: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Nama Lengkap Karyawan
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama karyawan..."
                      value={formData.name || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Jenis Kelamin (Gender)
                    </label>
                    <select
                      value={formData.gender || "Male"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          gender: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      <option value="Male">Male (Pria)</option>
                      <option value="Female">Female (Wanita)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Status Karyawan
                    </label>
                    <select
                      value={formData.status || "Permanent"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      <option value="Permanent">Permanent (Tetap)</option>
                      <option value="Contract">Contract (Kontrak)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-[#E9E3D5]">
                <h4 className="text-xs font-black text-[#3E6B56] uppercase tracking-wider">
                  2. Penempatan & Unit Kerja
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Divisi Utama
                    </label>
                    <select
                      value={formData.division || "Production"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          division: e.target.value as DivisionName,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      {CANONICAL_DIVISIONS.map((division) => (
                        <option key={division} value={division}>
                          {division}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Departemen
                    </label>
                    <select
                      value={formData.dept || "OPR_Production Ice Cream"}
                      onChange={(e) =>
                        setFormData({ ...formData, dept: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      <option value="OPR_Engineering">OPR_Engineering</option>
                      <option value="OPR_Production Ice Cream">
                        OPR_Production Ice Cream
                      </option>
                      <option value="OPR_Quality Assurance">
                        OPR_Quality Assurance
                      </option>
                      <option value="OPR_Warehouse">OPR_Warehouse</option>
                      <option value="OPR_HRGA">OPR_HRGA</option>
                      <option value="OPR_PPIC">OPR_PPIC</option>
                      <option value="OPR_EHS">OPR_EHS</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Area / Pabrik
                    </label>
                    <select
                      value={formData.location || "Sukabumi"}
                      disabled
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#6E675F] bg-[#EFEAE0] border border-[#E2D9C8] cursor-not-allowed"
                    >
                      <option value="Sukabumi">Sukabumi</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-[#E9E3D5]">
                <h4 className="text-xs font-black text-[#3E6B56] uppercase tracking-wider">
                  3. Komponen Financial & Waktu
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Gaji Pokok (Salaries Rp)
                    </label>
                    <input
                      type="number"
                      required
                      step="100000"
                      value={String(formData.basicSalary ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          basicSalary: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Jam Lembur (Hrs)
                    </label>
                    <input
                      type="number"
                      required
                      value={String(formData.otHours ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          otHours: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Nominal Lembur (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      value={String(formData.otAmount ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          otAmount: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Klaim Medis (Rp)
                    </label>
                    <input
                      type="number"
                      required
                      value={String(formData.medicalAmount ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          medicalAmount: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Tipe Klaim Medis
                    </label>
                    <select
                      value={formData.medicalType || "Outpatient"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          medicalType: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      <option value="Outpatient">
                        Rawat Jalan (Outpatient)
                      </option>
                      <option value="Inpatient">Rawat Inap (Inpatient)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Bonus/THR (Irreguler Rp)
                    </label>
                    <input
                      type="number"
                      required
                      value={String(formData.irregularBonus ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          irregularBonus: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Rata-rata Jam Kerja/Hari
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={String(formData.workingHoursPerDay ?? "")}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFormData({
                          ...formData,
                          workingHoursPerDay: v === "" ? 0 : Number(v),
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Status Kehadiran
                    </label>
                    <select
                      value={formData.attendanceStatus || "Hadir"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          attendanceStatus: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      <option value="Hadir">Hadir Normal</option>
                      <option value="Cuti">Cuti</option>
                      <option value="Ijin">Ijin</option>
                      <option value="Sakit">Sakit</option>
                    </select>
                  </div>

                  {/* YEAR SELECTION IN FORM */}
                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Pilih Tahun
                    </label>
                    <select
                      value={formData.year || "2026"}
                      onChange={(e) =>
                        setFormData({ ...formData, year: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      {YEARS_LIST.map((y) => (
                        <option key={y} value={y}>
                          Tahun {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#6E675F] block mb-1">
                      Pilih Bulan
                    </label>
                    <select
                      value={formData.month || "Apr"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          month: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl vintage-inset text-xs font-bold text-[#2C2825] border border-[#E2D9C8]"
                    >
                      {MONTHS_LIST.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E9E3D5] mt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl vintage-inset text-xs font-bold text-[#6E675F] hover:text-[#2C2825]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl vintage-pill-active text-xs font-black flex items-center gap-2 shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan & Catat ke Grafik</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= VINTAGE CONFIRMATION MODAL ================= */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="vintage-card bg-[#FAF7F0] w-full max-w-md p-6 rounded-2xl shadow-2xl border-2 border-[#DCD4C4] relative flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
            <div
              className={`p-3 rounded-2xl mb-3 border ${
                confirmModal.variant === "danger"
                  ? "bg-[#FDF0EC] border-[#F5C4B5] text-[#C86D51]"
                  : "bg-[#FAF5E8] border-[#E8D6B5] text-[#C9933B]"
              }`}
            >
              <AlertTriangle className="w-8 h-8" />
            </div>

            <h3 className="text-base font-black text-[#2C2825]">
              {confirmModal.title}
            </h3>

            <p className="text-xs text-[#6E675F] font-semibold mt-1.5 leading-relaxed">
              {confirmModal.message}
            </p>

            <div className="flex items-center gap-2.5 w-full mt-6 pt-3 border-t border-[#E9E3D5]">
              <button
                type="button"
                onClick={() =>
                  setConfirmModal((prev) => ({ ...prev, isOpen: false }))
                }
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-[#EAE3D2] text-[#6E675F] hover:bg-[#DCD4C4] transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black text-white shadow-md transition-colors flex items-center justify-center gap-1.5 ${
                  confirmModal.variant === "danger"
                    ? "bg-[#C86D51] hover:bg-[#b05a40]"
                    : "bg-[#3E6B56] hover:bg-[#2e5040]"
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= VINTAGE TOAST NOTIFICATION ================= */}
      {toastState && (
        <div className="fixed bottom-6 right-6 z-[110] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border-2 flex items-center gap-3 text-xs font-black ${
              toastState.type === "success"
                ? "bg-[#E8F0EC] border-[#A8C8B8] text-[#2A4A3B]"
                : toastState.type === "error"
                  ? "bg-[#FDF0EC] border-[#F5C4B5] text-[#8A3F28]"
                  : "bg-[#FAF5E8] border-[#E8D6B5] text-[#C9933B]"
            }`}
          >
            {toastState.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-[#3E6B56]" />
            )}
            {toastState.type === "error" && (
              <AlertTriangle className="w-4 h-4 text-[#C86D51]" />
            )}
            {toastState.type === "info" && (
              <Activity className="w-4 h-4 text-[#C9933B]" />
            )}
            <span>{toastState.message}</span>
            <button
              onClick={() => setToastState(null)}
              className="ml-2 hover:opacity-75 transition-opacity"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
