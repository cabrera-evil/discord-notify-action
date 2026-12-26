import { readInputs } from '@/inputs';
import { createEmbed } from '@/utils/embed';
import * as core from '@actions/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// ESM namespaces cannot be spied on, so automock the module
vi.mock('@actions/core');
const build = () =>
	createEmbed(readInputs(), {
		previewUrl: 'https://test.com/pr.png',
		runUrl: 'https://test.com/run',
	});

function setInputs(inputs: Record<string, string>) {
	vi.mocked(core.getInput).mockImplementation((name) => inputs[name] ?? '');
	vi.mocked(core.getBooleanInput).mockImplementation(
		(name) => inputs[name] === 'true'
	);
}

describe('createEmbed', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('should create embed with all fields populated when inputs are provided', () => {
		setInputs({
			title: 'Test Deploy',
			description: 'Test description',
			color: '#FF0000',
			avatar_url: 'https://test.com/avatar.png',
			repo_name: 'test-repo',
			repo_url: 'https://github.com/org/test-repo',
			environment: 'production',
			status: 'success',
			author: 'testuser',
			commit_sha: 'abc123',
			commit_message: 'chore(deps): bump dependencies',
		});
		const result = build();
		expect(result.title).toBe('Test Deploy');
		expect(result.description).toBe('Test description');
		expect(result.color).toBe(0xff0000);
		expect(result.footer?.icon_url).toBe('https://test.com/avatar.png');
		expect(result.url).toBe('https://test.com/run');
		expect(result.author).toEqual({
			name: 'testuser',
			url: 'https://github.com/testuser',
			icon_url: 'https://github.com/testuser.png',
		});
		expect(result.fields?.map((f) => [f.name, f.value])).toEqual([
			['Repository', '[test-repo](https://github.com/org/test-repo)'],
			['Environment', 'production'],
			[
				'Commit',
				'[`abc123`](https://github.com/org/test-repo/commit/abc123) chore(deps): bump dependencies',
			],
			['Status', 'success'],
			['Links', '[View run](https://test.com/run)'],
		]);
	});

	it('should use default values when inputs are missing', () => {
		setInputs({});
		const result = build();
		expect(result.title).toBe('Deployment Notification');
		expect(result.description).toContain('successfully completed');
		expect(result.color).toBe(0x24292e);
		expect(result.author).toBeUndefined();
		expect(result.image).toBeUndefined();
		expect(result.footer?.icon_url).toBeUndefined();
		expect(result.fields?.map((f) => f.name)).toEqual(['Links']);
		expect(core.warning).not.toHaveBeenCalled();
	});

	it.each([
		['success', 'Deployment succeeded · production', 0x17c964],
		['failure', 'Deployment failed · production', 0xf31260],
		['cancelled', 'Deployment cancelled · production', 0x808080],
	])('should title and color a %s run', (status, title, color) => {
		setInputs({ status, environment: 'production' });
		const result = build();
		expect(result.title).toBe(title);
		expect(result.description).toBe('');
		expect(result.color).toBe(color);
		expect(result.fields?.map((f) => f.name)).not.toContain('Status');
	});

	it('should keep an explicit color and only the commit subject', () => {
		setInputs({
			color: '#000001',
			status: 'failure',
			url: 'https://test.com/app',
			repo_url: 'https://github.com/o/r',
			commit_sha: '0123456789abcdef',
			commit_message: 'fix: subject\n\nbody',
		});
		const result = build();
		expect(result.color).toBe(1);
		expect(result.fields?.map((f) => f.value)).toEqual([
			'[`0123456`](https://github.com/o/r/commit/0123456789abcdef) fix: subject',
			'[View run](https://test.com/run) · [View deployment](https://test.com/app)',
		]);
	});

	it("should keep the embed within Discord's limits", () => {
		const long = 'x'.repeat(7000);
		setInputs({
			title: long,
			description: long,
			status: long,
			environment: long,
			repo_name: 'r',
			repo_url: 'https://github.com/o/r',
			commit_sha: 'abc123',
			commit_message: long,
		});
		const { title, description, footer, fields = [] } = build();
		expect(title).toHaveLength(256);
		fields.forEach((f) => expect(f.value.length).toBeLessThanOrEqual(1024));
		const total = [
			title,
			description,
			footer?.text ?? '',
			...fields.flatMap((f) => [f.name, f.value]),
		].reduce((sum, text) => sum + text.length, 0);
		expect(total).toBeLessThanOrEqual(6000);
	});

	it.each([
		['true', '', 'https://test.com/pr.png'],
		['true', 'https://test.com/custom.png', 'https://test.com/custom.png'],
		['false', 'https://test.com/custom.png', undefined],
		['', '', undefined],
	])(
		'should pick the image for include_image=%j custom=%j',
		(include_image, custom_image_url, expected) => {
			setInputs({ include_image, custom_image_url });
			expect(build().image?.url).toBe(expected);
		}
	);

	it.each(['red', '#fff', '#12345g'])(
		'should warn about and omit the invalid color %s',
		(color) => {
			setInputs({ color });
			expect(build().color).toBe(0x24292e);
			expect(core.warning).toHaveBeenCalled();
		}
	);

	it('should link bot authors to their app page', () => {
		setInputs({ author: 'dependabot[bot]' });
		expect(build().author).toEqual({
			name: 'dependabot[bot]',
			url: 'https://github.com/apps/dependabot',
			icon_url: 'https://github.com/dependabot.png',
		});
	});
});
