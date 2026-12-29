import { isSameOriginRequest, jsonPrivate, registerCalendarId } from "@/lib/auth";
import { normalizeCalendarId } from "@/lib/family";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인할 수 없습니다." }, 403);
  }

  const body = (await request.json().catch(() => null)) as {
    calendarId?: unknown;
    password?: unknown;
  } | null;
  const calendarId = typeof body?.calendarId === "string" ? normalizeCalendarId(body.calendarId) : null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!calendarId) {
    return jsonPrivate({ error: "아이디는 영문, 숫자, 밑줄로 3자 이상 입력해 주세요." }, 400);
  }

  const result = await registerCalendarId(calendarId, password);

  switch (result) {
    case "ok":
      return jsonPrivate({ ok: true });
    case "locked":
      return jsonPrivate({ error: "잠시 후 다시 시도해 주세요." }, 429);
    case "bad-id":
      return jsonPrivate({ error: "아이디를 입력해 주세요." }, 400);
    case "bad-password":
      return jsonPrivate({ error: "비밀번호는 4자 이상 입력해 주세요." }, 400);
    case "duplicate":
      return jsonPrivate({ error: "이미 있는 아이디입니다. 다른 아이디를 입력해 주세요." }, 409);
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
}
