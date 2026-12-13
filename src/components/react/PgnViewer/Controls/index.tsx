import {
	ArrowLeft,
	ArrowRight,
	ChevronsLeft,
	ChevronsRight,
	Download,
	FlipVertical2,
	GraduationCap,
	Lock,
	Network,
	Save,
	Undo2,
	Unlock,
} from 'lucide-react';
import * as React from 'react';

export interface ControlActions {
	/** Unsaved changes exist. Nothing is lost - autosave is debounced - but the
	 *  save button shows it so the state is never invisible. */
	isDirty: boolean;
	/** A training session is running; the repertoire is read-only while it is. */
	isTraining: boolean;
	/** The repertoire is read-only until the lock is taken off again. */
	isLocked: boolean;
	/** Obsidian mobile: navigation, flip and drill, and nothing else. */
	isMobile: boolean;
	onLockButtonClick: () => void;
	onTrainButtonClick: () => void;
	onMapButtonClick: () => void;
	onUndoButtonClick: () => void;
	onFirstButtonClick: () => void;
	onBackButtonClick: () => void;
	onForwardButtonClick: () => void;
	onLastButtonClick: () => void;
	onFlipButtonClick: () => void;
	onSaveButtonClick: () => void;
	onExportButtonClick: () => void;
}

export const Controls = (props: ControlActions) => {
	return (
		<div className="cs-controls">
			<button
				className="cs-icon-button cs-jump-button"
				title="Start position"
				aria-label="Go to the start position"
				disabled={props.isTraining}
				onClick={() => props.onFirstButtonClick()}
			>
				<ChevronsLeft size={22} />
			</button>
			<button
				className="cs-icon-button"
				title="Previous move"
				aria-label="Go to the previous move"
				disabled={props.isTraining}
				onClick={() => props.onBackButtonClick()}
			>
				<ArrowLeft size={22} />
			</button>
			<button
				className="cs-icon-button"
				title="Next move"
				aria-label="Go to the next move"
				disabled={props.isTraining}
				onClick={() => props.onForwardButtonClick()}
			>
				<ArrowRight size={22} />
			</button>
			<button
				className="cs-icon-button cs-jump-button"
				title="Last move"
				aria-label="Go to the last move"
				disabled={props.isTraining}
				onClick={() => props.onLastButtonClick()}
			>
				<ChevronsRight size={22} />
			</button>

			<span className="cs-controls-divider" />

			{/* Not on a phone: the board already opens turned for the side the
			    repertoire is written for, and a drill turns it for itself, so a
			    flip there was one more button to hit by mistake. */}
			{!props.isMobile && (
				<button
					className="cs-icon-button"
					title="Flip board"
					aria-label="Flip the board"
					onClick={() => props.onFlipButtonClick()}
				>
					<FlipVertical2 size={22} />
				</button>
			)}
			<button
				className={`cs-icon-button${props.isTraining ? ' is-active' : ''}`}
				title={props.isTraining ? 'Stop training' : 'Train this repertoire'}
				aria-label="Train this repertoire from its first move"
				aria-pressed={props.isTraining}
				onClick={() => props.onTrainButtonClick()}
			>
				<GraduationCap size={22} />
			</button>
			{/* Gone on mobile rather than disabled: undo, lock and save only ever
			    write, and the map zooms with a wheel a phone does not have. Five
			    buttons fit a phone's row at a finger's size; eleven did not. */}
			{!props.isMobile && (
				<>
					<button
						className="cs-icon-button"
						title="Open the repertoire map"
						aria-label="Open the repertoire map"
						onClick={() => props.onMapButtonClick()}
					>
						<Network size={22} />
					</button>
					<button
						className="cs-icon-button"
						title="Undo last move"
						aria-label="Undo the last move"
						disabled={props.isTraining || props.isLocked}
						onClick={() => props.onUndoButtonClick()}
					>
						<Undo2 size={22} />
					</button>
					<button
						className="cs-icon-button"
						title="Export repertoire"
						aria-label="Export the repertoire as PGN or FEN"
						onClick={() => props.onExportButtonClick()}
					>
						<Download size={22} />
					</button>
					<button
						className={`cs-icon-button${props.isLocked ? ' is-active' : ''}`}
						title={
							props.isLocked
								? 'Unlock the repertoire'
								: 'Lock the repertoire against changes'
						}
						aria-label={
							props.isLocked
								? 'Unlock the repertoire'
								: 'Lock the repertoire against changes'
						}
						aria-pressed={props.isLocked}
						// A drill has the board already, and the lock decides what may be
						// written rather than what may be played, so there is nothing for
						// it to answer until the session ends.
						disabled={props.isTraining}
						onClick={() => props.onLockButtonClick()}
					>
						{props.isLocked ? <Lock size={22} /> : <Unlock size={22} />}
					</button>
					<button
						className={`cs-icon-button cs-icon-button--primary${
							props.isDirty ? ' is-dirty' : ''
						}`}
						title={
							props.isDirty ? 'Save repertoire (unsaved changes)' : 'Save repertoire'
						}
						aria-label="Save the repertoire"
						onClick={() => props.onSaveButtonClick()}
					>
						<Save size={22} />
					</button>
				</>
			)}
		</div>
	);
};
