import { NextRequest } from "next/server";
import { prepare } from "@/lib/agenda";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
  )
    return Response.json({ ok: false }, { status: 401 });
  const status = await prepare();
  return Response.json(
    { status },
    { status: ["retry", "unavailable"].includes(status) ? 503 : 200 },
  );
}
