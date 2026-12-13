import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { overflowEdges, scrollOffsetToShow } from '../src/lib/scroll';

/** A box 100 tall, sitting 50 down the screen. */
const list = { top: 50, bottom: 150 };

describe('scrollOffsetToShow', () => {
	it('leaves a move that is already in view alone', () => {
		assert.equal(scrollOffsetToShow({ top: 60, bottom: 80 }, list), 0);
	});

	it('leaves a move flush with either edge alone', () => {
		assert.equal(scrollOffsetToShow({ top: 50, bottom: 70 }, list), 0);
		assert.equal(scrollOffsetToShow({ top: 130, bottom: 150 }, list), 0);
	});

	it('scrolls up by just enough for a move above the top', () => {
		assert.equal(scrollOffsetToShow({ top: 30, bottom: 45 }, list), -20);
	});

	it('scrolls down by just enough for a move below the bottom', () => {
		assert.equal(scrollOffsetToShow({ top: 160, bottom: 180 }, list), 30);
	});

	it('shows the start of a move too tall to fit', () => {
		// Scrolling to its bottom would put its first line out of reach, and the
		// move being looked for is at the top of it.
		assert.equal(scrollOffsetToShow({ top: 20, bottom: 300 }, list), -30);
	});

	it('does not move a move that spans the whole box', () => {
		assert.equal(scrollOffsetToShow({ top: 50, bottom: 150 }, list), 0);
	});
});

describe('scrollOffsetToShow with a margin', () => {
	it('keeps a move clear of the bottom fade', () => {
		// In view, but inside the 20 at the bottom the fade covers.
		assert.equal(scrollOffsetToShow({ top: 130, bottom: 150 }, list, 20), 20);
	});

	it('keeps a move clear of the top fade', () => {
		assert.equal(scrollOffsetToShow({ top: 55, bottom: 75 }, list, 20), -15);
	});

	it('leaves a move clear of both fades alone', () => {
		assert.equal(scrollOffsetToShow({ top: 70, bottom: 130 }, list, 20), 0);
	});

	it('gives way on a box too short for the margin', () => {
		// Half the box at most, or the two insets would cross and every move
		// would be out of view at once: it centres the move instead.
		const move = { top: 95, bottom: 105 };
		assert.equal(scrollOffsetToShow(move, list, 80), -5);
		assert.equal(
			scrollOffsetToShow(move, list, 80),
			scrollOffsetToShow(move, list, 50)
		);
	});
});

describe('overflowEdges', () => {
	it('reports nothing for a list that fits', () => {
		assert.deepEqual(
			overflowEdges({ scrollTop: 0, scrollHeight: 100, clientHeight: 100 }),
			{ above: false, below: false }
		);
	});

	it('reports more below at the top of a long list', () => {
		assert.deepEqual(
			overflowEdges({ scrollTop: 0, scrollHeight: 300, clientHeight: 100 }),
			{ above: false, below: true }
		);
	});

	it('reports both in the middle', () => {
		assert.deepEqual(
			overflowEdges({ scrollTop: 100, scrollHeight: 300, clientHeight: 100 }),
			{ above: true, below: true }
		);
	});

	it('treats a fraction short of the end as the end', () => {
		assert.deepEqual(
			overflowEdges({ scrollTop: 199.4, scrollHeight: 300, clientHeight: 100 }),
			{ above: true, below: false }
		);
	});
});
