import { jsonPrivate, requireSession } from "@/lib/auth";
import { FAMILY_STAGE } from "@/lib/family";
import { listEvents, listMembers } from "@/lib/records";

export async function GET() {
  const ownerId = await requireSession();
  if (typeof ownerId !== "string") return ownerId;
  const [members, events] = await Promise.all([
    listMembers(ownerId, FAMILY_STAGE),
    listEvents(ownerId, FAMILY_STAGE),
  ]);
  return jsonPrivate({ members, events });
}
