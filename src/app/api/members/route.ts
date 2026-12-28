import { jsonPrivate, requirePerson } from "@/lib/auth";
import { countMembers, insertMember, listMembers } from "@/lib/records";
import { parseMemberInput } from "@/lib/validation";

const MEMBER_LIMIT = 40;

export async function GET(request: Request) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const members = await listMembers(identity.sub, identity.stage);
  return jsonPrivate({ members });
}

export async function POST(request: Request) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const parsed = parseMemberInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const count = await countMembers(identity.sub, identity.stage);
  if (count >= MEMBER_LIMIT) {
    return jsonPrivate({ error: `가족은 ${MEMBER_LIMIT}명까지 등록할 수 있습니다.` }, 400);
  }

  const member = await insertMember(identity.sub, identity.stage, parsed.value);
  return jsonPrivate({ member }, 201);
}
