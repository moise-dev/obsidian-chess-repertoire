# Changelog

Notable changes to Chess Repertoire, newest first. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[semantic versioning](https://semver.org/spec/v2.0.0.html).

## [1.8.3] - 2026-12-13

### Fixed

- **On a phone the move list and the buttons under it are back.** 1.8.2 held
  the move list to the board's height, and on a narrow screen, where the list
  sits under the board rather than beside it, that left it no height at all.
  The rule that should have given the stacked list its own height came
  earlier in the stylesheet and lost to it. A test now checks the stylesheet
  for that ordering mistake.
- **On a phone the control row no longer has a flip button.** The board
  opens turned for the side the repertoire is written for and a drill turns
  it itself, so on a phone it was only one more button to press by mistake.
  The row is down to the four move buttons and the drill.

## [1.8.2] - 2026-12-13

### Fixed

- **In a long game the notes stay under the board instead of below the
  screen.** The move list grew with the game and took the whole widget with
  it, so past twenty-odd moves the notes were only reached by scrolling the
  note. The list now stops at the board's height and scrolls inside it,
  following the current move. Where it is cut, it fades out with a `···` to
  say the line goes on.
- **On a phone the board no longer runs off the side of the screen.** The
  widget's padding and border were added on top of the full width of the
  note, so it was 22px wider than the space it sits in: lost in a desktop
  margin, but on a phone enough to cut off the edge of the board. The same
  sum made the widget jump by that much at the start of a resize.
- **On a phone the buttons to the first and last move sit apart from the
  previous and next buttons**, so a thumb going back one move no longer takes
  the board to the start of the line.

## [1.8.1] - 2026-11-07

### Fixed

- **1.8.0 failed Obsidian's plugin review, which takes it out of the
  community plugin search; this release passes it.** The review fails any
  plugin whose code creates `<script>` elements, and the Stockfish loader
  added in 1.8.0 carries one: an old Internet Explorer fallback inside the
  `setImmediate` polyfill it bundles. That fallback can never run here - the
  engine runs in a worker, which has no page to add a script to and takes an
  earlier fallback - so the build now cuts it out of the loader, and a test
  checks the shipped loader creates no script elements and still runs.
  Nothing about the evaluation bar changes.

## [1.8.0] - 2026-11-07

### Added

- **An evaluation bar to the left of the board.** Stockfish scores the position on
  the board from a search twelve half-moves deep, enough to say who stands
  better and by roughly how much, and the bar shows it with the number at the
  end of whoever is ahead. It gives no best move and no lines, and it is
  hidden during a drill, where the bar falling after a wrong move would be the
  answer. On by default; turned off under **Evaluation bar** in the
  settings, or for one board with `showEvaluation: false`, and then the
  engine never starts.

  The engine is Stockfish 10, from before Stockfish evaluated with a neural
  network, so that it fits inside the plugin: about half a megabyte, where
  current versions need tens of megabytes that a store install has nowhere to
  put. The README says what that costs in accuracy. It
  runs in a background worker, so the note stays responsive while it thinks,
  starts when the first board needs it, and stops thirty seconds after the
  last one closes. One engine is shared by every board on the screen.

### Changed

- **The repertoire's title sits on its own line, centred above the board.** It
  used to share the move list's header with "Moves" and the colour chip, where
  a long title was the first thing cut short. It is still renamed by clicking
  it, and shown without the invitation when the repertoire is locked.

- **A repertoire's board opens turned for the side it is written for.** A
  repertoire for Black used to come back turned for White whenever its note
  was left and opened again, or Obsidian restarted, because the board always
  started from the default orientation. It now starts from the side the
  White/Black chip records, and turns with the chip when the side is changed.
  A `boardOrientation` written in the block still wins, the plugin's default
  still applies to a repertoire that has not said which side it is for, and
  flipping the board is still only for as long as the note is open.

## [1.7.0] - 2026-10-31

### Added

- **Chess Repertoire runs on Obsidian mobile, for reading and drilling.** On
  a phone or tablet a repertoire can be stepped through, tapped through and
  played through on the board, flipped, and drilled, with the drill's history
  saved as it is on the desktop. Everything that writes stays on the desktop:
  editing, notes, arrows, the lock, the map, export and resizing are not
  offered there, and neither are the insert and merge commands.

  Read-only is enforced rather than only hidden: the rule that refuses edits
  to a locked repertoire refuses them on mobile too, without a lock being
  stored in the file. The file syncs, so a lock the phone set would lock the
  desktop's copy as well. For the same reason the phone skips what the plugin
  does when it starts - making the repertoire folder and upgrading old data -
  since a phone whose plugin settings had not synced yet would have saved its
  defaults over the desktop's.

  The repertoire folder is a plugin setting, so it has to reach the phone
  along with the files; the README says how.

## [1.6.0] - 2026-10-31

### Added

- **A lock, beside the save button, that makes a repertoire read-only.** A
  repertoire you have finished writing is mostly one you want to read, and
  every way of reading it - stepping through a line, following a variation,
  drilling it - sits one slip of the mouse away from changing it. Locked, it
  refuses any move it does not already have, along with every deletion,
  promotion, note, label and rename. What it still does is everything that
  changes nothing: the lines can be played through on the board, the board can
  be flipped, and a drill runs exactly as it did.

  The lock is kept in the repertoire rather than in the widget. Obsidian
  re-renders a code block whenever a note changes mode or scrolls back into
  view, and a lock a scroll can undo protects nothing.

  Arrows are the one thing worth stating outright, because the two states
  answer differently. A drill still draws them and still saves none: an arrow
  is how you think about the position being asked, and a session hides the
  move's own arrows anyway, so there is nothing on the board to lose and
  nothing that could reach the file. A locked repertoire takes none at all.
  That is not simply the stricter reading - the arrows on a locked board are
  the real ones, and chessground hangs both the drag that draws an arrow and
  the click that wipes the board clean off a single flag, so a board that
  went on accepting arrows lost the move's own to a stray click. Refusing to
  save that was not enough: the file was right and the board was lying about
  it.

### Fixed

- **Arrows drawn during a drill are no longer saved once it ends.** A drill
  lets you draw arrows and writes none of them down, but on a move with no
  arrows of its own they stayed on the board after the session ended, where
  they looked like the move's, and the next arrow drawn was saved onto the move
  together with all of them. The board now goes back to the move's own arrows
  when a drill ends.

## [1.5.3] - 2026-09-26

### Fixed

- **Drilling the other side for a session no longer rewrites which side the
  repertoire is for.** Being asked which colour to play is the only place a
  repertoire that never said gets to find out, so the answer is kept - but it
  was kept whatever the repertoire already said, so drilling the white side of
  a black repertoire once left it marked as White's, on the board and in the
  colour every later drill offered first. A repertoire that has already said
  now keeps its answer, and the choice applies to the session alone.

- **A drill hands the board back the way it found it.** The board turns to face
  the side being drilled, which is what you want while a session is running and
  not what you want left behind: a repertoire read from Black's side stayed
  facing White after one session drilled as White, and had to be flipped back
  by hand. It is turned back when the session ends, whether it ran out or was
  stopped part way.

## [1.5.2] - 2026-09-26

### Security

- **Tiptap, which the notes panel is built on, is on 3.31.3.** Every 2.x
  release of `@tiptap/core` carries GHSA-cp6q-959q-f8rh: `mergeAttributes()`
  merges a `__proto__` key straight onto the object it is building, so a
  document written to reach it can hand a node's prototype attributes that
  ProseMirror's serializer then writes out as real DOM attributes. It is fixed
  in 3.30.4 and nowhere in the 2.x line, which ends inside the affected range,
  so the only way out of it is the major version.

  Nothing in a repertoire could reach it: notes are edited with the stock
  StarterKit schema, which declares the attributes it accepts and drops
  everything else on the way in, and the only documents the panel loads are
  the ones the plugin itself wrote. It is fixed here because a dependency with
  a standing advisory is worth being rid of, not because a note could carry
  one.

  The notes panel is deliberately unchanged by the move. Tiptap 3's StarterKit
  adds links, underlines and a trailing paragraph to every document it opens;
  all three are switched off, since a note is a file on disk rather than a
  view, and each of them would start writing something new into it. Two
  defaults that flipped between the versions are now passed explicitly:
  loading a note and clearing the panel both used to be silent and both now
  announce an edit unless told not to, which would have had the panel write
  its own arrival back over the note it had just opened.

## [1.5.1] - 2026-09-26

### Fixed

- **The first hint no longer quotes a note about the position before yours.**
  Asked for a move it had no note for, the drill fell back to the note on the
  move just played - which in a session is the reply the repertoire made for the
  other side, so playing Black was told what White had been thinking. The piece
  and the arrow were right all along, which made it read as a hint that had not
  been cleared. A hint now quotes the note on the move being asked for or
  nothing at all, and where there is nothing the first press goes straight to
  the piece.

## [1.5.0] - 2026-08-31

### Added

- **A way to delete the repertoire files nothing refers to.** A repertoire's
  file is written the moment the board is made, before its code block reaches
  the note, and nothing ever took it away again: a board made and thought
  better of, a note deleted, or a merge kept for its result each left a json
  behind under a name that means nothing to read. **Find unused files**, in the
  settings beside the folders it works on, reads your notes, counts an id
  mentioned anywhere - a block, a template, a canvas card, a line of prose - as
  still in use, and asks before it takes anything, with every file it would
  delete listed by name behind a disclosure. What it takes goes to the trash,
  and a file in the folder the plugin did not write is left alone.

- **A notes folder setting**, for how much of the vault that search reads.
  Empty, the default, is the whole vault: the only answer that cannot be wrong.
  A vault that keeps its chess notes in one place can name the folder and have
  the search read that alone. What it costs is that a note outside the folder
  is not seen, so the repertoire it uses looks unused - which is why the
  confirmation names the folder that was searched, and why a folder holding no
  notes at all stops the search rather than offering up every repertoire in the
  vault.

## [1.4.0] - 2026-08-30

### Fixed

- **Stepping through a long line no longer scrolls the note away from the
  board.** The move list keeps the current move in view, and the one line that
  did it asked the browser to make the move visible - which scrolls everything
  that can scroll, up to and including the note the widget sits in. On a
  repertoire long enough to need scrolling, pressing an arrow key carried the
  board off the top of the screen. The list now scrolls itself and nothing else.

- **A note is no longer wiped by leaving a drill.** The notes panel is put away
  for the length of a session and built again afterwards, and building it
  announced the note it was holding before it had loaded one - so an empty
  editor was saved over whatever the move actually said, and autosave committed
  it moments later. It took a move that had a note and a session that ended on
  it, which is why it came and went.

### Changed

- **The drill reaches the deep parts of a repertoire.** Which branch a session
  takes was weighted only by how often the moves already drilled under it were
  missed - a rate, which says the same about a branch holding three hundred
  moves never asked for as about one holding none. Measured over a thousand
  simulated sessions, picking a branch that way came out no better than tossing
  a coin, and a move several variations deep went undrilled almost indefinitely.

  A branch's share of the moves still never asked for now counts towards
  choosing it, alongside the miss rate. On a repertoire of 130 of your own
  moves that takes the share never drilled after a thousand sessions from 14%
  to 5%, and spreads the work more evenly rather than less. The term falls away
  to nothing at a position where every line has been drilled at least once, so
  a repertoire you have covered behaves exactly as before.

- The two bugs above were both in the seam between this plugin and a library it
  uses, where nothing the type checker or the existing tests could see. The
  suite now renders components against a real document for the handful of cases
  that need one - the board's arrows and the notes panel each have their own -
  and it no longer forces its own exit, which had been letting runs finish early
  and report a pass over tests that never ran.

## [1.3.1] - 2026-08-30

### Fixed

- **Every arrow drawn on a position is kept, and lets go of the pointer.** Only
  the first survived: the second stayed stuck to the mouse instead of being
  drawn, and neither it nor any after it was saved. The board hands over the
  arrows it holds by reference and goes on writing to that same list, which was
  then frozen as part of the move - so the next arrow failed to be added, part
  way through the step that releases it.

- **A position holding more than one of your own moves no longer marks every one
  but the first as a mistake.** A drill asked for the continuation of the line it
  was in and refused the rest, so a second prepared reply of your own colour -
  two White third moves, say - was scored against you for being the move you
  wrote down.

  Your own moves are now picked the way the opponent's replies always were:
  branches you have never drilled first, then the ones you keep missing. Since
  nothing on the board can show which branch the drill took, the trainer bar says
  so - _3 moves prepared here (Nf3, Bc4, d4) - this line plays Bc4_.

  A move named that way is given rather than asked for, so it is left out of your
  drill history whether you find it or not, and playing one of the other prepared
  moves rewinds the board without counting as a mistake. What is being drilled
  there is the line underneath it, which is unchanged.

### Changed

- **A line whose next mainline move is excluded now carries on into its
  variations** instead of ending the drill. Excluding a move takes that move and
  what follows it out of rehearsal; it was also taking the alternatives beside it,
  which are a different branch.

## [1.3.0] - 2026-08-27

Repertoires move out of the plugin's own folder and into the vault, where the
rest of your notes are.

### Added

- **A setting for where repertoires are kept.** Settings → Community plugins →
  Chess Repertoire → Repertoire folder, a folder picker over the vault. Leave it
  empty for "Chess Repertoires" in the root. Changing it moves the files already
  written into the new folder, so it can be reorganised later without stranding
  anything; a name already taken in the destination is left alone rather than
  overwritten, and anything that could not be moved stays readable where it was.

### Changed

- **Repertoires are stored in the vault rather than in
  `.obsidian/plugins/chess-repertoire/storage`.** That folder is deleted whole
  when the plugin is uninstalled, and Obsidian Sync, version history and file
  recovery all pass over it - so uninstalling to reinstall, which is the ordinary
  way to fix a plugin, took every repertoire with it and left nothing to restore
  from.

  Existing repertoires are copied into the new folder the first time 1.3.0 loads,
  and the old folder is then renamed to `storage_bak` rather than deleted. The
  copy never overwrites, and the rename only happens once every file has arrived;
  a run that could not read something copies nothing over it, leaves the
  originals alone and tries again next load.

  Your notes need no changes. They reference repertoires by id, and the id is
  unchanged.

  **`storage_bak` is not a backup you can keep.** It is still inside the plugin
  folder, so it goes the same way on uninstall. Check your repertoires open, copy
  anything else out of it, and delete it.

  Repertoires are `.json`, which Obsidian Sync counts as an unsupported
  extension: moving them into the vault only syncs them if **Settings → Sync →
  All other file types** is on.

## [1.2.0] - 2026-08-26

Housekeeping, from the Obsidian plugin review. Nothing here changes what the
plugin does; the one user-visible line is the minimum app version.

### Changed

- **Obsidian 1.13 is now the minimum.** The settings tab is declared through
  `getSettingDefinitions()` rather than drawn by hand, so Obsidian renders it and
  its settings search can find the settings by name. Anyone on an older Obsidian
  keeps being offered 1.1.0, which is unaffected.

- The merge command drops "chess" from its name, since Obsidian already shows the
  plugin's name beside it. Command ids are unchanged, so existing hotkeys still
  work.

- The build declares `@codemirror/state` and `@codemirror/view` instead of
  borrowing them, replaces `builtin-modules` with node's own `module.builtinModules`,
  and moves from ESLint 8 to 10 with type-aware rules that now run in CI.

### Fixed

- `tsconfig`'s `lib` still named ES5/ES6/ES7, so `flatMap`, `Object.entries` and
  `Object.fromEntries` only type-checked by way of a lib reference `@types/node`
  happens to pull in. Anything built without that saw them as `any`, and the
  checking that should have covered every move, every drill record and every
  loaded repertoire was not happening.

- Promises that nothing awaited: the autosave timer, the board-size write, the
  map's drill-stats load, and the drill's colour prompt. A failure in any of them
  was an unhandled rejection nobody would ever see.

- A repertoire loaded from disk is now completed on the way in - version, header
  and root variants filled where an older file lacks them - rather than being
  handed on as whatever the file happened to hold.

- Every reported dependency advisory. `npm audit` is clean.

## [1.1.0] - 2026-08-25

### Added

- **Variations on a repertoire's first move.** Every variation hangs off the move
  _before_ the alternatives it holds, and the first move has none - so an
  alternative to it had nowhere to live. Playing a second first move was refused
  with a notice, the PGN importer dropped one, and a merge counted it as lost.
  The tree now keeps those alternatives itself, and they behave like any other
  variation: they import and export, drill, appear on the map, promote to the
  mainline, reorder and delete.

  This is invisible in an ordinary opening repertoire, where the first move is a
  fixed choice. It matters in one opened from a mid-game position, where the
  first move is a real decision and recording the candidates is the whole reason
  for importing the position.

- **Merging repertoires that continue from one another.** A note often holds an
  opening in instalments: a base line, then a repertoire opening from the
  position it ends in, then another from where that one stops. A merge joins each
  one at whatever move reaches the position it opens from, rather than only at a
  shared starting position. Positions are matched without their clocks, so a line
  arriving by a different move order still joins, and joining repeats until
  nothing more attaches, so the instalments may be listed in any order.

- **Drawn positions marked with a ½**, in the move list, on the board and on map
  cards. Stalemate, insufficient material, the fifty-move rule and repetition are
  all read from the board rather than set by hand, so there is nothing to
  remember and nothing to go stale. The mark sits beside a classification rather
  than replacing it: a move can be a blunder and still be the one that draws.

### Fixed

- **PGN export silently dropped the variations on a line's last move**, and with
  them everything underneath. Those are alternatives to a move that is not there,
  which makes them what follows the line - so the line now carries on into the
  first of them, and the rest become alternatives to its opening move. Reading
  that back gives the same tree.

- **Deleting a mainline** that had alternatives beside it left them with nothing
  to be alternatives to, and no first move for the list to draw them under. The
  oldest alternative now takes the vacant mainline.

### Changed

- **A merged continuation carries the mainline on** rather than arriving as a
  variation. Where the line it joins already goes on, a new reply really is an
  alternative to what follows and still hangs off the move before it; where the
  line stops, the first thing grafted on continues it. A note holding an opening
  in instalments now merges into one line rather than a line that ends and a
  variation that resumes it.

- **Map cards show the position their own moves reach**, rather than the position
  their first move reached. A card that forks now shows the position its children
  branch from, and a card that ends a line shows how it ends - the mate, the drawn
  position, the endgame. Previously a fork's card sat one position behind the fork
  it was illustrating, and the branches hanging off it differed from it and from
  one another by a single move, so they all looked alike.

- **A repertoire that records more than one first move** draws the starting
  position as its own card on the map, since that fork has no move to hang off
  either. One with a single first move draws exactly as before.

- Repertoire files move to storage version `0.0.7`, which adds the first move's
  alternatives. Older files are read unchanged and gain an empty list on load, so
  nothing needs converting.

## [1.0.0] - 2026-08-25

Initial release under the name Chess Repertoire, forked from
[chrislicodes/obsidian-chess-study](https://github.com/chrislicodes/obsidian-chess-study).

[1.5.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.5.0
[1.4.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.4.0
[1.3.1]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.3.1
[1.3.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.3.0
[1.2.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.2.0
[1.1.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.1.0
[1.0.0]: https://github.com/moise-dev/obsidian-chess-repertoire/releases/tag/1.0.0
