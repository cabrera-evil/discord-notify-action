import { DiscordService } from '@/services/discord';
import { createEmbed } from '@/utils/embed';
import * as core from '@actions/core';
import axios from 'axios';
import lodash from 'lodash';

export async function main() {
	try {
		const discordService = DiscordService.getInstance();
		await discordService.notify(
			lodash.omitBy(
				{
					embeds: [createEmbed()],
					username: core.getInput('username') || undefined,
					avatar_url: core.getInput('avatar_url') || undefined,
				},
				lodash.isNil
			)
		);
		core.info('Discord notification sent successfully');
	} catch (error) {
		let reason = error instanceof Error ? error.message : String(error);
		// Discord explains a rejected payload in the response body
		if (axios.isAxiosError(error) && error.response?.data) {
			reason += ` ${JSON.stringify(error.response.data)}`;
		}
		core.setFailed(`Failed to send Discord notification: ${reason}`);
	}
}

main();
