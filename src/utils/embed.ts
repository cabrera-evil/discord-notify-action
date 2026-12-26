import { Inputs } from '@/inputs';
import { TEmbed } from '@/types/discord';
import { buildAuthor } from './author';
import { buildFields } from './fields';
import { LIMITS, truncate } from './limits';
import { getStatusColor, getStatusTitle } from './status';

const FOOTER = 'GitHub Actions';

export type EmbedLinks = { previewUrl?: string; runUrl?: string };

export function createEmbed(
	inputs: Inputs,
	{ previewUrl, runUrl }: EmbedLinks = {}
): TEmbed {
	const statusTitle = getStatusTitle(inputs.status);
	const title = truncate(
		inputs.title ||
			[statusTitle ?? 'Deployment Notification', inputs.environment]
				.filter(Boolean)
				.join(' · '),
		LIMITS.title
	);
	const author = buildAuthor(inputs.author);
	const fields = buildFields({
		inputs,
		runUrl,
		titleHasStatus: !inputs.title && !!statusTitle,
	}).map((field) => ({
		...field,
		value: truncate(field.value, LIMITS.value),
	}));
	const used = fields.reduce(
		(sum, { name, value }) => sum + name.length + value.length,
		title.length + FOOTER.length + (author?.name.length ?? 0)
	);
	const imageUrl = inputs.includeImage
		? inputs.customImageUrl || previewUrl
		: undefined;

	return {
		author,
		title,
		url: runUrl,
		description: truncate(
			// The default claims success, so it only fits a run of unknown status
			inputs.description ||
				(statusTitle
					? ''
					: 'A new deployment has been successfully completed! All systems are operational.'),
			Math.min(LIMITS.description, LIMITS.total - used)
		),
		timestamp: new Date().toISOString(),
		color: inputs.color ?? getStatusColor(inputs.status),
		footer: { text: FOOTER, icon_url: inputs.avatarUrl },
		image: imageUrl ? { url: imageUrl } : undefined,
		fields,
	};
}
