import { isSameOriginRequest, jsonPrivate, requireSession } from "@/lib/auth";
import { deleteMessage, isMessageId } from "@/lib/messages";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return jsonPrivate({ error: "요청을 확인할 수 없습니다." }, 403);
  }
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  const { id } = await context.params;
  if (!isMessageId(id)) return jsonPrivate({ error: "잘못된 메시지입니다." }, 400);

  const deleted = await deleteMessage(ownerId, id);
  if (!deleted) return jsonPrivate({ error: "메시지를 찾을 수 없습니다." }, 404);
  return new Response(null, { status: 204, headers: { "cache-control": "private, no-store" } });
}
