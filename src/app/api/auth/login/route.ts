import { isSameOriginRequest, jsonPrivate, loginWithPassword } from "@/lib/auth";
import { normalizeCalendarId } from "@/lib/family";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }

  const body = (await request.json().catch(() => null)) as {
    calendarId?: unknown;
    password?: unknown;
  } | null;
  const calendarId = typeof body?.calendarId === "string" ? normalizeCalendarId(body.calendarId) : null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!calendarId) {
    return jsonPrivate({ error: "아이디는 영문, 숫자, 밑줄로 3자 이상 적어 주세요." }, 400);
  }

  const result = await loginWithPassword(calendarId, password);

  switch (result) {
    case "ok":
      return jsonPrivate({ ok: true });
    case "locked":
      return jsonPrivate({ error: "잠시 후 다시 시도해 주세요." }, 429);
    case "invalid":
      return jsonPrivate({ error: "비밀번호가 맞지 않아요." }, 401);
    case "bad-id":
      return jsonPrivate({ error: "아이디를 적어 주세요." }, 400);
    case "missing":
      return jsonPrivate({ error: "없는 아이디예요. 처음이면 새로 만들어 주세요." }, 404);
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
}
