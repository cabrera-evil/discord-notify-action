import { TEmbed, TField } from '@/types/discord';
import * as core from '@actions/core';
import { getGitHubPullRequestImageUrl } from './pull-request';

// https://discord.com/developers/docs/resources/message#embed-object-embed-limits
const LIMITS = { title: 256, description: 4096, value: 1024, total: 6000 };

// `getInput` returns '' for a missing input, so fall back with `||`, never `??`

function truncate(text: string, max: number): string {
	return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function getColor(): number | undefined {
	const color = core.getInput('color');
	if (!color) return undefined;
	if (!/^#?[0-9a-f]{6}$/i.test(color)) {
		core.warning(
			`Ignoring color "${color}": expected a hex value like #24292e`
		);
		return undefined;
	}
	return parseInt(color.replace('#', ''), 16);
}

function getImageUrl(): string | undefined {
	// `getBooleanInput` throws on '', which is what an unset input looks like
	if (!core.getInput('include_image') || !core.getBooleanInput('include_image'))
		return undefined;
	return core.getInput('custom_image_url') || getGitHubPullRequestImageUrl();
}

function getAuthorUrl(author: string): string {
	return author.endsWith('[bot]')
		? `https://github.com/apps/${author.slice(0, -'[bot]'.length)}`
		: `https://github.com/${author}`;
}

function getFields(): TField[] {
	const repoName = core.getInput('repo_name');
	const repoUrl = core.getInput('repo_url');
	const environment = core.getInput('environment');
	const url = core.getInput('url');
	const status = core.getInput('status');
	const author = core.getInput('author');
	const commitSha = core.getInput('commit_sha');
	const commitMessage = core.getInput('commit_message');

	const fields = [
		repoName && repoUrl
			? { name: '📂 Project', value: `[${repoName}](${repoUrl})` }
			: undefined,
		environment
			? {
					name: '🌍 Environment',
					value: url ? `[${environment}](${url})` : environment,
				}
			: undefined,
		status ? { name: '✅ Status', value: status } : undefined,
		author
			? { name: '👤 Author', value: `[${author}](${getAuthorUrl(author)})` }
			: undefined,
		commitSha && repoUrl && commitMessage
			? {
					name: '🔗 Commit',
					value: `[${commitSha}](${repoUrl}/commit/${commitSha}): ${commitMessage}`,
					inline: false,
				}
			: undefined,
	];

	return fields
		.filter((field) => field !== undefined)
		.map(({ name, value, inline = true }) => ({
			id: Math.floor(Math.random() * 1000000000),
			name,
			value: truncate(value, LIMITS.value),
			inline,
		}));
}

export function createEmbed(): TEmbed {
	const title = truncate(
		core.getInput('title') || '🚀 Deployment Notification',
		LIMITS.title
	);
	const footer = 'Deployment Service | Powered by Github';
	const fields = getFields();
	const used = fields.reduce(
		(sum, { name, value }) => sum + name.length + value.length,
		title.length + footer.length
	);
	const imageUrl = getImageUrl();

	return {
		title,
		description: truncate(
			core.getInput('description') ||
				'A new deployment has been successfully completed! All systems are operational.',
			Math.min(LIMITS.description, LIMITS.total - used)
		),
		timestamp: new Date().toISOString(),
		color: getColor(),
		footer: {
			text: footer,
			icon_url: core.getInput('avatar_url') || undefined,
		},
		image: imageUrl ? { url: imageUrl } : undefined,
		thumbnail: {
			url: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
		},
		fields,
	};
}
