import { jsonPrivate, requirePerson } from "@/lib/auth";
import { countEvents, insertEvent, listEvents } from "@/lib/records";
import { parseEventInput } from "@/lib/validation";

const EVENT_LIMIT = 60;

export async function GET(request: Request) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const events = await listEvents(identity.sub, identity.stage);
  return jsonPrivate({ events });
}

export async function POST(request: Request) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const parsed = parseEventInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const count = await countEvents(identity.sub, identity.stage);
  if (count >= EVENT_LIMIT) {
    return jsonPrivate({ error: `기념일은 ${EVENT_LIMIT}개까지 등록할 수 있습니다.` }, 400);
  }

  const event = await insertEvent(identity.sub, identity.stage, parsed.value);
  return jsonPrivate({ event }, 201);
}
