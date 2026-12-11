/** UI choices mirror the API graph; the server remains authoritative. */
export function allowedCaseTransitions(status: string, kind: string): string[] {
  const graph: Record<string, string[]> = {
    REQUESTED: [kind === 'PHYSICAL' ? 'AWAITING_COLLECTION' : 'RECEIVED', 'REJECTED', 'CANCELED'],
    AWAITING_COLLECTION: ['RECEIVED'], RECEIVED: ['IN_PRODUCTION'], IN_PRODUCTION: ['QUALITY_CONTROL'],
    QUALITY_CONTROL: ['READY_FOR_DELIVERY', 'IN_PRODUCTION'], READY_FOR_DELIVERY: ['OUT_FOR_DELIVERY'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
  };
  return graph[status] ?? [];
}
