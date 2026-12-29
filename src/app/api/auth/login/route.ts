import { isSameOriginRequest, jsonPrivate, loginWithPassword } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인할 수 없습니다." }, 403);
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  const result = await loginWithPassword(password);

  switch (result) {
    case "ok":
      return jsonPrivate({ ok: true });
    case "locked":
      return jsonPrivate({ error: "잠시 후 다시 시도해 주세요." }, 429);
    case "invalid":
      return jsonPrivate({ error: "비밀번호가 올바르지 않습니다." }, 401);
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
}
