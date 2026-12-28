import { requireIdentity, type PersonIdentity } from "../../cursor/identity";

export async function requirePerson(
  request: Request,
): Promise<PersonIdentity | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind !== "person") {
    return Response.json({ error: "로그인한 사용자만 사용할 수 있습니다." }, { status: 403 });
  }
  return identity;
}

export function jsonPrivate(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}
