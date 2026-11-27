import { authorized, privateHeaders, publicOrigin, readJson, RecordConflict, recordsDatabase, register, validateRecords } from "@/lib/verification";

export const runtime = "nodejs";

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: privateHeaders });
}

export async function POST(request: Request) {
  const origin = publicOrigin();
  const secret = process.env.ISSUER_KEY;
  if (!origin || !secret || !/^[0-9a-f]{64}$/.test(secret)) {
    return reply({ error: "Verification issuance is not configured on this server." }, 503);
  }
  if (request.headers.get("origin") !== origin || !authorized(secret, request.headers.get("authorization"))) {
    return reply({ error: "Check your issuer key and open the studio from the configured verification origin." }, 403);
  }
  const records = validateRecords(await readJson(request, 32_768));
  if (!records) return reply({ error: "Invalid certificate batch." }, 400);
  try {
    register(recordsDatabase(), records);
    return reply({ origin });
  } catch (error) {
    if (error instanceof RecordConflict) return reply({ error: "A certificate ID or verification token is already in use." }, 409);
    console.error("Certificate record write failed.");
    return reply({ error: "Certificate storage is temporarily unavailable." }, 503);
  }
}
