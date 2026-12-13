import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

interface Rule {
	selector: string;
	properties: string[];
	/** The at-rule it sits inside, or null at the top level. */
	query: string | null;
}

const normalise = (selector: string) => selector.replace(/\s+/g, ' ').trim();

const declaredProperties = (body: string) =>
	body
		.split(';')
		.map((declaration) => declaration.split(':')[0].trim())
		.filter(Boolean);

/**
 * The stylesheet's rules in source order. Only as much CSS as main.css uses:
 * plain rules, and at-rules one level deep holding plain rules.
 */
const parseRules = (css: string): Rule[] => {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const rules: Rule[] = [];
	let at = 0;

	const readBlock = (query: string | null, end: number) => {
		while (at < end) {
			const open = text.indexOf('{', at);
			if (open === -1 || open >= end) break;

			const prelude = text.slice(at, open).trim();

			if (prelude.startsWith('@')) {
				let depth = 1;
				let close = open + 1;
				for (; depth; close++) {
					if (text[close] === '{') depth++;
					if (text[close] === '}') depth--;
				}
				at = open + 1;
				readBlock(normalise(prelude), close - 1);
				at = close;
				continue;
			}

			const close = text.indexOf('}', open);
			rules.push({
				selector: normalise(prelude),
				properties: declaredProperties(text.slice(open + 1, close)),
				query,
			});
			at = close + 1;
		}
	};

	readBlock(null, text.length);

	return rules;
};

/**
 * A rule inside a container or media query only wins over the plain rule for
 * the same selector if it comes after it: the selectors weigh the same, and a
 * query adds no weight. 1.8.2 gave the move panel a zero height below the
 * stacked layout's override, so on a phone the panel folded away and took the
 * move list and every button with it. Nothing in a browser-less suite could
 * see that happen; the order it came from can be read off the file.
 */
describe('stylesheet', () => {
	const rules = parseRules(readFileSync('src/main.css', 'utf8'));

	it('finds the rules it is meant to be checking', () => {
		assert.ok(rules.some((rule) => rule.query?.startsWith('@container')));
	});

	it('puts every query override after the rule it overrides', () => {
		const shadowed: string[] = [];

		rules.forEach((rule, index) => {
			if (!rule.query) return;

			for (const later of rules.slice(index + 1)) {
				if (later.query || later.selector !== rule.selector) continue;

				for (const property of rule.properties) {
					if (later.properties.includes(property))
						shadowed.push(`${rule.selector} { ${property} } in ${rule.query}`);
				}
			}
		});

		assert.deepEqual(shadowed, []);
	});
});
