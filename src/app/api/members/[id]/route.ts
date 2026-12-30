import { isSameOriginRequest, jsonPrivate, requireSession } from "@/lib/auth";
import { FAMILY_STAGE } from "@/lib/family";
import { deleteMember, updateMember } from "@/lib/records";
import { isRecordId, parseMemberInput } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "가족 정보를 다시 확인해 주세요." }, 400);

  const parsed = parseMemberInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const member = await updateMember(ownerId, FAMILY_STAGE, id, parsed.value);
  if (!member) return jsonPrivate({ error: "가족 정보를 찾지 못했어요." }, 404);
  return jsonPrivate({ member });
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const { id } = await context.params;
  if (!isRecordId(id)) return jsonPrivate({ error: "가족 정보를 다시 확인해 주세요." }, 400);

  const deleted = await deleteMember(ownerId, FAMILY_STAGE, id);
  if (!deleted) return jsonPrivate({ error: "가족 정보를 찾지 못했어요." }, 404);
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}
