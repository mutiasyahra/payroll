export interface MockEmployeeRecord {
  id: string;
  nik: string;
  name: string;
  gender: "Male" | "Female";
  status: "Permanent" | "Contract";
  division:
    | "Engineering"
    | "Production"
    | "Quality Assurance"
    | "Warehouse"
    | "HRGA"
    | "PPIC"
    | "EHS";
  dept: string;
  location: string;
  month:
    | "Jan"
    | "Feb"
    | "Mar"
    | "Apr"
    | "Mei"
    | "Jun"
    | "Jul"
    | "Agu"
    | "Sep"
    | "Okt"
    | "Nov"
    | "Des"
    | "All";
  year: string;
  basicSalary: number;
  otHours: number;
  otAmount: number;
  medicalAmount: number;
  medicalType: "Outpatient" | "Inpatient";
  irregularBonus: number;
  workingHoursPerDay: number;
  attendanceStatus: "Hadir" | "Cuti" | "Ijin" | "Sakit";
}

const STORAGE_KEY = "payroll_dashboard_demo_records_v1";

export const INITIAL_PAYROLL_DATA: MockEmployeeRecord[] = [
  // JANUARI 2026
  {
    id: "mock-1",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Jan",
    year: "2026",
    basicSalary: 8500000,
    otHours: 20,
    otAmount: 1000000,
    medicalAmount: 300000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.5,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-2",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Jan",
    year: "2026",
    basicSalary: 9200000,
    otHours: 15,
    otAmount: 900000,
    medicalAmount: 500000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 9.0,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-3",
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "Quality Assurance",
    dept: "OPR_Quality Assurance",
    location: "Sukabumi",
    month: "Jan",
    year: "2026",
    basicSalary: 7800000,
    otHours: 10,
    otAmount: 500000,
    medicalAmount: 1200000,
    medicalType: "Inpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.2,
    attendanceStatus: "Hadir",
  },

  // FEBRUARI 2026
  {
    id: "mock-4",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Feb",
    year: "2026",
    basicSalary: 8500000,
    otHours: 18,
    otAmount: 900000,
    medicalAmount: 150000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.4,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-5",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Feb",
    year: "2026",
    basicSalary: 9200000,
    otHours: 25,
    otAmount: 1500000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.8,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-6",
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "Warehouse",
    dept: "OPR_Warehouse",
    location: "Sukabumi",
    month: "Feb",
    year: "2026",
    basicSalary: 6800000,
    otHours: 12,
    otAmount: 600000,
    medicalAmount: 800000,
    medicalType: "Inpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.0,
    attendanceStatus: "Hadir",
  },

  // MARET 2026
  {
    id: "mock-7",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Mar",
    year: "2026",
    basicSalary: 8500000,
    otHours: 22,
    otAmount: 1100000,
    medicalAmount: 400000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.6,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-8",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Mar",
    year: "2026",
    basicSalary: 9200000,
    otHours: 10,
    otAmount: 600000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 1500000,
    workingHoursPerDay: 8.5,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-9",
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "Quality Assurance",
    dept: "OPR_Quality Assurance",
    location: "Sukabumi",
    month: "Mar",
    year: "2026",
    basicSalary: 7800000,
    otHours: 8,
    otAmount: 400000,
    medicalAmount: 600000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.1,
    attendanceStatus: "Hadir",
  },

  // APRIL 2026
  {
    id: "mock-10",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 8500000,
    otHours: 24,
    otAmount: 1200000,
    medicalAmount: 450000,
    medicalType: "Outpatient",
    irregularBonus: 2500000,
    workingHoursPerDay: 8.8,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-11",
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "Quality Assurance",
    dept: "OPR_Quality Assurance",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 7800000,
    otHours: 12,
    otAmount: 600000,
    medicalAmount: 850000,
    medicalType: "Inpatient",
    irregularBonus: 1500000,
    workingHoursPerDay: 8.2,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-12",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 9200000,
    otHours: 30,
    otAmount: 1800000,
    medicalAmount: 200000,
    medicalType: "Outpatient",
    irregularBonus: 3000000,
    workingHoursPerDay: 9.1,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-13",
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "Warehouse",
    dept: "OPR_Warehouse",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 6500000,
    otHours: 8,
    otAmount: 400000,
    medicalAmount: 150000,
    medicalType: "Outpatient",
    irregularBonus: 750000,
    workingHoursPerDay: 8.0,
    attendanceStatus: "Cuti",
  },
  {
    id: "mock-14",
    nik: "EMP-202405",
    name: "Rizky Pratama",
    gender: "Male",
    status: "Permanent",
    division: "HRGA",
    dept: "HR_General Affairs",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 7900000,
    otHours: 6,
    otAmount: 300000,
    medicalAmount: 250000,
    medicalType: "Outpatient",
    irregularBonus: 1000000,
    workingHoursPerDay: 8.3,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-15",
    nik: "EMP-202406",
    name: "Nadia Putri",
    gender: "Female",
    status: "Permanent",
    division: "PPIC",
    dept: "OPR_PPIC",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 8100000,
    otHours: 14,
    otAmount: 700000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 1200000,
    workingHoursPerDay: 8.5,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-16",
    nik: "EMP-202407",
    name: "Hendra Wijaya",
    gender: "Male",
    status: "Permanent",
    division: "EHS",
    dept: "OPR_EHS",
    location: "Sukabumi",
    month: "Apr",
    year: "2026",
    basicSalary: 8400000,
    otHours: 9,
    otAmount: 450000,
    medicalAmount: 350000,
    medicalType: "Outpatient",
    irregularBonus: 800000,
    workingHoursPerDay: 8.4,
    attendanceStatus: "Hadir",
  },

  // MEI 2026
  {
    id: "mock-17",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Mei",
    year: "2026",
    basicSalary: 8500000,
    otHours: 15,
    otAmount: 750000,
    medicalAmount: 200000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.3,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-18",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Mei",
    year: "2026",
    basicSalary: 9200000,
    otHours: 20,
    otAmount: 1200000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.7,
    attendanceStatus: "Hadir",
  },

  // JUNI 2026
  {
    id: "mock-19",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Jun",
    year: "2026",
    basicSalary: 8500000,
    otHours: 12,
    otAmount: 600000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.2,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-20",
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "Quality Assurance",
    dept: "OPR_Quality Assurance",
    location: "Sukabumi",
    month: "Jun",
    year: "2026",
    basicSalary: 7800000,
    otHours: 14,
    otAmount: 700000,
    medicalAmount: 300000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.3,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-21",
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "Warehouse",
    dept: "OPR_Warehouse",
    location: "Sukabumi",
    month: "Jun",
    year: "2026",
    basicSalary: 6800000,
    otHours: 15,
    otAmount: 750000,
    medicalAmount: 950000,
    medicalType: "Inpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.1,
    attendanceStatus: "Hadir",
  },

  // JULI 2026
  {
    id: "mock-22",
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "Production",
    dept: "OPR_Production Ice Cream",
    location: "Sukabumi",
    month: "Jul",
    year: "2026",
    basicSalary: 8500000,
    otHours: 25,
    otAmount: 1250000,
    medicalAmount: 100000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.5,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-23",
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "Engineering",
    dept: "OPR_Engineering",
    location: "Sukabumi",
    month: "Jul",
    year: "2026",
    basicSalary: 9200000,
    otHours: 28,
    otAmount: 1680000,
    medicalAmount: 400000,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.9,
    attendanceStatus: "Hadir",
  },
  {
    id: "mock-24",
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "Quality Assurance",
    dept: "OPR_Quality Assurance",
    location: "Sukabumi",
    month: "Jul",
    year: "2026",
    basicSalary: 7800000,
    otHours: 16,
    otAmount: 800000,
    medicalAmount: 0,
    medicalType: "Outpatient",
    irregularBonus: 0,
    workingHoursPerDay: 8.4,
    attendanceStatus: "Hadir",
  },
];

