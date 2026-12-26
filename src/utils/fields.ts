import { Inputs } from '@/inputs';
import { TField } from '@/types/discord';

type FieldBuilder = (
	inputs: Inputs
) => Pick<TField, 'name' | 'value'> | Omit<TField, 'id'> | undefined;

function getAuthorUrl(author: string): string {
	return author.endsWith('[bot]')
		? `https://github.com/apps/${author.slice(0, -'[bot]'.length)}`
		: `https://github.com/${author}`;
}

/** To add a field, add a builder. Their order is the order in the message. */
const BUILDERS: FieldBuilder[] = [
	({ repoName, repoUrl }) =>
		repoName && repoUrl
			? { name: '📂 Project', value: `[${repoName}](${repoUrl})` }
			: undefined,
	({ environment, url }) =>
		environment
			? {
					name: '🌍 Environment',
					value: url ? `[${environment}](${url})` : environment,
				}
			: undefined,
	({ status }) => (status ? { name: '✅ Status', value: status } : undefined),
	({ author }) =>
		author
			? { name: '👤 Author', value: `[${author}](${getAuthorUrl(author)})` }
			: undefined,
	({ commitSha, repoUrl, commitMessage }) =>
		commitSha && repoUrl && commitMessage
			? {
					name: '🔗 Commit',
					value: `[${commitSha}](${repoUrl}/commit/${commitSha}): ${commitMessage}`,
					inline: false,
				}
			: undefined,
];

export function buildFields(inputs: Inputs): TField[] {
	return BUILDERS.map((build) => build(inputs))
		.filter((field) => field !== undefined)
		.map((field) => ({
			id: Math.floor(Math.random() * 1000000000),
			inline: true,
			...field,
		}));
}
