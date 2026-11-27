import { NextResponse } from "next/server";
import { cronAuthError } from "@/lib/cronAuth";
import { renameUser } from "@/lib/db";

// Rename a user without opening the database:
//   curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
//     "https://<site>/api/admin/rename-user?from=Old%20Name&to=New%20Name"
// Guarded by the same CRON_SECRET as the cron endpoints.
export async function POST(req: Request) {
  const authError = cronAuthError(req);
  if (authError) {
    return NextResponse.json({ error: authError.error }, { status: authError.status });
  }

  const params = new URL(req.url).searchParams;
  const from = params.get("from")?.trim();
  const to = params.get("to")?.trim();
  if (!from || !to) {
    return NextResponse.json({ error: "Pass both ?from= and ?to=" }, { status: 400 });
  }

  try {
    const user = await renameUser(from, to);
    if (!user) {
      return NextResponse.json({ error: `No user named "${from}"` }, { status: 404 });
    }
    return NextResponse.json({ renamed: { from, to: user.name, id: user.id } });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "23505") {
      return NextResponse.json({ error: `Someone is already named "${to}"` }, { status: 409 });
    }
    throw err;
  }
}
