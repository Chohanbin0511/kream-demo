import { jsonPrivate, requirePerson } from "@/lib/auth";
import { deleteEvent, updateEvent } from "@/lib/records";
import { isRecordId, parseEventInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "잘못된 기념일입니다." }, 400);

  const parsed = parseEventInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const event = await updateEvent(identity.sub, identity.stage, id, parsed.value);
  if (!event) return jsonPrivate({ error: "기념일을 찾을 수 없습니다." }, 404);
  return jsonPrivate({ event });
}

export async function DELETE(request: Request, context: RouteContext) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "잘못된 기념일입니다." }, 400);

  const deleted = await deleteEvent(identity.sub, identity.stage, id);
  if (!deleted) return jsonPrivate({ error: "기념일을 찾을 수 없습니다." }, 404);
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}
