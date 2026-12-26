import { TAuthor } from '@/types/discord';

export function buildAuthor(login?: string): TAuthor | undefined {
	if (!login) return undefined;
	const name = login.replace(/\[bot\]$/, '');
	return {
		name: login,
		url:
			name === login
				? `https://github.com/${name}`
				: `https://github.com/apps/${name}`,
		icon_url: `https://github.com/${name}.png`,
	};
}
