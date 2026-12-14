/** Board drawing and navigation against real Chessground in a rendered widget. */
import { Chess } from 'chess.js';
import { JSDOM } from 'jsdom';
import { strict as assert } from 'node:assert';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { App, DataAdapter, MarkdownPostProcessorContext } from 'obsidian';

import { DEFAULT_SETTINGS } from '../src/components/obsidian/SettingsTab';
import {
	ChessRepertoireDataAdapter,
	ChessRepertoireFileData,
} from '../src/lib/storage';
import { closeDom, installDom } from './stubs/dom';

const BOARD_PX = 512;
type SquareAt = [file: number, rank: number];

const installBoardDom = () => {
	const dom = installDom();
	const Rect = dom.window.DOMRect as typeof DOMRect;

	// jsdom does not do layout; without bounds every drawing misses the board.
	dom.window.HTMLElement.prototype.getBoundingClientRect = function (
		this: HTMLElement
	) {
		const size = this.localName === 'cg-board' ? BOARD_PX : 0;
		return new Rect(0, 0, size, size);
	};

	return dom;
};

const nextFrame = (dom: JSDOM) =>
	new Promise<void>((resolve) => {
		dom.window.requestAnimationFrame(() => resolve());
	});

const at = ([file, rank]: SquareAt) => ({
	clientX: (file + 0.5) * (BOARD_PX / 8),
	clientY: (7 - rank + 0.5) * (BOARD_PX / 8),
});

// Import React and the rendered components after jsdom installs browser globals.
const draw = async (dom: JSDOM, from: SquareAt, to: SquareAt) => {
	const { act } = await import('react-dom/test-utils');
	const board = dom.window.document.querySelector('cg-board');
	assert.ok(board, 'the board should have rendered');

	// Chessground listens for the right-button gesture on the board, then
	// tracks the pointer on the document. It samples it once per frame.
	await act(async () => {
		board.dispatchEvent(
			new dom.window.MouseEvent('mousedown', {
				...at(from),
				button: 2,
				bubbles: true,
				cancelable: true,
			})
		);
		await nextFrame(dom);

		dom.window.document.dispatchEvent(
			new dom.window.MouseEvent('mousemove', { ...at(to), bubbles: true })
		);
		await nextFrame(dom);

		dom.window.document.dispatchEvent(
			new dom.window.MouseEvent('mouseup', {
				...at(to),
				button: 2,
				bubbles: true,
			})
		);
	});
	await nextFrame(dom);
};

/** The part of chessground's api these tests look at. */
interface BoardApi {
	state: {
		drawable: { shapes: unknown[]; current: unknown };
	};
}

interface Board {
	/** Tears the React tree down, so the suite can let go of the document. */
	unmount: () => Promise<void>;
	/** Chessground's own state, to look at what the component cannot report. */
	state: BoardApi['state'];
	/** Shapes as the app stored them, after the reducer and its freezing. */
	stored: () => unknown[];
	/** True if any `onChange` handed over chessground's live array itself. */
	leakedLiveArray: () => boolean;
	drawArrow: (from: SquareAt, to: SquareAt) => Promise<void>;
	setSaving: (savesShapes: boolean) => Promise<void>;
}

