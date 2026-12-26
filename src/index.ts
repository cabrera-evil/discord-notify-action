import { Inputs, readInputs } from '@/inputs';
import { DiscordService, Notifier } from '@/services/discord';
import { createEmbed } from '@/utils/embed';
import {
	getGitHubPullRequestImageUrl,
	getWorkflowRunUrl,
} from '@/utils/github';
import * as core from '@actions/core';
import axios from 'axios';

type NotifierFactory = (inputs: Inputs) => Notifier;

const discord: NotifierFactory = ({ webhookUrl, eventName }) =>
	new DiscordService(webhookUrl, eventName);

function describeError(error: unknown): string {
	const reason = error instanceof Error ? error.message : String(error);
	// Discord explains a rejected payload in the response body
	return axios.isAxiosError(error) && error.response?.data
		? `${reason} ${JSON.stringify(error.response.data)}`
		: reason;
}

export async function main(createNotifier: NotifierFactory = discord) {
	try {
		const inputs = readInputs();
		await createNotifier(inputs).notify({
			embeds: [
				createEmbed(inputs, {
					previewUrl: getGitHubPullRequestImageUrl(),
					runUrl: getWorkflowRunUrl(),
				}),
			],
			username: inputs.username,
			avatar_url: inputs.avatarUrl,
		});
		core.info('Discord notification sent successfully');
	} catch (error) {
		core.setFailed(
			`Failed to send Discord notification: ${describeError(error)}`
		);
	}
}

main();
