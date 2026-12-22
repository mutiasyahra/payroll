import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const isMissingTableError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2021";

// Normalize legacy division strings to canonical 7 names used by frontend
const normalizeDivision = (value: any) => {
  const v = String(value || "").trim();
  switch (v) {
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
    case "HR_General Affairs":
      return "HRGA";
    case "OPR PPIC":
      return "PPIC";
    case "OPR EHS":
      return "EHS";
    default:
      return v || "Production";
  }
};

// Initial seed data to seed DB if empty
// Initial seed data to seed DB if empty
const INITIAL_SEED = [
  // JANUARI 2026
  {
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "SLS Sales",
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
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "ADM Fin & Acc",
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
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "SLS Sales",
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
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "SLS Sales",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "ADM Fin & Acc",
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

  // MEI 2026
  {
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "SLS Sales",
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
    nik: "EMP-202404",
    name: "Dewi Lestari",
    gender: "Female",
    status: "Contract",
    division: "ADM Fin & Acc",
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
    nik: "EMP-202401",
    name: "Budi Santoso",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202403",
    name: "Ahmad Dahlan",
    gender: "Male",
    status: "Permanent",
    division: "MFG Operation",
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
    nik: "EMP-202402",
    name: "Siti Rahmawati",
    gender: "Female",
    status: "Permanent",
    division: "SLS Sales",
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

// GET: Fetch all payroll records (seed if empty)
export async function GET() {
  try {
    const count = await prisma.employeeRecord.count();
    if (count === 0) {
      // Note: Automatic seeding is disabled to avoid re-populating
      // the database after an intentional bulk delete by the user.
      // To seed manually, call the POST /api/payroll endpoint with
      // the INITIAL_SEED payload or use a dedicated seed script.
      console.log("DB empty — auto-seed skipped (to avoid accidental reseed).");
      return NextResponse.json([], { status: 200 });
    }

    // Sync legacy location strings in existing DB records to "Sukabumi"
    await prisma.employeeRecord.updateMany({
      where: {
        location: {
          in: ["Dairy Jakarta", "Dairy Head Office", "HRGA East"],
        },
      },
      data: {
        location: "Sukabumi",
      },
    });

    // Map any old department names to the new 4 departments in existing DB records
    await prisma.employeeRecord.updateMany({
      where: {
        dept: {
          in: [
            "OPR_Production L&B",
            "OPR_Production Powder",
            "OPR_Production SCM",
          ],
        },
      },
      data: { dept: "OPR_Production Ice Cream" },
    });
    await prisma.employeeRecord.updateMany({
      where: { dept: "OPR_Safety" },
      data: { dept: "OPR_Engineering" },
    });
    await prisma.employeeRecord.updateMany({
      where: { dept: "HR_General Affairs" },
      data: { dept: "OPR_Warehouse" },
    });
    await prisma.employeeRecord.updateMany({
      where: { dept: "SLS_Sales" },
      data: { dept: "OPR_Quality Assurance" },
    });

    // Migrate legacy division names to the canonical seven divisions
    await prisma.employeeRecord.updateMany({
      where: {
        division: {
          in: [
            "MFG Operation",
            "SLS Sales",
            "R&D Resrh. Dev",
            "ADM Fin & Acc",
            "ADM HR",
          ],
        },
      },
      data: { division: "Production" },
    });

    const records = await prisma.employeeRecord.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(records);
  } catch (error: any) {
    if (isMissingTableError(error)) {
      console.warn(
        "EmployeeRecord table is not available yet; returning an empty payroll payload.",
      );
      return NextResponse.json([], { status: 200 });
    }

    console.error("GET /api/payroll error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Create a new payroll record (Single or Bulk Array)
export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (Array.isArray(body)) {
      const formattedData = body.map((item) => ({
        nik: String(item.nik),
        name: String(item.name),
        gender: item.gender || "Male",
        status: item.status || "Permanent",
        division: normalizeDivision(item.division),
        dept: item.dept || "OPR_Production L&B",
        location: item.location || "Sukabumi",
        month: item.month || "Apr",
        year: String(item.year || "2026"),
        basicSalary: Number(item.basicSalary) || 7500000,
        otHours: Number(item.otHours) || 0,
        otAmount: Number(item.otAmount) || 0,
        medicalAmount: Number(item.medicalAmount) || 0,
        medicalType: item.medicalType || "Outpatient",
        irregularBonus: Number(item.irregularBonus) || 0,
        workingHoursPerDay: Number(item.workingHoursPerDay) || 8.5,
        attendanceStatus: item.attendanceStatus || "Hadir",
      }));

      const result = await prisma.employeeRecord.createMany({
        data: formattedData,
        skipDuplicates: true,
      });

      return NextResponse.json(
        {
          message: `${result.count} data berhasil diimpor!`,
          count: result.count,
        },
        { status: 201 },
      );
    }

    const record = await prisma.employeeRecord.create({
      data: {
        nik: body.nik,
        name: body.name,
        gender: body.gender || "Male",
        status: body.status || "Permanent",
        division: normalizeDivision(body.division),
        dept: body.dept || "OPR_Production L&B",
        location: body.location || "Sukabumi",
        month: body.month || "Apr",
        year: String(body.year || "2026"),
        basicSalary: Number(body.basicSalary) || 7500000,
        otHours: Number(body.otHours) || 0,
        otAmount: Number(body.otAmount) || 0,
        medicalAmount: Number(body.medicalAmount) || 0,
        medicalType: body.medicalType || "Outpatient",
        irregularBonus: Number(body.irregularBonus) || 0,
        workingHoursPerDay: Number(body.workingHoursPerDay) || 8.5,
        attendanceStatus: body.attendanceStatus || "Hadir",
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/payroll error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Bulk delete records
export async function DELETE(req: Request) {
  try {
    // Support ids in request body (JSON) or as query param: ?ids=id1,id2
    let ids: string[] | undefined;
    try {
      const body = await req.json();
      if (body && body.ids) {
        ids = Array.isArray(body.ids) ? body.ids : [String(body.ids)];
      }
    } catch (err) {
      // ignore JSON parse errors; we'll try query params next
    }

    if (!ids || ids.length === 0) {
      try {
        const url = new URL(req.url);
        const idsParam = url.searchParams.get("ids");
        if (idsParam) {
          ids = idsParam
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
      } catch (err) {
        // ignore
      }
    }

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "Parameter 'ids' (array) diperlukan!" },
        { status: 400 },
      );
    }

    const result = await prisma.employeeRecord.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    return NextResponse.json({
      message: `${result.count} data berhasil dihapus!`,
      count: result.count,
    });
  } catch (error: any) {
    console.error("DELETE /api/payroll error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
