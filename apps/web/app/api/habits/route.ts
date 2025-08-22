import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, isInMemory, memStore, prismaExec } from "@/lib/db";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  userId: z.string(),
});

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

type HabitDTO = {
  id: string;
  title: string;
  doneToday: boolean;
  checks: [];
  userId: string;
};

export async function GET() {
  if (isInMemory()) {
    const t = todayISO();
    const data = memStore().habits.map((h) => ({
      id: h.id,
      title: h.title,
      doneToday: memStore().checks.some(
        (c) => c.habitId === h.id && c.day === t
      ),
    }));

    return NextResponse.json(data);
  } else {
    try {
      const t = todayISO();
      const prisma = db();

      const habits = await prismaExec(() =>
        prisma.habit.findMany({
          include: {
            checks: { where: { day: new Date(t) }, select: { id: true } },
          },
        })
      );

      const data: HabitDTO[] = habits.map((h: HabitDTO) => ({
        id: h.id,
        title: h.title,
        doneToday: h.checks.length > 0,
        userId: h.userId,
      }));

      return NextResponse.json(data);
    } catch (e: any) {
      return NextResponse.json(
        { error: e?.message ?? "Internal Server Error" },
        { status: 500 }
      );
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, userId } = createSchema.parse(body);
    if (isInMemory()) {
      const id = crypto.randomUUID();
      memStore().habits.push({ id, title, createdAt: new Date(), userId });

      return NextResponse.json(
        { id, title, doneToday: false, userId },
        { status: 201 }
      );
    } else {
      const prisma = db();
      const h = await prismaExec(() =>
        prisma.habit.create({ data: { title, userId: userId } })
      );

      return NextResponse.json(
        { id: h.id, title: h.title, doneToday: false, userId: h.userId },
        { status: 201 }
      );
    }
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message ?? "Bad Request" },
      { status: 400 }
    );
  }
}
