import { jsonPrivate, requireSession } from "@/lib/auth";
import { addReaction } from "@/lib/messages";

export async function POST(request: Request) {
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonPrivate({ error: "요청을 읽지 못했어요." }, 400);
  }
  const emoji = typeof body === "object" && body !== null && "emoji" in body ? body.emoji : undefined;
  try {
    const reactions = await addReaction(ownerId, emoji);
    return jsonPrivate({ reactions });
  } catch (error) {
    const message = error instanceof Error ? error.message : "반응을 남기지 못했어요.";
    return jsonPrivate({ error: message }, 400);
  }
}
