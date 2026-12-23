import { prepare } from "@/lib/agenda";
export const dynamic = "force-dynamic";
// No input, recipient or time overrides. The same daily plan as the cron.
export async function GET() {
  const status =
    process.env.VERCEL_ENV === "production" ? await prepare() : "waiting";
  return Response.json(
    { status },
    { headers: { "Cache-Control": "no-store" } },
  );
}
