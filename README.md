# Skyward · Gate Duty

**Ten passengers, a fog delay and one microphone.** Do you update the lounge first, or call the traveler who hasn’t reached the gate?

Skyward is a first-person airport game for desktop and touch browsers. Help a family sit together, find missing travelers and reconcile checked bags before closing A1. The flight report shows what happened to each person. Earn promotions, improve the terminal and learn to coordinate a much larger boarding team.

**English / 中文** · Competition Edition 1.0 · Arbiter Hacks V1, General Track

## Play

Use a current browser with WebGL 2 and gzip decompression support. The game uses local browser storage for saves. A fresh browser profile starts at Level 1. There is no account or server dependency during play.

### Build from source

Use a recent Node.js release with npm. The release was checked with Node 26.

```sh
npm ci
npm run build
npm run preview
```

Open [the game locally](http://127.0.0.1:4175). You can also open the generated `dist/Skyward.html` in a desktop browser. On a phone, use a web server because file previewers may not run JavaScript. The preview server listens on the local computer only.

| Input | Move | Interact |
| --- | --- | --- |
| Desktop | WASD, Shift to run, drag to look | Click people or controls. Escape closes a panel or pauses. |
| Touch | Drag on the left to walk and the right to look | Tap people or the suggested action. |

### What to try on your first shift

1. Select **Start first shift**. Name your airport, confirm your staff ID and clock in with Mina.
2. At **Desk → Passenger list**, check the ramp report and cabin release. Open boarding and watch the first self-scan.
3. Listen to Mei and Lio, then use the seat map. Check the row numbers and who has the window.
4. When fog disrupts boarding, decide who needs the microphone first. Use the passenger card to identify the missing traveler. Arrange coverage before heading out to search.
5. Check the manifest and bags before closing. Read the flight report, then try the first terminal upgrade.

## Engineering

The simulation lives in `src/state.js`. Passenger records link seat assignments, bag tags, boarding events and report outcomes. `src/dispatch.js`, `src/groups.js` and `src/duty.js` coordinate readiness, group assignments and departure. `src/actors.js` and `src/aircraft.js` animate the Three.js scene. The build script bundles the application, GLB models, fonts, voices and scenery in one HTML file.

Run `npm test` to exercise the simulation. Cases cover seat ownership, accessibility, delays, scanner faults, individual bag reconciliation, international boarding, save continuity and promotion requirements. Camera movement, accessibility on physical devices and frame rates still need human playtesting.

## Credits and limits

The airport and airlines are fictional. The game simplifies gate procedures for play. It is not an aviation training tool.

- Skyward character models, terminal geometry, game design and animation were developed for this project with Codex assistance. The mountain panorama was generated for the game.
- English and Mandarin voice lines were rendered in advance with Kokoro and Qwen3-TTS. The game makes no live AI calls.
- Three.js and the bundled DM Sans, Fraunces and IBM Plex Mono font licenses are included in the generated HTML. The Three.js license is also in `art/THREE-LICENSE.txt`.
- The separate competition film combines gameplay and scenes staged with the same character rigs. Its cabin close-ups are cinematic shots.