export function loadMockRecords(): MockEmployeeRecord[] {
  if (typeof window === "undefined") return INITIAL_PAYROLL_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(INITIAL_PAYROLL_DATA),
      );
      return INITIAL_PAYROLL_DATA;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PAYROLL_DATA;
  } catch {
    return INITIAL_PAYROLL_DATA;
  }
}

export function saveMockRecords(records: MockEmployeeRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error("Failed to save mock records:", err);
  }
}

export function createMockRecord(
  input: Partial<MockEmployeeRecord>,
): MockEmployeeRecord[] {
  const current = loadMockRecords();
  const newRecord: MockEmployeeRecord = {
    id: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nik: String(input.nik || ""),
    name: String(input.name || ""),
    gender: input.gender === "Female" ? "Female" : "Male",
    status: input.status === "Contract" ? "Contract" : "Permanent",
    division: input.division || "Production",
    dept: input.dept || "OPR_Production Ice Cream",
    location: input.location || "Sukabumi",
    month: input.month || "Apr",
    year: String(input.year || "2026"),
    basicSalary: Number(input.basicSalary) || 7500000,
    otHours: Number(input.otHours) || 0,
    otAmount: Number(input.otAmount) || 0,
    medicalAmount: Number(input.medicalAmount) || 0,
    medicalType: input.medicalType === "Inpatient" ? "Inpatient" : "Outpatient",
    irregularBonus: Number(input.irregularBonus) || 0,
    workingHoursPerDay: Number(input.workingHoursPerDay) || 8.5,
    attendanceStatus: input.attendanceStatus || "Hadir",
  };
  const updated = [newRecord, ...current];
  saveMockRecords(updated);
  return updated;
}

