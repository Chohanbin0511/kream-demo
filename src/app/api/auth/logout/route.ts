import { isSameOriginRequest, jsonPrivate, logoutSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }
  await logoutSession();
  return jsonPrivate({ ok: true });
}
