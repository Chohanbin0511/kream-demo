import { addReaction } from "@/lib/messages";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청을 읽지 못했어요." }, { status: 400 });
  }
  const emoji = typeof body === "object" && body !== null && "emoji" in body ? body.emoji : undefined;
  try {
    const reactions = await addReaction(emoji);
    return Response.json({ reactions }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "반응을 남기지 못했어요.";
    return Response.json({ error: message }, { status: 400 });
  }
}
