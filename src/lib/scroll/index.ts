/** The top and bottom of something, in the same coordinates as everything else. */
export interface VerticalBounds {
	top: number;
	bottom: number;
}

/**
 * How far a scrolling box has to move to bring one of its children into view,
 * and zero where the child is already visible. Negative scrolls up.
 *
 * This is what `scrollIntoView` would work out for itself, and the reason not
 * to let it: it scrolls *every* scrollable ancestor the element has, and in a
 * note the outermost of those is Obsidian's own view. Stepping through a long
 * line with the arrow keys therefore scrolled the whole note down to follow the
 * move list, carrying the board the reader was watching off the screen.
 * `block: 'nearest'` limits how far each ancestor scrolls, not which of them do.
 *
 * `margin` keeps the move that far clear of either edge, where the list fades
 * out over what is left to scroll: following a long line otherwise parked the
 * current move under the fade. It gives way on a box too short to hold it.
 *
 * Bounds rather than elements so the arithmetic can be checked without a
 * layout engine to produce them.
 */
export const scrollOffsetToShow = (
	child: VerticalBounds,
	box: VerticalBounds,
	margin = 0
): number => {
	const inset = Math.max(0, Math.min(margin, (box.bottom - box.top) / 2));
	const above = child.top - (box.top + inset);
	const below = child.bottom - (box.bottom - inset);

	// Off the top wins: a move taller than the box should show its start.
	if (above < 0) return above;

	return below > 0 ? Math.min(below, above) : 0;
};

/** What a scrolling box reports about itself, as the DOM names it. */
export interface ScrollMetrics {
	scrollTop: number;
	scrollHeight: number;
	clientHeight: number;
}

/**
 * Whether there is more to scroll to above and below, which is when the move
 * list fades out at that edge to say so.
 *
 * Within a pixel counts as the end: a zoomed or scaled view reports fractional
 * positions, and the list scrolled all the way down can stop a fraction short
 * of `scrollHeight`, which would leave the fade over the last move for good.
 */
export const overflowEdges = ({
	scrollTop,
	scrollHeight,
	clientHeight,
}: ScrollMetrics): { above: boolean; below: boolean } => ({
	above: scrollTop > 1,
	below: scrollHeight - clientHeight - scrollTop > 1,
});
