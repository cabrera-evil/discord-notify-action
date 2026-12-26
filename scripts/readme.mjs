// Fills the generated README sections from action.yml and the code: `pnpm docs:generate`
import { readFileSync, writeFileSync } from 'node:fs';
import { STATUSES } from '../dist/utils/status.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const table = (header, rows) =>
	[header, header.map(() => '---'), ...rows]
		.map((row) => `| ${row.join(' | ')} |`)
		.join('\n');

// ponytail: reads only the flat `inputs` block of action.yml; use a YAML parser if it grows
function inputs() {
	const block = read('action.yml')
		.split(/^inputs:\n/m)[1]
		.split(/^runs:/m)[0];
	const rows = block
		.split(/^ {2}(?=\w+:$)/m)
		.filter(Boolean)
		.map((entry) => {
			const value = (key) =>
				entry.match(new RegExp(`^ {4}${key}: '?(.*?)'?$`, 'm'))?.[1] ?? '';
			const fallback = value('default');
			return [
				`\`${entry.split(':')[0]}\``,
				value('description'),
				value('required') === 'true' ? 'Yes' : 'No',
				fallback ? `\`${fallback}\`` : '',
			];
		})
		// Required inputs first
		.sort((a, b) => (b[2] === 'Yes') - (a[2] === 'Yes'));
	return table(['Input', 'Description', 'Required', 'Default'], rows);
}

function status() {
	const rows = Object.entries(STATUSES).map(([name, { verb, color }]) => [
		`\`${name}\``,
		`Deployment ${verb}`,
		`\`#${color.toString(16).padStart(6, '0')}\``,
	]);
	return table(['`status`', 'Title', 'Bar color'], rows);
}

let readme = read('README.md');
for (const [name, content] of Object.entries({
	inputs: inputs(),
	status: status(),
})) {
	const section = new RegExp(
		`(<!-- ${name}:start -->)[^]*?(<!-- ${name}:end -->)`
	);
	if (!section.test(readme)) throw new Error(`README has no ${name} markers`);
	readme = readme.replace(
		section,
		(_, start, end) => `${start}\n\n${content}\n\n${end}`
	);
}
writeFileSync(new URL('README.md', root), readme);
