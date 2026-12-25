import { getRedis } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = body?.code ?? "";

    const redis = await getRedis();

    const raw = await redis.get("access_code_requests");
    const requests = raw ? JSON.parse(raw) : [];

    const id = crypto.randomUUID();

    requests.push({
      id,
      code,
      approved: false,
      denied: false,
      createdAt: Date.now(),
    });

    await redis.set("access_code_requests", JSON.stringify(requests));

    return Response.json({ id });
  } catch (error) {
    console.error("Access-code submit error:", error);
    return Response.json({ error: "Submit failed" }, { status: 500 });
  }
}