const mountBoard = async (dom: JSDOM): Promise<Board> => {
	const React = await import('react');
	const { createRoot } = await import('react-dom/client');
	const { act } = await import('react-dom/test-utils');
	const { useImmerReducer } = await import('use-immer');
	const { ChessgroundWrapper } = await import(
		'../src/components/react/ChessgroundWrapper'
	);

	// Held on an object rather than in a bare `let`: it is only ever assigned
	// from inside the component, which the checker cannot see happen.
	const captured: { api: BoardApi | null } = { api: null };
	let stored: unknown[] = [];
	let leaked = false;
	const chess = new Chess();

	// What ChessRepertoire's SYNC_SHAPES does with them: straight onto the move,
	// which is where immer's freezing comes in.
	const reducer = (draft: { shapes: unknown[] }, shapes: unknown[]) => {
		draft.shapes = shapes;
	};

	const Harness = ({ savesShapes }: { savesShapes: boolean }) => {
		const [state, dispatch] = useImmerReducer(reducer, { shapes: [] });
		const [instance, setInstance] = React.useState<BoardApi | null>(null);

		if (instance && !captured.api) captured.api = instance;

		return React.createElement(
			ChessgroundWrapper as never,
			{
				api: instance,
				setApi: setInstance,
				chess,
				addMoveToHistory: () => undefined,
				syncShapes: (shapes: unknown[]) => {
					if (shapes === captured.api?.state.drawable.shapes) leaked = true;

					stored = shapes;
					dispatch(shapes);
				},
				canDraw: true,
				savesShapes,
				isViewOnly: false,
				shapes: state.shapes,
			} as never
		);
	};

	const root = createRoot(dom.window.document.getElementById('root') as never);
	const setSaving = async (savesShapes: boolean) => {
		await act(() => {
			root.render(React.createElement(Harness, { savesShapes }));
			return Promise.resolve();
		});
	};

	await setSaving(true);
	const api = captured.api;

	assert.ok(api, 'the board should have handed back its api');

	return {
		unmount: async () => {
			await act(() => {
				root.unmount();
				return Promise.resolve();
			});
		},
		state: api.state,
		stored: () => stored,
		leakedLiveArray: () => leaked,
		drawArrow: (from, to) => draw(dom, from, to),
		setSaving,
	};
};

describe('drawing arrows on the board', () => {
	let dom: JSDOM;
	let board: Board;

	before(async () => {
		dom = installBoardDom();
		board = await mountBoard(dom);
	});

	after(async () => {
		await board.unmount();
		closeDom(dom);
	});

	it('releases every arrow, not just the first', async () => {
		// a1-a4, then b1-b4, then c1-c4. The second is the one that used to
		// stick: the first is what froze the array it went on to push onto.
		await board.drawArrow([0, 0], [0, 3]);
		assert.equal(
			board.state.drawable.current,
			undefined,
			'the first arrow should have been released'
		);

		await board.drawArrow([1, 0], [1, 3]);
		assert.equal(
			board.state.drawable.current,
			undefined,
			'the second arrow should have been released, not left following the pointer'
		);

		await board.drawArrow([2, 0], [2, 3]);
		assert.equal(
			board.state.drawable.current,
			undefined,
			'the third arrow should have been released'
		);
	});

	it('keeps every arrow that was drawn', () => {
		assert.equal(board.state.drawable.shapes.length, 3);
		assert.equal(board.stored().length, 3);
	});

	it('never hands the reducer chessground’s own array', () => {
		// The whole bug in one assertion: what is stored gets frozen, so it must
		// never be the array chessground is still writing to.
		assert.equal(board.leakedLiveArray(), false);
		assert.equal(Object.isFrozen(board.state.drawable.shapes), false);
	});
});

it('discards scratch drawings instead of saving them when saving resumes', async (t) => {
	const dom = installBoardDom();
	const board = await mountBoard(dom);
	t.after(async () => {
		await board.unmount();
		closeDom(dom);
	});

	await board.drawArrow([0, 0], [0, 3]);
	const saved = board.stored();
	await board.setSaving(false);
	await board.drawArrow([1, 0], [1, 3]);
	assert.equal(board.state.drawable.shapes.length, 2);
	assert.deepEqual(board.stored(), saved);

	await board.setSaving(true);
	assert.deepEqual(board.state.drawable.shapes, saved);
});

const REPORTED_FEN =
	'2r1r1k1/pb3p1p/1p4p1/N1p1pP2/P3P1P1/2P4P/1P4B1/R1bR2K1 b - - 0 1';
const REPERTOIRE_ID = 'reported-repertoire';

const repertoireFile = (sans: string[]) => {
	const chess = new Chess(REPORTED_FEN);
	let json = JSON.stringify({
		version: '0.0.8',
		header: { title: null },
		rootFEN: REPORTED_FEN,
		rootVariants: [],
		playerColor: 'b',
		moves: sans.map((san, index) => ({
			...chess.move(san),
			moveId: `move-${index}`,
			variants: [],
			shapes: [],
			comment: null,
		})),
	} satisfies ChessRepertoireFileData);

	const host: Pick<DataAdapter, 'read' | 'write'> = {
		read: () => Promise.resolve(json),
		write: (_path, content) => {
			json = content;
			return Promise.resolve();
		},
	};
	return new ChessRepertoireDataAdapter(
		host as DataAdapter,
		'Chess Repertoires'
	);
};