export function bulkCreateMockRecords(
  items: Partial<MockEmployeeRecord>[],
): MockEmployeeRecord[] {
  const current = loadMockRecords();
  const created: MockEmployeeRecord[] = items.map((item, idx) => ({
    id: `mock-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    nik: String(item.nik || ""),
    name: String(item.name || ""),
    gender: item.gender === "Female" ? "Female" : "Male",
    status: item.status === "Contract" ? "Contract" : "Permanent",
    division: item.division || "Production",
    dept: item.dept || "OPR_Production Ice Cream",
    location: item.location || "Sukabumi",
    month: item.month || "Apr",
    year: String(item.year || "2026"),
    basicSalary: Number(item.basicSalary) || 7500000,
    otHours: Number(item.otHours) || 0,
    otAmount: Number(item.otAmount) || 0,
    medicalAmount: Number(item.medicalAmount) || 0,
    medicalType: item.medicalType === "Inpatient" ? "Inpatient" : "Outpatient",
    irregularBonus: Number(item.irregularBonus) || 0,
    workingHoursPerDay: Number(item.workingHoursPerDay) || 8.5,
    attendanceStatus: item.attendanceStatus || "Hadir",
  }));
  const updated = [...created, ...current];
  saveMockRecords(updated);
  return updated;
}

export function updateMockRecord(
  id: string,
  input: Partial<MockEmployeeRecord>,
): MockEmployeeRecord[] {
  const current = loadMockRecords();
  const updated = current.map((rec) =>
    rec.id === id
      ? {
          ...rec,
          ...input,
          basicSalary: Number(input.basicSalary ?? rec.basicSalary),
          otHours: Number(input.otHours ?? rec.otHours),
          otAmount: Number(input.otAmount ?? rec.otAmount),
          medicalAmount: Number(input.medicalAmount ?? rec.medicalAmount),
          irregularBonus: Number(input.irregularBonus ?? rec.irregularBonus),
          workingHoursPerDay: Number(
            input.workingHoursPerDay ?? rec.workingHoursPerDay,
          ),
        }
      : rec,
  );
  saveMockRecords(updated);
  return updated;
}

export function deleteMockRecord(id: string): MockEmployeeRecord[] {
  const updated = loadMockRecords().filter((rec) => rec.id !== id);
  saveMockRecords(updated);
  return updated;
}

export function bulkDeleteMockRecords(ids: string[]): MockEmployeeRecord[] {
  const idSet = new Set(ids);
  const updated = loadMockRecords().filter((rec) => !idSet.has(rec.id));
  saveMockRecords(updated);
  return updated;
}

export function resetMockRecords(): MockEmployeeRecord[] {
  saveMockRecords(INITIAL_PAYROLL_DATA);
  return INITIAL_PAYROLL_DATA;
}
