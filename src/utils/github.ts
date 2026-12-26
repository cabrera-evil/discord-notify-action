import * as github from '@actions/github';

export function getGitHubPullRequestImageUrl(): string | undefined {
	if (github.context.eventName === 'pull_request') {
		const { owner, repo } = github.context.repo;
		const prNumber = github.context.payload.pull_request?.number;
		return `https://opengraph.githubassets.com/${github.context.sha}/${owner}/${repo}/pull/${prNumber}`;
	}
	return undefined;
}

export function getWorkflowRunUrl(): string | undefined {
	// Read the variable: `context.repo` throws outside of GitHub
	const repository = process.env.GITHUB_REPOSITORY;
	const { serverUrl, runId } = github.context;
	return repository && runId
		? `${serverUrl}/${repository}/actions/runs/${runId}`
		: undefined;
}
