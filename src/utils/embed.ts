import { Inputs } from '@/inputs';
import { TEmbed } from '@/types/discord';
import { buildFields } from './fields';
import { LIMITS, truncate } from './limits';

const FOOTER = 'Deployment Service | Powered by Github';

export function createEmbed(inputs: Inputs, previewUrl?: string): TEmbed {
	const title = truncate(
		inputs.title || '🚀 Deployment Notification',
		LIMITS.title
	);
	const fields = buildFields(inputs).map((field) => ({
		...field,
		value: truncate(field.value, LIMITS.value),
	}));
	const used = fields.reduce(
		(sum, { name, value }) => sum + name.length + value.length,
		title.length + FOOTER.length
	);
	const imageUrl = inputs.includeImage
		? inputs.customImageUrl || previewUrl
		: undefined;

	return {
		title,
		description: truncate(
			inputs.description ||
				'A new deployment has been successfully completed! All systems are operational.',
			Math.min(LIMITS.description, LIMITS.total - used)
		),
		timestamp: new Date().toISOString(),
		color: inputs.color,
		footer: { text: FOOTER, icon_url: inputs.avatarUrl },
		image: imageUrl ? { url: imageUrl } : undefined,
		thumbnail: {
			url: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
		},
		fields,
	};
}
