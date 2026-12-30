import { isSameOriginRequest, jsonPrivate, logoutSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인할 수 없습니다." }, 403);
  }
  await logoutSession();
  return jsonPrivate({ ok: true });
}
