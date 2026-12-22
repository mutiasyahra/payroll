import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const isMissingTableError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2021";

// PUT: Update single employee record by ID
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await prisma.employeeRecord.update({
      where: { id },
      data: {
        nik: body.nik,
        name: body.name,
        gender: body.gender,
        status: body.status,
        division: body.division,
        dept: body.dept,
        location: body.location,
        month: body.month,
        year: body.year,
        basicSalary: Number(body.basicSalary),
        otHours: Number(body.otHours),
        otAmount: Number(body.otAmount),
        medicalAmount: Number(body.medicalAmount),
        medicalType: body.medicalType,
        irregularBonus: Number(body.irregularBonus),
        workingHoursPerDay: Number(body.workingHoursPerDay),
        attendanceStatus: body.attendanceStatus,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    if (isMissingTableError(error)) {
      return NextResponse.json(
        { error: "Payroll table is not ready yet." },
        { status: 503 },
      );
    }

    console.error("PUT /api/payroll/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Delete single record by ID
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await prisma.employeeRecord.delete({
      where: { id },
    });

    return NextResponse.json({ message: `Record ${id} berhasil dihapus!` });
  } catch (error: any) {
    if (isMissingTableError(error)) {
      return NextResponse.json(
        { error: "Payroll table is not ready yet." },
        { status: 503 },
      );
    }

    console.error("DELETE /api/payroll/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
