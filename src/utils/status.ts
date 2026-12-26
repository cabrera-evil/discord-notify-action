/** GitHub's `job.status` values. Anything else gets the neutral color. */
export const STATUSES: Record<string, { verb: string; color: number }> = {
	success: { verb: 'succeeded', color: 0x17c964 },
	failure: { verb: 'failed', color: 0xf31260 },
	cancelled: { verb: 'cancelled', color: 0x808080 },
};

const NEUTRAL_COLOR = 0x24292e;

export function getStatusColor(status?: string): number {
	return STATUSES[status?.toLowerCase() ?? '']?.color ?? NEUTRAL_COLOR;
}

export function getStatusTitle(status?: string): string | undefined {
	const verb = STATUSES[status?.toLowerCase() ?? '']?.verb;
	return verb && `Deployment ${verb}`;
}
