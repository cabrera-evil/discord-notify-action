import * as core from '@actions/core';

export type Inputs = ReturnType<typeof readInputs>;

// `getInput` returns '' for a missing input, so fall back with `||`, never `??`
function optional(name: string): string | undefined {
	return core.getInput(name) || undefined;
}

function readColor(): number | undefined {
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

/** The only place that reads and validates the action's inputs. */
export function readInputs() {
	return {
		webhookUrl: core.getInput('webhook_url', { required: true }),
		eventName: optional('event_name'),
		username: optional('username'),
		avatarUrl: optional('avatar_url'),
		title: optional('title'),
		description: optional('description'),
		color: readColor(),
		// `getBooleanInput` throws on '', which is what an unset input looks like
		includeImage:
			!!core.getInput('include_image') && core.getBooleanInput('include_image'),
		customImageUrl: optional('custom_image_url'),
		repoName: optional('repo_name'),
		repoUrl: optional('repo_url'),
		environment: optional('environment'),
		url: optional('url'),
		status: optional('status'),
		author: optional('author'),
		commitSha: optional('commit_sha'),
		commitMessage: optional('commit_message'),
	};
}
