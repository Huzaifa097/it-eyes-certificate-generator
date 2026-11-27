import { lookup, privateHeaders, readJson, recordsDatabase } from "@/lib/verification";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const value = await readJson(request, 256);
  if (!value || typeof value !== "object" || !("token" in value) || typeof value.token !== "string" ||
    !/^[0-9a-f]{64}$/.test(value.token)) {
    return Response.json({ id: null }, { status: 400, headers: privateHeaders });
  }
  try {
    const id = lookup(recordsDatabase(), value.token);
    return Response.json({ id }, { status: id ? 200 : 404, headers: privateHeaders });
  } catch {
    console.error("Certificate record lookup failed.");
    return Response.json({ id: null }, { status: 503, headers: privateHeaders });
  }
}