interface RepertoireView {
	click: (title: string) => Promise<void>;
	drawings: () => string[];
	unmount: () => Promise<void>;
}

const mountRepertoire = async (
	dom: JSDOM,
	dataAdapter: ChessRepertoireDataAdapter
): Promise<RepertoireView> => {
	const React = await import('react');
	const { createRoot } = await import('react-dom/client');
	const { act } = await import('react-dom/test-utils');
	const { ChessRepertoire } = await import(
		'../src/components/react/ChessRepertoire'
	);
	const containerEl = dom.window.document.getElementById('root');
	assert.ok(containerEl);

	const root = createRoot(containerEl);
	const chessRepertoireData = await dataAdapter.loadFile(REPERTOIRE_ID);

	await act(() => {
		root.render(
			React.createElement(ChessRepertoire, {
				source: `chessRepertoireId: ${REPERTOIRE_ID}\nboardOrientation: black`,
				app: {} as App,
				ctx: {} as MarkdownPostProcessorContext,
				containerEl,
				pluginSettings: {
					...DEFAULT_SETTINGS,
					showEvaluation: false,
					viewComments: false,
				},
				chessRepertoireData,
				dataAdapter,
				isMobile: false,
			})
		);
		return Promise.resolve();
	});
	await nextFrame(dom);

	return {
		click: async (title: string) => {
			const button = containerEl.querySelector<HTMLButtonElement>(
				`button[title="${title}"]`
			);
			assert.ok(button, `missing ${title} button`);
			await act(() => {
				button.click();
				return Promise.resolve();
			});
			await nextFrame(dom);
		},
		drawings: () =>
			Array.from(
				containerEl.querySelectorAll('.cg-shapes g > line, .cg-shapes g > circle'),
				(shape) => shape.outerHTML
			),
		unmount: async () => {
			await act(() => {
				root.unmount();
				return Promise.resolve();
			});
		},
	};
};

describe('starting position drawings in a repertoire', () => {
	let dom: JSDOM;
	let view: RepertoireView | undefined;

	beforeEach(() => {
		dom = installBoardDom();
	});

	afterEach(async () => {
		await view?.unmount();
		view = undefined;
		closeDom(dom);
	});

	const open = async (file: ChessRepertoireDataAdapter) => {
		await view?.unmount();
		view = await mountRepertoire(dom, file);
		return view;
	};

	it('restores a starting arrow independently of move arrows after navigation and reopening', async () => {
		const file = repertoireFile(['Be3+', 'Kf1', 'bxa5']);
		const board = await open(file);

		await board.click('Start position');
		assert.ok(dom.window.document.querySelector('.orientation-black cg-board'));
		await draw(dom, [0, 0], [0, 3]);
		const startingDrawing = board.drawings();
		assert.equal(startingDrawing.length, 1);

		await board.click('Next move');
		assert.deepEqual(board.drawings(), []);
		await board.click('Previous move');
		assert.deepEqual(board.drawings(), startingDrawing);
		await board.click('Start position');
		assert.deepEqual(board.drawings(), startingDrawing);

		await board.click('Next move');
		await draw(dom, [1, 0], [1, 3]);
		const moveDrawing = board.drawings();
		assert.equal(moveDrawing.length, 1);
		assert.notDeepEqual(moveDrawing, startingDrawing);

		const reopened = await open(file);
		await reopened.click('Start position');
		assert.deepEqual(reopened.drawings(), startingDrawing);
		await reopened.click('Next move');
		assert.deepEqual(reopened.drawings(), moveDrawing);
	});

	it('saves and erases a starting circle without any moves, while respecting the lock', async () => {
		const file = repertoireFile([]);
		const board = await open(file);
		await draw(dom, [0, 0], [0, 0]);
		const circle = board.drawings();
		assert.equal(circle.length, 1);
		await board.click('Lock the repertoire against changes');

		const locked = await open(file);
		assert.deepEqual(locked.drawings(), circle);
		await draw(dom, [0, 0], [0, 0]);
		assert.deepEqual(locked.drawings(), circle);

		await locked.click('Unlock the repertoire');
		await draw(dom, [0, 0], [0, 0]);
		assert.deepEqual(locked.drawings(), []);
		assert.deepEqual((await open(file)).drawings(), []);
	});
});
