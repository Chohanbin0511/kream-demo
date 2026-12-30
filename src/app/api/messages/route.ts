import { createMessage, listMessages, listReactions, type NewMessageInput } from "@/lib/messages";

export const dynamic = "force-dynamic";

export async function GET() {
  const [messages, reactions] = await Promise.all([listMessages(), listReactions()]);
  return Response.json(
    { messages, reactions },
    { headers: { "cache-control": "no-store" } },
  );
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
  try {
    const message = await createMessage(body as NewMessageInput);
    return Response.json({ message }, { status: 201, headers: { "cache-control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "메시지를 남기지 못했어요.";
    const status = message === "invalid" ? 400 : 400;
    return Response.json({ error: message === "invalid" ? "메시지를 남기지 못했어요." : message }, { status });
  }
}
