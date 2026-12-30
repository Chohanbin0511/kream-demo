import { isSameOriginRequest, jsonPrivate, requireSession } from "@/lib/auth";
import { deleteMessage, isMessageId } from "@/lib/messages";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인하지 못했어요." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const { id } = await context.params;
  if (!isMessageId(id)) return jsonPrivate({ error: "그 말을 다시 확인해 주세요." }, 400);

  const deleted = await deleteMessage(ownerId, id);
  if (!deleted) return jsonPrivate({ error: "그 말을 찾지 못했어요." }, 404);
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}
