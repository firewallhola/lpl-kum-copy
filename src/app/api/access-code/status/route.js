import { getRedis } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const redis = await getRedis();

    const raw = await redis.get("access_code_requests");
    const requests = raw ? JSON.parse(raw) : [];

    return Response.json({ requests });
  } catch (error) {
    console.error("Access-code status error:", error);
    return Response.json({ requests: [] }, { status: 500 });
  }
}