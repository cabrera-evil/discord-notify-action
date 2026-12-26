import { Inputs } from '@/inputs';
import { TField } from '@/types/discord';

export type FieldContext = {
	inputs: Inputs;
	runUrl?: string;
	/** Whether the title already says how the run went */
	titleHasStatus: boolean;
};

type FieldBuilder = (
	context: FieldContext
) => Omit<TField, 'id' | 'inline'> | Omit<TField, 'id'> | undefined;

function getRepositoryField({ inputs: { repoName, repoUrl } }: FieldContext) {
	return repoName && repoUrl
		? { name: 'Repository', value: `[${repoName}](${repoUrl})` }
		: undefined;
}

function getCommitField({ inputs }: FieldContext) {
	const { commitSha, repoUrl, commitMessage = '' } = inputs;
	if (!commitSha || !repoUrl) return undefined;
	const link = `[\`${commitSha.slice(0, 7)}\`](${repoUrl}/commit/${commitSha})`;
	// Only the subject line, to keep the card short
	const subject = commitMessage.split('\n')[0].trim();
	return { name: 'Commit', value: `${link} ${subject}`.trim() };
}

function getLinksField({ inputs: { url }, runUrl }: FieldContext) {
	const links = [
		runUrl && `[View run](${runUrl})`,
		url && `[View deployment](${url})`,
	].filter(Boolean);
	return links.length
		? { name: 'Links', value: links.join(' · '), inline: false }
		: undefined;
}

/** To add a field, add a builder. Their order is the order in the message. */
const BUILDERS: FieldBuilder[] = [
	getRepositoryField,
	({ inputs: { environment } }) =>
		environment ? { name: 'Environment', value: environment } : undefined,
	getCommitField,
	({ inputs: { status }, titleHasStatus }) =>
		status && !titleHasStatus ? { name: 'Status', value: status } : undefined,
	getLinksField,
];

export function buildFields(context: FieldContext): TField[] {
	return BUILDERS.map((build) => build(context))
		.filter((field) => field !== undefined)
		.map((field) => ({
			id: Math.floor(Math.random() * 1000000000),
			inline: true,
			...field,
		}));
}
