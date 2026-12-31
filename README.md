# Effort slider

Replaces the composer's model menu (`conversation.input.model`) with a Codex-style card:

- Current reasoning level as the card title.
- A slider whose stops are the levels advertised by the selected model.
- Non-maximum levels use a `#2563eb` blue track fill on a `#EEF2F7` track, a 20 px white circular thumb inside a 22 px track, and soft dots; at the highest level it switches to a violet/blue gradient with a flowing highlight, sparkles, a glowing thumb, and a one-shot thumb pop.
- A model row that opens a grouped, searchable model list.
- A reset button that restores the provider default.
- The Agent Teams switch, with an inline disable confirmation.

The `/model` command popup is not replaced; it keeps working over the same per-session directory, so selections made in either surface stay in sync.

## Usage

1. Click the model control in the composer (next to Send).
2. Drag, click, or use the keyboard on the slider:
   - `←` / `→` / `↑` / `↓` change the level.
   - `Home` / `End` jump to the first / highest level.
3. Click the model row to switch models; selecting a model applies that model's default effort.
4. Click the reset button to return to the provider default.
5. Use the Agent Teams switch at the bottom of the card. Its info button expands the description of the feature. Disabling it while a model was already used asks for confirmation first.

`Esc` closes the card (or returns from the model list) and returns focus to the composer control. `Shift+Tab` in the model list returns to the effort view, or closes the card when no model is selected. Outside clicks close the card without moving focus.

In the model list, the search field keeps focus while `↑`/`↓` cycle the highlighted model; `Enter` or `Tab` selects it. When the catalog has four or fewer models, the search field is omitted and the rows are directly tabbable.

## Behavior notes

- Only models whose catalog entry provides `reasoning.efforts` show a slider. Other models still support switching; the card explains that no reasoning levels are available.
- The provider's effort array is treated as ordered from lowest to highest; the highest level is the last advertised effort. The `Default` pseudo-level appears only when the provider does not advertise a default effort.
- The slider previews a level immediately; the selection is committed shortly after the last step and waits for any in-flight selection. While a selection is pending, the trigger shows a spinner, the model list and Agent Teams switch are disabled, and the slider can still be steered (its commit waits).
- Failures stay visible in the card and do not change the saved selection. Load failures offer Retry; selection failures offer Dismiss and can be retried by choosing the level or model again.
- The highest-level animation respects `prefers-reduced-motion: reduce`; in that mode it becomes a static gradient highlight.
- Layout, elevation and typography fall back to the host's `--dsw-*` tokens; the slider palette, effort title, model name, model badge and Agent Teams row use the fixed colors requested for this design.

## Compatibility

- Built for DSH `0.2.2-rc.5`.
- The plugin shadows the shipped composer model seat by registering at `lowest existing priority − 1` (the lowest priority renders). Disabling or removing the plugin restores the shipped menu and its Agent Teams switch. If a future DSH release renames the seat, the plugin silently stops shadowing; disable it and check for an updated build.
- The Agent Teams switch and confirmation are reimplemented against the `agentTeam` / `modelSelection` projections and `remote.agentTeams`. Future changes to the upstream toggle conditions, copy, or response handling may need to be mirrored here.
- Because the whole seat is replaced, other plugins' contributions to `conversation.input.model.label` / `conversation.input.model.options` are not rendered while this plugin is active. In the current profile the only `.options` contributor is Agent Teams, which this plugin reimplements; `.label` has no shipped contributor. Catalog model badges are rendered by this plugin.
- The disable confirmation is shown inline in the card instead of the host's global modal. The same condition (`modelSelection.lastUsed !== null`) triggers it.
- The card uses CSS Anchor Positioning, the same requirement the shipped composer menu already has.

## Privacy

The plugin reads the session's model catalog, the model-selection projection, and the Agent Teams projection, and calls the existing `session.selectModel` and `agentTeams.setEnabled` remotes. It sends no data anywhere else and reads no credentials. Selections it submits are persisted by those existing remotes in their normal way; the plugin adds no session event types of its own.

## Development

Files:

- `client.js` — browser module (React via the shared module table; no Harness Client package imports).
- `index.js` — empty Host half.
- `cordis.patch.yml` — inserts the `effort-slider` row.
- `locale/*.json` — Plugin Manager display metadata.
- `icon.svg` — plugin icon.

Install with the Plugin Manager's **Add plugin** action or `plugin_manager install_bundle` pointed at this directory, then refresh the window if the new control does not appear immediately.

## Packaging

`dist/local-effort-slider-1.0.0.tgz` is produced by `npm pack --pack-destination dist` and contains the runtime files listed in `package.json`'s `files` array. Extract it and point the Plugin Manager at the extracted directory to install from the archive.
