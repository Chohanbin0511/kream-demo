import { jsonPrivate } from "@/lib/auth";
import { FAMILY_OWNER, FAMILY_STAGE } from "@/lib/family";
import { countMembers, insertMember, listMembers } from "@/lib/records";
import { parseMemberInput } from "@/lib/validation";

const MEMBER_LIMIT = 40;

export async function GET() {
  const members = await listMembers(FAMILY_OWNER, FAMILY_STAGE);
  return jsonPrivate({ members });
}

export async function POST(request: Request) {
  const parsed = parseMemberInput(await request.json().catch(() => null));
  if (!parsed.ok) return jsonPrivate({ error: parsed.error }, 400);

  const count = await countMembers(FAMILY_OWNER, FAMILY_STAGE);
  if (count >= MEMBER_LIMIT) {
    return jsonPrivate({ error: `가족은 ${MEMBER_LIMIT}명까지 등록할 수 있습니다.` }, 400);
  }

  const member = await insertMember(FAMILY_OWNER, FAMILY_STAGE, parsed.value);
  return jsonPrivate({ member }, 201);
}
