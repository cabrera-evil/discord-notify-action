import {
	getGitHubPullRequestImageUrl,
	getWorkflowRunUrl,
} from '@/utils/github';
import * as github from '@actions/github';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@actions/github', () => ({ context: {} }));

describe('getGitHubPullRequestImageUrl', () => {
	it('should return the correct URL when the event is a pull request', () => {
		Object.assign(github.context, {
			eventName: 'pull_request',
			sha: 'abc',
			repo: { owner: 'o', repo: 'r' },
			payload: { pull_request: { number: 7 } },
		});
		expect(getGitHubPullRequestImageUrl()).toBe(
			'https://opengraph.githubassets.com/abc/o/r/pull/7'
		);
	});

	it('should return undefined when the event is not a pull request', () => {
		Object.assign(github.context, { eventName: 'push' });
		expect(getGitHubPullRequestImageUrl()).toBeUndefined();
	});
});

describe('getWorkflowRunUrl', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('should link to the current run', () => {
		vi.stubEnv('GITHUB_REPOSITORY', 'o/r');
		Object.assign(github.context, {
			serverUrl: 'https://github.com',
			runId: 42,
		});
		expect(getWorkflowRunUrl()).toBe('https://github.com/o/r/actions/runs/42');
	});

	it('should return undefined outside of GitHub', () => {
		vi.stubEnv('GITHUB_REPOSITORY', '');
		expect(getWorkflowRunUrl()).toBeUndefined();
	});
});
