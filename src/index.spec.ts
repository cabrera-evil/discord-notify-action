import { main } from '@/index';
import * as core from '@actions/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@actions/core');
// Importing the entry point runs it once, so keep it off the network
vi.mock('@/services/discord');

const notify = vi.fn();
const run = () => main(() => ({ notify }));

function setInputs(inputs: Record<string, string>) {
	vi.mocked(core.getInput).mockImplementation((name) => inputs[name] ?? '');
}

describe('main', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('should send a notification with the correct payload', async () => {
		setInputs({
			title: 'Test',
			username: 'test-username',
			avatar_url: 'test-avatar-url',
		});
		await run();
		expect(notify).toHaveBeenCalledWith({
			embeds: [expect.objectContaining({ title: 'Test' })],
			username: 'test-username',
			avatar_url: 'test-avatar-url',
		});
	});

	it('should leave an empty username and avatar unset', async () => {
		setInputs({});
		await run();
		const payload = JSON.parse(JSON.stringify(notify.mock.calls[0][0]));
		expect(Object.keys(payload)).toEqual(['embeds']);
	});

	it('should call core.setFailed when an error is thrown', async () => {
		setInputs({});
		notify.mockRejectedValueOnce(new Error('Test Error'));
		await run();
		expect(core.setFailed).toHaveBeenCalledWith(
			'Failed to send Discord notification: Test Error'
		);
	});

	it("should report Discord's reason when the request is rejected", async () => {
		setInputs({});
		notify.mockRejectedValueOnce(
			Object.assign(new Error('Request failed with status code 400'), {
				isAxiosError: true,
				response: { data: { message: 'Invalid Form Body' } },
			})
		);
		await run();
		expect(core.setFailed).toHaveBeenCalledWith(
			'Failed to send Discord notification: Request failed with status code 400 {"message":"Invalid Form Body"}'
		);
	});
});
