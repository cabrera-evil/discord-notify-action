import { TDiscordMessage } from '@/types/discord';
import axios, { AxiosInstance } from 'axios';

export interface Notifier {
	notify(message: TDiscordMessage): Promise<void>;
}

export class DiscordService implements Notifier {
	private readonly http: AxiosInstance;

	constructor(webhookUrl: string, eventName = 'default_event') {
		this.http = axios.create({
			baseURL: webhookUrl,
			timeout: 10_000,
			headers: { 'X-GitHub-Event': eventName },
		});
	}

	async notify(message: TDiscordMessage) {
		await this.http.post('', message, { params: { wait: true } });
	}
}
