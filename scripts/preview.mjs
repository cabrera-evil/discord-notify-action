// Draws docs/preview.svg from the embeds the action really builds: `pnpm docs:generate`
import { writeFileSync } from 'node:fs';
import { createEmbed } from '../dist/utils/embed.js';

const WIDTH = 640;
const COLUMNS = [90, 250, 390];

const sample = {
	author: 'octocat',
	repoName: 'octo-org/api',
	repoUrl: 'https://github.com/octo-org/api',
	commitSha: '9f8c2b1a7d3e',
	url: 'https://example.com',
};

const runs = [
	{
		status: 'success',
		environment: 'production',
		description: 'Version 2.4.0 is live.',
		commitMessage: 'fix: retry uploads',
	},
	{
		status: 'failure',
		environment: 'staging',
		description: 'The rollout did not finish.',
		commitMessage: 'feat: new search',
	},
];

const escape = (text) =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The only markdown the embed uses: [links] and `code`
const markdown = (value) =>
	escape(value)
		.replace(/\[`([^`]+)`\]\([^)]*\)/g, '<tspan class="link mono">$1</tspan>')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '<tspan class="link">$1</tspan>');

const text = (x, y, className, content) =>
	`<text x="${x}" y="${y}" class="${className}">${content}</text>`;

function card(embed, top) {
	const out = [];
	let y = 24;
	if (embed.author) {
		out.push('<circle cx="100" cy="52" r="11" fill="#6e7681"/>');
		out.push(text(118, 57, 'name', escape(embed.author.name)));
		y = 58;
	}
	y += 28;
	out.push(text(90, y, 'title', escape(embed.title)));
	if (embed.description) {
		y += 24;
		out.push(text(90, y, 'body', escape(embed.description)));
	}

	let column = 0;
	for (const field of embed.fields) {
		// Inline fields share a row of up to three; the others get their own
		if (column === 0 || !field.inline || column === COLUMNS.length) {
			y += column === 0 ? 30 : 48;
			column = 0;
		}
		out.push(text(COLUMNS[column], y, 'name', escape(field.name)));
		out.push(text(COLUMNS[column], y + 20, 'value', markdown(field.value)));
		column = field.inline ? column + 1 : COLUMNS.length;
	}

	y += 38;
	out.push(
		text(90, y, 'footer', `${escape(embed.footer.text)} · Today at 14:32`)
	);

	const height = y - 16;
	const color = `#${embed.color.toString(16).padStart(6, '0')}`;
	return {
		bottom: top + height + 46,
		svg: `<g transform="translate(0 ${top})">
<rect x="72" y="28" width="536" height="${height}" rx="6" fill="#2b2d31"/>
<rect x="72" y="28" width="4" height="${height}" rx="2" fill="${color}"/>
<circle cx="34" cy="24" r="20" fill="#5865f2"/>
<text x="34" y="29" class="name" text-anchor="middle">GH</text>
<text x="72" y="17" class="name">GitHub</text>
<rect x="128" y="5" width="34" height="15" rx="3" fill="#5865f2"/>
<text x="145" y="16" class="badge" text-anchor="middle">APP</text>
${out.join('\n')}
</g>`,
	};
}

let bottom = 8;
const cards = runs.map((run) => {
	const embed = createEmbed(
		{ ...sample, ...run },
		{ runUrl: 'https://example.com/run' }
	);
	const drawn = card(embed, bottom);
	bottom = drawn.bottom;
	return drawn.svg;
});

writeFileSync(
	new URL('../docs/preview.svg', import.meta.url),
	`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${bottom}" viewBox="0 0 ${WIDTH} ${bottom}" role="img" aria-label="Illustration of a successful and a failed deployment notification in Discord">
<style>
text { font-family: 'gg sans', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 13px; fill: #dbdee1 }
.name, .title, .badge { font-weight: 600; fill: #f2f3f5 }
.title { font-size: 16px; fill: #00a8fc }
.body { font-size: 14px }
.badge { font-size: 10px }
.footer { font-size: 11px; fill: #949ba4 }
.link { fill: #00a8fc }
.mono { font-family: Consolas, Menlo, monospace; font-size: 12px }
</style>
<rect width="${WIDTH}" height="${bottom}" rx="8" fill="#313338"/>
${cards.join('\n')}
</svg>
`
);
