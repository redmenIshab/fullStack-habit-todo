import { NextRequest, NextResponse } from 'next/server';
import { db, isInMemory, memStore, prismaExec } from '@/lib/db';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    const day = todayISO();

    if (isInMemory()) {
      // ensure habit exists
      const exists = memStore().habits.some(h => h.id === id);
      if (!exists) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      
      const idx = memStore().checks.findIndex(c => c.habitId === id && c.day === day);
      let doneToday: boolean;
      
      if (idx >= 0) {
        memStore().checks.splice(idx, 1);
        doneToday = false;
      } else {
        memStore().checks.push({ id: crypto.randomUUID(), habitId: id, day });
        doneToday = true;
      }
      
      return NextResponse.json({ doneToday });
    } else {
      const prisma = db();
      
      const habit = await prismaExec(() =>
        prisma.habit.findUnique({ where: { id } })
      );
      
      if (!habit) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      
      const existing = await prismaExec(() =>
        prisma.habitCheck.findUnique({
          where: { habitId_day: { habitId: id, day: new Date(day) } }
        })
      );
      
      let doneToday: boolean;
      
      if (existing) {
        await prismaExec(() =>
          prisma.habitCheck.delete({ where: { id: existing.id } })
        );
        doneToday = false;
      } else {
        await prismaExec(() =>
          prisma.habitCheck.create({ data: { habitId: id, day: new Date(day) } })
        );
        doneToday = true;
      }
      
      return NextResponse.json({ doneToday });
    }
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? 'Internal Server Error' },
      { status: 500 }
    );
  }
}
