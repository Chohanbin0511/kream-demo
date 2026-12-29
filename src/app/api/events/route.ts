import { isSameOriginRequest, jsonPrivate, requireSession } from "@/lib/auth";
import { FAMILY_STAGE } from "@/lib/family";
import { countEvents, insertEvent, listEvents } from "@/lib/records";
import { parseEventInput } from "@/lib/validation";

const EVENT_LIMIT = 60;

export async function GET() {
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;
  const events = await listEvents(ownerId, FAMILY_STAGE);
  return jsonPrivate({ events });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인할 수 없습니다." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const parsed = parseEventInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const count = await countEvents(ownerId, FAMILY_STAGE);
  if (count >= EVENT_LIMIT) {
    return jsonPrivate({ error: `기념일은 ${EVENT_LIMIT}개까지 등록할 수 있습니다.` }, 400);
  }

  const event = await insertEvent(ownerId, FAMILY_STAGE, parsed.value);
  return jsonPrivate({ event }, 201);
}
