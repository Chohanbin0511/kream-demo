import { jsonPrivate, requireSession } from "@/lib/auth";
import { normalizeCalendarId } from "@/lib/family";
import { createMessage, listMessages, listReactions, type NewMessageInput } from "@/lib/messages";

export async function GET() {
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;
  const [messages, reactions] = await Promise.all([listMessages(ownerId), listReactions(ownerId)]);
  return jsonPrivate({ messages, reactions });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청을 읽지 못했어요." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "요청을 읽지 못했어요." }, { status: 400 });
  }
  const ownerId =
    "ownerId" in body && typeof body.ownerId === "string" ? normalizeCalendarId(body.ownerId) : null;
  if (!ownerId) {
    return Response.json({ error: "이 롤링페이퍼를 찾을 수 없어요." }, { status: 404 });
  }
  try {
    const message = await createMessage(ownerId, body as NewMessageInput);
    return Response.json({ message }, { status: 201, headers: { "cache-control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "메시지를 남기지 못했어요.";
    const status = message === "이 롤링페이퍼를 찾을 수 없어요." ? 404 : 400;
    return Response.json(
      { error: message === "invalid" ? "메시지를 남기지 못했어요." : message },
      { status },
    );
  }
}
