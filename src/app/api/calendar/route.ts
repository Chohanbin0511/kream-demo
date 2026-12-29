import { jsonPrivate } from "@/lib/auth";
import { FAMILY_OWNER, FAMILY_STAGE } from "@/lib/family";
import { listEvents, listMembers } from "@/lib/records";

export async function GET() {
  const [members, events] = await Promise.all([
    listMembers(FAMILY_OWNER, FAMILY_STAGE),
    listEvents(FAMILY_OWNER, FAMILY_STAGE),
  ]);
  return jsonPrivate({ members, events });
}
