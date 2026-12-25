import { getRedis } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const id = body?.id;
    const type = body?.type === "access-code" ? "access-code" : "forgot";
    const key =
      type === "access-code" ? "access_code_requests" : "forgot_requests";

    const redis = await getRedis();
    const raw = await redis.get(key);
    const requests = raw ? JSON.parse(raw) : [];

    let targetId = id;
    if (!targetId) {
      const latest = [...requests]
        .reverse()
        .find((r) => !r.approved && !r.denied);
      targetId = latest?.id;
    }

    if (!targetId) {
      return Response.json(
        { denied: false, message: "No request found" },
        { status: 404 }
      );
    }

    let found = false;
    const updated = requests.map((r) => {
      if (String(r.id) === String(targetId)) {
        found = true;
        if (r.approved) return r;
        return { ...r, denied: true, approved: false };
      }
      return r;
    });

    if (!found) {
      return Response.json(
        { denied: false, message: "Request not found" },
        { status: 404 }
      );
    }

    await redis.set(key, JSON.stringify(updated));
    return Response.json({ denied: true, id: targetId, type });
  } catch (error) {
    console.error("Deny route error:", error);
    return Response.json(
      { denied: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}