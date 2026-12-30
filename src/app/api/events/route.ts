import { isSameOriginRequest, jsonPrivate, requireSession } from "@/lib/auth";
import { FAMILY_STAGE } from "@/lib/family";
import { countEvents, insertEvent } from "@/lib/records";
import { parseEventInput } from "@/lib/validation";

const EVENT_LIMIT = 60;

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const parsed = parseEventInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const count = await countEvents(ownerId, FAMILY_STAGE);
  if (count >= EVENT_LIMIT) {
    return jsonPrivate({ error: `기념일은 ${EVENT_LIMIT}개까지 적을 수 있어요.` }, 400);
  }

  const event = await insertEvent(ownerId, FAMILY_STAGE, parsed.value);
  return jsonPrivate({ event }, 201);
}
