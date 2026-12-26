import { getGitHubPullRequestImageUrl } from '@/utils/pull-request';
import * as github from '@actions/github';
import { describe, expect, it, vi } from 'vitest';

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
