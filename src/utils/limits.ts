// https://discord.com/developers/docs/resources/message#embed-object-embed-limits
export const LIMITS = {
	title: 256,
	description: 4096,
	value: 1024,
	total: 6000,
};

export function truncate(text: string, max: number): string {
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
