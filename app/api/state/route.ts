import { authorized } from '@/lib/private';
import { NextResponse } from "next/server";
import { getState, updateState, rolloverStreakIfNewDay } from "@/lib/state";

export const dynamic = "force-dynamic";

export async function GET() {
  if(!await authorized()) return NextResponse.json({ok:false},{status:401});
  const state = await updateState((s) => rolloverStreakIfNewDay(s));
  return NextResponse.json(state);
}
