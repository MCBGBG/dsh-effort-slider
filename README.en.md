# Effort slider

[中文](README.md) | English

![Effort slider card preview (High level)](docs/preview.png)

Replaces the DeepSeek Harness composer's model menu (`conversation.input.model`) with a Codex-style reasoning effort card:

- The current reasoning level is shown as the card title.
- Slider stops come from the selected model's advertised `reasoning.efforts`.
- Non-maximum levels use a `#2563eb` blue fill on a `#EEF2F7` track, a 22px-high track with a 20px white circular thumb inside, and soft grey/white dots.
- The highest level switches to a violet/blue gradient with a flowing highlight, sparkles, a glowing thumb, and a one-shot thumb pop.
- The model row opens a provider-grouped, searchable model list.
- A reset button restores the provider default.
- An Agent Teams switch sits at the bottom, with an info button and inline disable confirmation.

The `/model` command popup is not replaced; both surfaces read and write the same per-session model directory, so selections stay in sync.

## Usage

1. Click the model control in the composer (next to Send).
2. Drag, click, or use the keyboard on the slider:
   - `←` / `→` / `↑` / `↓` change the level.
   - `Home` / `End` jump to the first / highest level.
3. Click the model row to switch models; selecting a model applies that model's default effort.
4. Click the reset button in the top-right corner to restore the provider default.
5. Use the Agent Teams switch at the bottom. Its info button expands the feature description. Disabling it after a model has already been used asks for confirmation first.

`Esc` closes the card (or returns to the effort view from the model list) and returns focus to the composer control. `Shift+Tab` in the model list returns to the effort view, or closes the card when no model is selected. Outside clicks close the card without moving focus.

The model list shows a search field only when the catalog has more than four models: the search field keeps focus, `↑`/`↓` cycle the highlighted match, and `Enter` or `Tab` selects it. With four or fewer models the search field is omitted and rows are directly tabbable.

## Behavior notes

- Only models whose catalog entry provides `reasoning.efforts` show a slider. Other models still support switching; the card explains that no reasoning levels are available.
- The provider's effort array is treated as ordered from lowest to highest; the highest level is the last advertised effort. The `Default` pseudo-level appears only when the provider does not advertise a default effort.
- Dragging or pressing a key previews the target level immediately; the selection is coalesced and committed about 160ms after the last step, waiting for any in-flight selection. While a selection is pending, the trigger shows a spinner, the model list and Agent Teams switch are disabled, and the slider can still be steered (its commit queues until the selection settles).
- Selection failures stay visible in the card and do not change the saved selection. Load failures offer Retry; selection failures offer Dismiss and can be retried by choosing the level or model again.
- The highest-level animation respects `prefers-reduced-motion: reduce`; in that mode it becomes a static gradient highlight.
- Layout, elevation and part of the typography use the host's `--dsw-*` tokens; the slider palette, level title, model name, model badge and Agent Teams row use the fixed colors specified for this design.

## Compatibility

- Built for DSH `0.2.2-rc.5`.
- The plugin shadows the shipped composer model seat by registering at `lowest existing priority − 1` (the lowest priority renders). Disabling or removing the plugin restores the shipped menu and its Agent Teams switch. If a future DSH release renames the seat, the plugin silently stops shadowing; disable it and check for an updated build.
- The Agent Teams switch and confirmation are reimplemented against the `agentTeam` / `modelSelection` projections and `remote.agentTeams`. Future changes to upstream toggle conditions, copy, or response handling may need to be mirrored here.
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
- `docs/preview.png` — preview screenshot used in this README.
- `dist/local-effort-slider-1.0.0.tgz` — packaged artifact.

Install with the Plugin Manager's **Add plugin** action or `plugin_manager install_bundle` pointed at this directory, then refresh the window if the new control does not appear immediately.

## Packaging

`dist/local-effort-slider-1.0.0.tgz` is produced by:

```sh
npm pack --pack-destination dist
```

It contains every runtime file listed in `package.json`'s `files` array. Extract it and point the Plugin Manager at the extracted directory to install from the archive.
