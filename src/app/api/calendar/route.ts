import { jsonPrivate, requirePerson } from "@/lib/auth";
import { listEvents, listMembers } from "@/lib/records";

export async function GET(request: Request) {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;
  const [members, events] = await Promise.all([
    listMembers(identity.sub, identity.stage),
    listEvents(identity.sub, identity.stage),
  ]);
  return jsonPrivate({
    members,
    events,
    viewerName: identity.name,
    simulated: identity.simulated,
  });
}
