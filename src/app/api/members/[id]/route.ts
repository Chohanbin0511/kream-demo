import { jsonPrivate, requirePerson } from "@/lib/auth";
import { deleteMember, updateMember } from "@/lib/records";
import { isRecordId, parseMemberInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "잘못된 가족 정보입니다." }, 400);

  const parsed = parseMemberInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const member = await updateMember(identity.sub, identity.stage, id, parsed.value);
  if (!member) return jsonPrivate({ error: "가족 정보를 찾을 수 없습니다." }, 404);
  return jsonPrivate({ member });
}

export async function DELETE(request: Request, context: RouteContext) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "잘못된 가족 정보입니다." }, 400);

  const deleted = await deleteMember(identity.sub, identity.stage, id);
  if (!deleted) return jsonPrivate({ error: "가족 정보를 찾을 수 없습니다." }, 404);
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}
