import * as core from '@actions/core';
import { describe, it, vi } from 'vitest';

// ESM namespaces cannot be spied on, so automock the module
vi.mock('@actions/core');

describe('getGitHubPullRequestImageUrl', () => {
	it('should return the correct URL when the event is a pull request', () => {
		vi.mocked(core.getInput).mockReturnValue('pull_request');
		vi.mocked(core.getBooleanInput).mockReturnValue(false);
	});

	it('should return undefined when the event is not a pull request', () => {
		vi.mocked(core.getInput).mockReturnValue('push');
		vi.mocked(core.getBooleanInput).mockReturnValue(false);
	});
});
