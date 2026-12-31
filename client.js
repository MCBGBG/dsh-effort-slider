window.__ModuleLoader__.load({
  id: '@local/effort-slider',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } = React
    const h = React.createElement

    const NS = 'effort-slider'

    // ── Locales ─────────────────────────────────────────────────────────────
    const en = {
      'trigger.loading': 'Loading model…',
      'trigger.select': 'Select model',
      'trigger.aria': 'Model selection, current {model}',
      'trigger.ariaEffort': 'Model selection, current {model}, reasoning effort {effort}',
      'menu.aria': 'Model and reasoning effort',
      'menu.models': 'Switch model',
      'menu.switchTo': 'Switch model: {model}',
      'menu.back': 'Back to reasoning effort',
      'menu.reset': 'Reset to the provider default',
      'menu.retry': 'Retry',
      'menu.loading': 'Loading models…',
      'menu.emptyModels': 'No models available.',
      'menu.emptySearch': 'No matching models.',
      'menu.search': 'Search models',
      'menu.searchClear': 'Clear search',
      'menu.default': 'Default',
      'level.none': 'No reasoning levels',
      'level.noneHint': 'This model does not provide reasoning levels.',
      'level.single': 'This model provides one reasoning level: {level}.',
      'slider.aria': 'Reasoning effort',
      'slider.max': 'Highest level',
      'team.label': 'Agent teamwork',
      'team.infoLabel': 'About agent teamwork',
      'team.description': 'Coordinate multiple agents through a shared task board. Better for complex tasks, with correspondingly higher token costs.',
      'team.confirmTitle': 'Disable agent teamwork?',
      'team.confirmBody': 'Disabling stops shared task tools and team coordination instructions. It may affect cache reuse, increase later token usage, and affect collaboration on the current task.',
      'team.cancel': 'Cancel',
      'team.confirm': 'Disable',
      'team.failed': 'Could not confirm the setting was saved. Try again: {message}',
      'error.action': 'Could not change the selection: {message}',
      'error.load': 'Could not load models: {message}',
      'error.dismiss': 'Dismiss',
      'error.sessionInUse': 'This session is already in use, possibly by another running DSH instance (such as dsh web or the desktop app). Quit other running DSH instances and try again.',
      'provider.account': 'DeepSeek Account',
      'warning.group': '{name}: {message}',
    }

    const zh = {
      'trigger.loading': '正在加载模型…',
      'trigger.select': '选择模型',
      'trigger.aria': '模型选择，当前 {model}',
      'trigger.ariaEffort': '模型选择，当前 {model}，推理等级 {effort}',
      'menu.aria': '模型与推理等级',
      'menu.models': '切换模型',
      'menu.switchTo': '切换模型：{model}',
      'menu.back': '返回推理等级',
      'menu.reset': '恢复服务商默认等级',
      'menu.retry': '重试',
      'menu.loading': '正在加载模型…',
      'menu.emptyModels': '没有可用模型。',
      'menu.emptySearch': '没有匹配的模型。',
      'menu.search': '搜索模型',
      'menu.searchClear': '清除搜索',
      'menu.default': '默认',
      'level.none': '无推理等级',
      'level.noneHint': '当前模型未提供推理等级。',
      'level.single': '当前模型只有一个推理等级：{level}。',
      'slider.aria': '推理等级',
      'slider.max': '最高档',
      'team.label': '智能体团队协作',
      'team.infoLabel': '关于智能体团队协作',
      'team.description': '通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。',
      'team.confirmTitle': '确认停用智能体团队协作？',
      'team.confirmBody': '停用后将停止共享任务工具和团队协调指令，可能影响缓存复用、增加后续 token 消耗，并影响当前任务的协作效果。',
      'team.cancel': '取消',
      'team.confirm': '确认停用',
      'team.failed': '无法确认设置已保存，请重试：{message}',
      'error.action': '无法修改选择：{message}',
      'error.load': '无法加载模型：{message}',
      'error.dismiss': '关闭',
      'error.sessionInUse': '当前会话已被占用，可能是其他正在运行的 DSH 导致的（如其他 dsh web、桌面端），请退出其他正在运行的 DSH 后重试。',
      'provider.account': 'DeepSeek 账户',
      'warning.group': '{name}：{message}',
    }

    // ── Styles ──────────────────────────────────────────────────────────────
    const STYLE = `
.dsh-es-root { position: relative; min-width: 0; }

.dsh-es-trigger {
  anchor-name: var(--dsh-es-anchor);
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 360px;
  height: 28px;
  padding: 0 4px 0 8px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 400;
  cursor: pointer;
}

@media (hover: hover) {
  .dsh-es-trigger:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-es-trigger:focus-visible:not([data-selection-focus]) {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
}

.dsh-es-trigger:disabled {
  color: var(--dsw-alias-label-dimmed);
  cursor: default;
}

.dsh-es-trigger-label {
  display: var(--dsh-composer-model-text-display, block);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-es-trigger-effort {
  display: var(--dsh-composer-model-text-display, block);
  flex-shrink: 1000;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-caption);
}

.dsh-es-trigger-effort.is-max {
  background: linear-gradient(90deg, var(--dsw-static-blue-500), var(--dsw-static-violet-400));
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.dsh-es-trigger-icon {
  display: var(--dsh-composer-model-icon-display, none);
  flex: 0 0 auto;
}

.dsh-es-chevron {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-caption);
  transition: transform 120ms ease;
}

.dsh-es-chevron.is-open { transform: rotate(180deg); }

.dsh-es-badge {
  display: inline-block;
  vertical-align: baseline;
  flex: none;
  max-width: 76px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 4px;
  border-radius: 4px;
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  line-height: 15px;
}

.dsh-es-badge[data-tone='success'] { color: var(--dsw-alias-state-success-primary); }
.dsh-es-badge[data-tone='info'] { color: var(--dsw-alias-state-business-primary); }
.dsh-es-badge[data-tone='warn'], .dsh-es-badge[data-tone='warning'] { color: var(--dsw-alias-state-warn-label); }
.dsh-es-badge[data-tone='error'] { color: var(--dsw-alias-state-error-primary); }

.dsh-es-menu {
  box-sizing: border-box;
  position: fixed;
  position-anchor: var(--dsh-es-anchor);
  top: max(12px, var(--dsh-frame-overlay-top, 12px));
  left: 12px;
  right: anchor(right);
  bottom: calc(anchor(top) + 8px);
  align-self: safe end;
  justify-self: safe end;
  margin: 0;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  width: fit-content;
  height: fit-content;
  min-width: min(300px, calc(100vw - 24px));
  max-width: min(360px, calc(100vw - 24px));
  max-height: min(440px, calc(100dvh - 96px));
  overflow: hidden;
  padding: 4px;
  border: 0;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-specific-menu);
  -webkit-backdrop-filter: blur(40px) saturate(150%);
  backdrop-filter: blur(40px) saturate(150%);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-es-menu:focus { outline: none; }

.dsh-es-menu.is-effort-view { padding: 0; }

@supports not ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .dsh-es-menu { background: var(--dsw-alias-bg-layer-3); }
}

.dsh-es-effort {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
  overflow-x: hidden;
  overflow-y: auto;
}

.dsh-es-model-view {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.dsh-es-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  margin: 0;
  padding: 0 28px;
}

.dsh-es-header-icon {
  position: absolute;
  left: 10px;
  display: inline-flex;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-es-icon-button {
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 50%;
  corner-shape: round;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  outline: none;
}

.dsh-es-icon-button:hover:not(:disabled):not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-es-icon-button:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
.dsh-es-icon-button:disabled { color: var(--dsw-alias-label-dimmed); cursor: default; }
.dsh-es-icon-button.dsh-es-back { right: auto; left: 6px; }

.dsh-es-level {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 0;
  color: #2563eb;
  font-size: 14px;
  line-height: 1.25;
  font-weight: 700;
  text-align: center;
}

.dsh-es-level-small {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 20px;
}

.dsh-es-level.is-max {
  background: linear-gradient(90deg, var(--dsw-static-blue-500), var(--dsw-static-violet-400), var(--dsw-static-deepseek-500));
  background-size: 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  animation: dsh-es-level-flow 4s linear infinite;
}

.dsh-es-level.is-burst {
  animation: dsh-es-pop 420ms ease-out, dsh-es-level-flow 4s linear infinite;
}

.dsh-es-model-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  align-self: center;
  max-width: calc(100% - 20px);
  margin: 0 auto 14px;
  padding: 1px 6px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: rgb(107, 114, 128);
  font-size: 12.5px;
  line-height: 18px;
  cursor: pointer;
  outline: none;
}

.dsh-es-model-row:hover:not(:disabled):not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-es-model-row:focus-visible { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-es-model-row:disabled { color: var(--dsw-alias-label-dimmed); cursor: default; }

.dsh-es-model-row-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-es-model-row-chevron { flex: none; color: var(--dsw-alias-menu-icon); }

.dsh-es-badge.dsh-es-model-badge,
.dsh-es-badge.dsh-es-model-badge[data-tone] {
  padding: 0 5px;
  border-radius: 5px;
  background: rgb(239, 246, 255);
  color: rgb(37, 99, 235);
  font-size: 10px;
  line-height: 14px;
  font-weight: 500;
}

.dsh-es-slider-wrap {
  position: relative;
  margin: 0 0 14px;
  padding: 0;
}

.dsh-es-track {
  position: relative;
  height: 22px;
  border-radius: 999px;
  corner-shape: round;
  background: #EEF2F7;
  cursor: pointer;
  touch-action: none;
  outline: none;
}

/* Expand the pointer target to ~40px and include the thumb overhang. */
.dsh-es-track::before {
  content: '';
  position: absolute;
  inset: -9px -8px;
  border-radius: 999px;
  corner-shape: round;
}

.dsh-es-track:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
}

.dsh-es-track.is-disabled { cursor: default; opacity: 0.6; }

.dsh-es-track-clip {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  corner-shape: round;
  overflow: hidden;
  pointer-events: none;
}

.dsh-es-track-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: 999px;
  corner-shape: round;
  background: #2563eb;
  transition: width 140ms ease;
}

.dsh-es-track-fill.is-max {
  background: linear-gradient(90deg, var(--dsw-static-blue-500), var(--dsw-static-violet-600), var(--dsw-static-deepseek-500), var(--dsw-static-violet-400));
  background-size: 300% 100%;
  animation: dsh-es-flow 4s linear infinite;
  box-shadow: 0 0 12px color-mix(in srgb, var(--dsw-static-violet-400) 55%, transparent);
}

.dsh-es-dot {
  position: absolute;
  top: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  corner-shape: round;
  transform: translate(-50%, -50%);
  background: rgba(156, 163, 175, 0.75);
  pointer-events: none;
}

.dsh-es-dot.is-past {
  background: rgba(255, 255, 255, 0.55);
}

.dsh-es-dot.is-max {
  background: var(--dsw-static-neutral-00);
  opacity: 0.9;
  box-shadow: 0 0 4px var(--dsw-static-neutral-00);
}

.dsh-es-thumb {
  position: absolute;
  top: 50%;
  width: 20px;
  height: 20px;
  margin-left: -10px;
  margin-top: -10px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-static-neutral-00);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2), 0 0 0 1px var(--dsw-alias-border-l2);
  pointer-events: none;
}

.dsh-es-thumb.is-max {
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--dsw-static-violet-400) 35%, transparent),
    0 0 14px color-mix(in srgb, var(--dsw-static-violet-400) 60%, transparent);
  animation: dsh-es-thumb-pulse 2s ease-in-out infinite;
}

.dsh-es-thumb.is-burst {
  animation:
    dsh-es-thumb-pop 700ms ease-out,
    dsh-es-thumb-pulse 2s ease-in-out infinite;
}

.dsh-es-sparks {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  corner-shape: round;
  overflow: hidden;
  pointer-events: none;
}

.dsh-es-spark {
  position: absolute;
  left: var(--es-left);
  top: var(--es-top);
  width: var(--es-size);
  height: var(--es-size);
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-static-neutral-00);
  box-shadow: 0 0 6px var(--dsw-static-violet-400);
  opacity: 0;
  animation: dsh-es-twinkle 2.4s ease-in-out infinite;
  animation-delay: var(--es-delay);
}

.dsh-es-note {
  margin: 8px 0 4px;
  padding: 0 2px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}

.dsh-es-divider {
  height: 1px;
  margin: 0;
  background: var(--dsw-alias-border-l2);
}

.dsh-es-team {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 12px 0 0;
  padding: 0;
}

.dsh-es-team-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 24px;
}

.dsh-es-team-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  color: rgb(55, 65, 81);
  font-size: 13px;
  line-height: 18px;
}

.dsh-es-team-info {
  display: inline-flex;
  flex: none;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  outline: none;
}

.dsh-es-team-info:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  border-radius: 50%;
  corner-shape: round;
}

.dsh-es-team-description {
  margin: 0 0 2px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-switch {
  position: relative;
  flex: none;
  width: 38px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-bg-multi-select);
  cursor: pointer;
  outline: none;
  transition: background 160ms ease;
}

.dsh-es-switch.is-on { background: var(--dsw-alias-state-business-primary); }
.dsh-es-switch:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }
.dsh-es-switch:disabled { opacity: 0.5; cursor: default; }

.dsh-es-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-static-neutral-00);
  transition: transform 160ms ease;
}

.dsh-es-switch.is-on .dsh-es-switch-knob { transform: translateX(16px); }

.dsh-es-team-error {
  margin: 0 2px 2px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-confirm {
  margin: 4px 0 2px;
  padding: 8px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
}

.dsh-es-confirm-title {
  margin: 0 0 4px;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
}

.dsh-es-confirm-body {
  margin: 0 0 8px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.dsh-es-button {
  padding: 3px 9px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}

.dsh-es-button.is-primary {
  border-color: transparent;
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-static-neutral-00);
}

.dsh-es-button:disabled { opacity: 0.5; cursor: default; }

.dsh-es-models {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.dsh-es-search-row {
  position: relative;
  flex: none;
  margin: 2px 4px 3px;
}

.dsh-es-search {
  box-sizing: border-box;
  width: 100%;
  padding: 5px 28px 5px 7px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
  outline: none;
}

.dsh-es-search::placeholder { color: var(--dsw-alias-label-caption); }
.dsh-es-search:focus { border-color: var(--dsw-alias-border-l2); }
@media (pointer: coarse) { .dsh-es-search { font-size: 16px; } }

.dsh-es-search-clear {
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 50%;
  corner-shape: round;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}

.dsh-es-search-clear:hover:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }

.dsh-es-list {
  flex: 1 1 auto;
  min-height: 0;
  max-height: 320px;
  overflow-y: auto;
  overflow-x: hidden;
}

.dsh-es-group-title {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 4px 8px 2px;
  background: var(--dsw-alias-menu-group-header-fill);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-option {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 34px;
  padding: 5px 8px;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  text-align: left;
  cursor: pointer;
  outline: none;
}

.dsh-es-option:hover:not(:disabled):not([aria-disabled='true']),
.dsh-es-option:focus-visible,
.dsh-es-option.is-highlighted {
  background: var(--dsw-alias-interactive-bg-hover);
}

.dsh-es-option:disabled { color: var(--dsw-alias-label-dimmed); cursor: default; }

.dsh-es-option-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
}

.dsh-es-option-check {
  display: inline-flex;
  flex: none;
  color: var(--dsw-alias-label-primary);
}

.dsh-es-status {
  padding: 8px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}

.dsh-es-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 2px 4px;
  padding: 6px 7px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-interactive-bg-hover-danger);
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-error-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dsh-es-retry {
  flex: none;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.dsh-es-warning {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 2px 4px;
  padding: 5px 7px;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-state-warn-label);
  font-size: 11px;
  line-height: 16px;
}

.dsh-es-warning-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.dsh-es-spinner {
  display: inline-block;
  box-sizing: border-box;
  width: 12px;
  height: 12px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-state-business-primary);
  border-radius: 50%;
  corner-shape: round;
  animation: dsh-es-spin 800ms linear infinite;
}

.dsh-es-icon-button[aria-disabled='true'],
.dsh-es-model-row[aria-disabled='true'],
.dsh-es-option[aria-disabled='true'] {
  color: var(--dsw-alias-label-dimmed);
  cursor: default;
}

.dsh-es-switch[aria-disabled='true'],
.dsh-es-button[aria-disabled='true'],
.dsh-es-search-clear[aria-disabled='true'] {
  opacity: 0.5;
  cursor: default;
}

.dsh-es-confirm:focus { outline: none; }

.dsh-es-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes dsh-es-flow {
  from { background-position: 0% 50%; }
  to { background-position: 100% 50%; }
}

@keyframes dsh-es-level-flow {
  from { background-position: 0% 50%; }
  to { background-position: 200% 50%; }
}

@keyframes dsh-es-thumb-pulse {
  0%, 100% {
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--dsw-static-violet-400) 35%, transparent),
      0 0 10px color-mix(in srgb, var(--dsw-static-violet-400) 50%, transparent);
  }
  50% {
    box-shadow:
      0 0 0 4px color-mix(in srgb, var(--dsw-static-violet-400) 25%, transparent),
      0 0 20px color-mix(in srgb, var(--dsw-static-violet-400) 75%, transparent);
  }
}

@keyframes dsh-es-thumb-pop {
  0% { transform: scale(1); }
  35% { transform: scale(1.25); }
  100% { transform: scale(1); }
}

@keyframes dsh-es-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.4); }
  30% { opacity: 1; }
  60% { opacity: 0.35; }
  80% { opacity: 0.9; }
}

@keyframes dsh-es-pop {
  0% { transform: scale(1); }
  35% { transform: scale(1.08); }
  100% { transform: scale(1); }
}

@keyframes dsh-es-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-es-track-fill.is-max,
  .dsh-es-thumb.is-max,
  .dsh-es-thumb.is-burst,
  .dsh-es-level.is-max,
  .dsh-es-level.is-burst,
  .dsh-es-spinner {
    animation: none !important;
    transition: none !important;
  }
  .dsh-es-sparks { display: none; }
}
`

    // ── Helpers ─────────────────────────────────────────────────────────────
    function cls(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max)
    }

    function orderProviders(groups) {
      const rank = (id) => id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2
      return [...groups].sort((left, right) => rank(left.id) - rank(right.id))
    }

    function totalModels(groups) {
      return groups.reduce((sum, group) => sum + group.models.length, 0)
    }

    function subseqStart(name, query) {
      if (query === '') return 0
      const first = name.indexOf(query[0])
      if (first === -1) return -1
      let matched = 0
      for (let index = first; index < name.length && matched < query.length; index += 1) {
        if (name[index] === query[matched]) matched += 1
      }
      return matched === query.length ? first : -1
    }

    function filterGroups(groups, query) {
      const normalized = query.trim().toLowerCase()
      if (normalized === '') return groups
      return groups.map((group) => {
        const matched = []
        for (const model of group.models) {
          const name = model.name.toLowerCase()
          const start = subseqStart(name, normalized)
          if (start === -1) continue
          matched.push({ model, start, prefix: name.startsWith(normalized) ? 0 : 1 })
        }
        matched.sort((left, right) => left.prefix - right.prefix || left.start - right.start)
        return { ...group, models: matched.map(item => item.model) }
      }).filter(group => group.models.length > 0)
    }

    function effortChoices(reasoning, t) {
      if (reasoning === undefined) return []
      const choices = []
      const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
      if (reasoning.defaultEffort === undefined) {
        choices.push({ key: 'default', effort: undefined, label: t('menu.default') })
      }
      for (const effort of efforts) {
        choices.push({ key: `effort:${effort.id}`, effort: effort.id, label: effort.name })
      }
      return choices
    }

    function describeSelectionError(error, t) {
      if (error !== null && typeof error === 'object' && error.code === 'session/writer-held') {
        return t('error.sessionInUse')
      }
      const code = error !== null && typeof error === 'object' ? error.code : undefined
      const message = error !== null && typeof error === 'object' ? error.message : String(error)
      return t('error.action', { message: code === undefined ? message : `${code}: ${message}` })
    }

    function badgeText(resolveText, badge) {
      if (badge === undefined || badge === null) return undefined
      try {
        const text = resolveText !== undefined ? resolveText(badge.text) : badge.text
        return typeof text === 'string' && text.length > 0 ? text : undefined
      } catch {
        return undefined
      }
    }

    function isCoarsePointer() {
      try {
        return window.matchMedia('(pointer: coarse)').matches
      } catch {
        return false
      }
    }

    function iconProps(size, className) {
      return {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        className,
        'aria-hidden': true,
        focusable: 'false',
      }
    }

    // ── Inline SVG icons (no Harness Client runtime imports) ───────────────
    function IconModel({ size = 16, className } = {}) {
      return h('svg', iconProps(size, className),
        h('ellipse', { cx: 8, cy: 4.5, rx: 4.5, ry: 2, stroke: 'currentColor', strokeWidth: 1.1 }),
        h('path', {
          d: 'M3.5 4.5v7c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-7',
          stroke: 'currentColor',
          strokeWidth: 1.1,
        }),
        h('path', {
          d: 'M3.5 8c0 1.1 2 2 4.5 2s4.5-.9 4.5-2',
          stroke: 'currentColor',
          strokeWidth: 1.1,
        }))
    }

    function IconChevronDown({ size = 12, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', { d: 'm3.5 6 4.5 4.5L12.5 6', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function IconChevronRight({ size = 12, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', { d: 'm6 3.5 4.5 4.5L6 12.5', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function IconChevronLeft({ size = 14, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', { d: 'M10 3.5 5.5 8 10 12.5', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function IconReset({ size = 14, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', {
          d: 'M3 8a5 5 0 1 0 1.45-3.5',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M3.2 6.6V3.2h3.4',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }))
    }

    function IconCheck({ size = 14, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', {
          d: 'm3.5 8.2 2.8 2.8 6.2-6.2',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }))
    }

    function IconInfo({ size = 12, className } = {}) {
      return h('svg', iconProps(size, className),
        h('circle', { cx: 8, cy: 8, r: 5.5, stroke: 'currentColor', strokeWidth: 1.1 }),
        h('path', { d: 'M8 7.2v4', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }),
        h('circle', { cx: 8, cy: 5.1, r: 0.7, fill: 'currentColor' }))
    }

    function IconClose({ size = 12, className } = {}) {
      return h('svg', iconProps(size, className),
        h('path', {
          d: 'm4 4 8 8M12 4l-8 8',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
        }))
    }

    function Spinner({ className } = {}) {
      return h('span', { className: cls('dsh-es-spinner', className), 'aria-hidden': true })
    }

    // ── Constants ───────────────────────────────────────────────────────────
    const SPARKS = [
      { left: '14%', top: '18%', delay: '0ms', size: 3 },
      { left: '31%', top: '62%', delay: '420ms', size: 2 },
      { left: '48%', top: '24%', delay: '180ms', size: 3 },
      { left: '63%', top: '68%', delay: '640ms', size: 2 },
      { left: '79%', top: '30%', delay: '260ms', size: 3 },
      { left: '90%', top: '58%', delay: '760ms', size: 2 },
    ]

    const EMPTY_STATE = {
      current: null,
      routable: null,
      groups: [],
      failures: [],
      status: 'idle',
      pending: null,
      error: null,
    }

    const EMPTY_SOURCE = {
      getSnapshot: () => EMPTY_STATE,
      subscribe: () => () => {},
    }

    // ── Components ──────────────────────────────────────────────────────────
    function TeamRow({
      teamAvailable, setTeamMode, locked, sessionId, useSession, useSessions, useProjection, t,
    }) {
      const safeUseSession = typeof useSession === 'function' ? useSession : undefined
      const safeUseSessions = typeof useSessions === 'function' ? useSessions : undefined
      const safeUseProjection = typeof useProjection === 'function' ? useProjection : undefined
      const addressedChild = safeUseSession !== undefined
        ? safeUseSession(snapshot => snapshot.subagent !== null)
        : false
      const listedChild = safeUseSessions !== undefined
        ? safeUseSessions(state => state.byId[sessionId]?.origin === 'subagent')
        : false
      const mode = safeUseProjection !== undefined ? safeUseProjection('agentTeam') : undefined
      const modelSelection = safeUseProjection !== undefined ? safeUseProjection('modelSelection') : undefined
      const [pending, setPending] = useState(false)
      const [confirming, setConfirming] = useState(false)
      const [showDescription, setShowDescription] = useState(false)
      const [error, setError] = useState(null)
      const descId = useId().replaceAll(':', '')
      const switchRef = useRef(null)
      const confirmRef = useRef(null)
      const wasConfirming = useRef(false)
      const enabled = mode !== undefined && mode.enabled === true

      useEffect(() => {
        if (!enabled) setConfirming(false)
      }, [enabled])

      useEffect(() => {
        if (confirming) {
          confirmRef.current?.focus()
        } else if (wasConfirming.current) {
          switchRef.current?.focus()
        }
        wasConfirming.current = confirming
      }, [confirming])

      if (!teamAvailable || mode === undefined || addressedChild || listedChild) return null

      const save = (next) => {
        if (pending) return
        setPending(true)
        setError(null)
        Promise.resolve()
          .then(() => setTeamMode(next))
          .then((failure) => {
            if (typeof failure === 'string' && failure.length > 0) {
              setError(t('team.failed', { message: failure }))
            } else {
              setConfirming(false)
            }
          }, (failure) => {
            setError(t('team.failed', { message: failure instanceof Error ? failure.message : String(failure) }))
          })
          .finally(() => { setPending(false) })
      }

      const toggle = () => {
        if (pending || locked || modelSelection === undefined) return
        if (!enabled) {
          save(true)
          return
        }
        if (modelSelection !== undefined && modelSelection.lastUsed !== null) {
          setConfirming(true)
          return
        }
        save(false)
      }

      const row = h('div', { className: 'dsh-es-team-row' }, [
        h('span', { className: 'dsh-es-team-label' }, [
          h('span', null, t('team.label')),
          h('button', {
            type: 'button',
            className: 'dsh-es-team-info',
            title: t('team.description'),
            'aria-label': t('team.infoLabel'),
            'aria-expanded': showDescription,
            onClick: () => { setShowDescription(value => !value) },
          }, h(IconInfo, { size: 12 })),
        ]),
        h('button', {
          ref: switchRef,
          type: 'button',
          role: 'switch',
          'aria-checked': enabled,
          'aria-label': t('team.label'),
          'aria-describedby': descId,
          className: cls('dsh-es-switch', enabled && 'is-on'),
          'aria-disabled': locked || pending || modelSelection === undefined ? 'true' : undefined,
          onClick: toggle,
        }, h('span', { className: 'dsh-es-switch-knob' })),
        h('span', { id: descId, className: 'dsh-es-sr' }, t('team.description')),
      ])

      const confirm = confirming ? h('div', {
        ref: confirmRef,
        className: 'dsh-es-confirm',
        role: 'group',
        tabIndex: -1,
        'aria-label': t('team.confirmTitle'),
        onKeyDown: (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            if (!pending) setConfirming(false)
          }
        },
      }, [
        h('p', { className: 'dsh-es-confirm-title' }, t('team.confirmTitle')),
        h('p', { className: 'dsh-es-confirm-body' }, t('team.confirmBody')),
        h('div', { className: 'dsh-es-confirm-actions' }, [
          h('button', {
            type: 'button',
            className: 'dsh-es-button',
            'aria-disabled': pending ? 'true' : undefined,
            onClick: () => { if (!pending) setConfirming(false) },
          }, t('team.cancel')),
          h('button', {
            type: 'button',
            className: cls('dsh-es-button', 'is-primary'),
            'aria-disabled': pending ? 'true' : undefined,
            onClick: () => { if (!pending) save(false) },
          }, t('team.confirm')),
        ]),
      ]) : null

      return h(React.Fragment, null, [
        h('div', { className: 'dsh-es-divider' }),
        h('div', { className: 'dsh-es-team' }, [
          row,
          showDescription ? h('p', { className: 'dsh-es-team-description' }, t('team.description')) : null,
          error !== null ? h('div', { className: 'dsh-es-team-error', role: 'alert' }, error) : null,
          confirm,
        ]),
      ])
    }

    function ModelPanel({
      groups, state, current, query, setQuery, searchRef, menuRef, load, onChoose,
      t, resolveText, busy, locked,
    }) {
      const total = totalModels(groups)
      const showSearch = total > 4
      const filteredGroups = useMemo(
        () => showSearch ? filterGroups(groups, query) : groups,
        [groups, query, showSearch],
      )
      const listRef = useRef(null)
      const listId = useId().replaceAll(':', '')
      const currentKey = current === null || current === undefined ? undefined : `${current.provider}/${current.model}`

      const flatModels = filteredGroups.flatMap(group => group.models.map(model => ({ group, model })))
      const selectedIndex = currentKey === undefined
        ? -1
        : flatModels.findIndex(item => `${item.group.id}/${item.model.id}` === currentKey)
      const [highlighted, setHighlighted] = useState(selectedIndex >= 0 ? selectedIndex : 0)
      const activeHighlight = flatModels.length === 0 ? -1 : clamp(highlighted, 0, flatModels.length - 1)
      const rowId = (index) => `${listId}-model-${index}`

      // The search field only exists while the catalog is large; drop a stale
      // query instead of leaving a filtered list with no way to clear it.
      useEffect(() => {
        if (!showSearch && query !== '') setQuery('')
      }, [showSearch, query, setQuery])

      const rowElements = () => {
        const list = listRef.current
        if (list === null || list === undefined) return []
        return Array.from(list.querySelectorAll('[role="radio"]'))
          .filter(node => !node.disabled && node.getAttribute('aria-disabled') !== 'true')
      }

      const focusInitial = () => {
        setHighlighted(selectedIndex >= 0 ? selectedIndex : 0)
        if (showSearch && !isCoarsePointer()) {
          searchRef.current?.focus()
          return
        }
        const rows = rowElements()
        if (rows.length === 0) {
          menuRef.current?.focus()
          return
        }
        const target = selectedIndex >= 0 ? rows[selectedIndex] : rows[0]
        ;(target ?? rows[0])?.focus()
      }

      useEffect(() => {
        focusInitial()
        // Initial focus only; later renders must not steal focus.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])

      useEffect(() => {
        if (groups.length === 0) return
        const active = document.activeElement
        if (active !== document.body && active !== menuRef.current) return
        focusInitial()
        // Recover focus when the catalog arrives after the panel opened.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [groups.length, showSearch])

      useEffect(() => {
        if (showSearch) return
        if (document.activeElement !== document.body && document.activeElement !== null) return
        focusInitial()
        // The search field disappeared while it held focus.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [showSearch])

      useEffect(() => {
        if (!showSearch || activeHighlight < 0) return
        const rows = listRef.current?.querySelectorAll('[role="radio"]')
        rows?.[activeHighlight]?.scrollIntoView({ block: 'nearest' })
      }, [activeHighlight, showSearch])

      const chooseHighlighted = () => {
        if (busy || locked || activeHighlight < 0) return
        const item = flatModels[activeHighlight]
        if (item !== undefined) onChoose(item.group, item.model)
      }

      const onKeyDown = (event) => {
        if (event.key === 'Tab') {
          if (event.shiftKey) return
          if (event.target === searchRef.current) {
            event.preventDefault()
            event.stopPropagation()
            chooseHighlighted()
            return
          }
          if (event.target instanceof HTMLElement && event.target.getAttribute('role') === 'radio') {
            event.preventDefault()
            event.stopPropagation()
            event.target.click()
          }
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        if (event.target === searchRef.current) return
        const rows = rowElements()
        if (rows.length === 0) return
        event.preventDefault()
        event.stopPropagation()
        const active = rows.indexOf(document.activeElement)
        const direction = event.key === 'ArrowDown' ? 1 : -1
        const next = active === -1
          ? (direction > 0 ? 0 : rows.length - 1)
          : (active + direction + rows.length) % rows.length
        rows[next]?.focus()
      }

      const onSearchKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          if (flatModels.length === 0) return
          event.preventDefault()
          event.stopPropagation()
          const direction = event.key === 'ArrowDown' ? 1 : -1
          setHighlighted(currentHighlight => (currentHighlight + direction + flatModels.length) % flatModels.length)
          return
        }
        if (event.key === 'Enter') {
          event.preventDefault()
          event.stopPropagation()
          chooseHighlighted()
        }
      }

      const changeQuery = (next) => {
        setQuery(next)
        setHighlighted(0)
      }

      const searchRow = showSearch ? h('div', { className: 'dsh-es-search-row' }, [
        h('input', {
          ref: searchRef,
          type: 'text',
          role: 'searchbox',
          className: 'dsh-es-search',
          placeholder: t('menu.search'),
          'aria-label': t('menu.search'),
          'aria-controls': listId,
          'aria-activedescendant': activeHighlight >= 0 ? rowId(activeHighlight) : undefined,
          value: query,
          readOnly: busy,
          onChange: (event) => { changeQuery(event.target.value) },
          onKeyDown: onSearchKeyDown,
        }),
        query !== '' ? h('button', {
          type: 'button',
          className: 'dsh-es-search-clear',
          'aria-label': t('menu.searchClear'),
          'aria-disabled': busy ? 'true' : undefined,
          onClick: () => {
            if (busy) return
            changeQuery('')
            searchRef.current?.focus()
          },
        }, h(IconClose, { size: 12 })) : null,
      ]) : null

      const failures = Array.isArray(state.failures) ? state.failures : []
      const warnings = failures.length === 0 ? null : h('div', null, failures.map(failure => h('div', {
        key: failure.id,
        className: 'dsh-es-warning',
        role: 'status',
      }, [
        h('span', { className: 'dsh-es-warning-text' }, t('warning.group', {
          name: failure.id === 'deepseek-account' ? t('provider.account') : failure.name,
          message: failure.message,
        })),
        h('button', { type: 'button', className: 'dsh-es-retry', onClick: () => { load() } }, t('menu.retry')),
      ])))

      let rowCursor = 0
      const list = h('div', {
        ref: listRef,
        id: listId,
        className: 'dsh-es-list',
        role: 'radiogroup',
        'aria-label': t('menu.models'),
        onClick: (event) => {
          if (event.target === event.currentTarget) menuRef.current?.focus()
        },
      }, filteredGroups.map(group => h('div', { key: group.id }, [
        h('div', { className: 'dsh-es-group-title', role: 'presentation' },
          group.id === 'deepseek-account' ? t('provider.account') : group.name),
        ...group.models.map((model) => {
          const index = rowCursor
          rowCursor += 1
          const selected = currentKey !== undefined && `${group.id}/${model.id}` === currentKey
          const pending = state.pending !== null && state.pending.provider === group.id && state.pending.model === model.id
          const badge = badgeText(resolveText, model.badge)
          const isHighlighted = showSearch && index === activeHighlight
          return h('button', {
            key: model.id,
            id: rowId(index),
            type: 'button',
            role: 'radio',
            'aria-checked': selected,
            tabIndex: showSearch ? -1 : 0,
            className: cls('dsh-es-option', isHighlighted && 'is-highlighted'),
            title: model.name,
            'aria-disabled': busy || locked ? 'true' : undefined,
            onFocus: () => { setHighlighted(index) },
            onClick: () => {
              if (busy || locked) return
              onChoose(group, model)
            },
          }, [
            h('span', { className: 'dsh-es-option-name' }, model.name),
            badge !== undefined ? h('span', {
              className: 'dsh-es-badge',
              'data-tone': model.badge?.tone,
            }, badge) : null,
            h('span', { className: 'dsh-es-option-check' },
              pending ? h(Spinner) : selected ? h(IconCheck, { size: 14 }) : null),
          ])
        }),
      ])))

      const loading = state.status === 'loading'
      const empty = state.status === 'ready' && groups.length === 0
      const noMatch = groups.length > 0 && filteredGroups.length === 0
      const showList = groups.length > 0 && filteredGroups.length > 0

      return h('div', { className: 'dsh-es-models', onKeyDown }, [
        searchRow,
        loading ? h('div', { className: 'dsh-es-status', role: 'status' }, t('menu.loading')) : null,
        warnings,
        empty ? h('div', { className: 'dsh-es-status', role: 'status' }, t('menu.emptyModels')) : null,
        noMatch ? h('div', { className: 'dsh-es-status', role: 'status' }, t('menu.emptySearch')) : null,
        showList ? list : null,
      ])
    }

    function EffortPanel({
      reasoning, choices, storeIndex, currentModel, locked, busy, sliderRef, modelRowRef,
      canReset, onSelectEffort, onOpenModels, onReset, teamAvailable, setTeamMode,
      sessionId, useSession, useSessions, useProjection, t, resolveText,
    }) {
      const [draft, setDraft] = useState(null)
      const [burst, setBurst] = useState(false)
      const previousIndex = useRef(null)
      const dragging = useRef(false)
      const selecting = useRef(false)
      const maxHintId = useId().replaceAll(':', '')
      const controlsDisabled = locked || busy
      const sliderDisabled = locked
      const maxIndex = Math.max(0, choices.length - 1)
      const index = clamp(draft === null ? storeIndex : draft, 0, maxIndex)
      const currentChoice = choices[index]
      const isMax = choices.length > 1 && index === maxIndex && currentChoice !== undefined && currentChoice.effort !== undefined

      const label = currentModel === undefined
        ? t('trigger.select')
        : reasoning === undefined || choices.length === 0
          ? t('level.none')
          : currentChoice?.label ?? t('level.none')

      const note = currentModel === undefined
        ? null
        : reasoning === undefined || choices.length === 0
          ? t('level.noneHint')
          : choices.length === 1
            ? t('level.single', { level: choices[0].label })
            : null

      useEffect(() => {
        if (draft !== null && storeIndex === draft) setDraft(null)
      }, [storeIndex, draft])

      useEffect(() => {
        const previous = previousIndex.current
        previousIndex.current = index
        if (previous === null) return
        if (!isMax || previous >= index) return
        setBurst(true)
        const timer = setTimeout(() => { setBurst(false) }, 900)
        return () => { clearTimeout(timer) }
      }, [index, isMax])

      useEffect(() => {
        if (!isMax) setBurst(false)
      }, [isMax])

      const submitChoice = (target) => {
        if (target === undefined) return
        selecting.current = true
        Promise.resolve()
          .then(() => onSelectEffort(target))
          .then((ok) => {
            if (!ok) setDraft(null)
          }, () => { setDraft(null) })
          .finally(() => { selecting.current = false })
      }

      // Coalesce pointer/keyboard stepping into one trailing selection. The
      // draft previews immediately; the commit waits for any in-flight
      // selection so holding an arrow key advances smoothly instead of one
      // network round-trip per level.
      useEffect(() => {
        if (dragging.current || locked || busy || selecting.current) return
        if (draft === null || draft === storeIndex) return
        const target = draft
        const timer = setTimeout(() => { submitChoice(choices[target]) }, 160)
        return () => { clearTimeout(timer) }
      }, [locked, busy, draft, storeIndex, choices, onSelectEffort])

      const indexFromX = (clientX) => {
        const track = sliderRef.current
        if (track === null || track === undefined) return index
        const rect = track.getBoundingClientRect()
        const usable = Math.max(1, rect.width - 22)
        const offset = clamp(clientX - rect.left - 11, 0, usable)
        return Math.round((offset / usable) * maxIndex)
      }

      const onPointerDown = (event) => {
        if (sliderDisabled || choices.length < 2) return
        if (event.button !== 0 || event.isPrimary === false) return
        event.preventDefault()
        dragging.current = true
        try { event.currentTarget.setPointerCapture?.(event.pointerId) } catch { /* synthetic or inactive pointer */ }
        event.currentTarget.focus()
        setDraft(indexFromX(event.clientX))
      }

      const onPointerMove = (event) => {
        if (!dragging.current || sliderDisabled) return
        setDraft(indexFromX(event.clientX))
      }

      const onPointerUp = (event) => {
        if (!dragging.current) return
        dragging.current = false
        const next = indexFromX(event.clientX)
        try {
          if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture?.(event.pointerId)
          }
        } catch { /* synthetic or inactive pointer */ }
        if (next === storeIndex) {
          setDraft(null)
          return
        }
        setDraft(next)
        if (!busy && !selecting.current) submitChoice(choices[next])
      }

      const onPointerCancel = () => {
        dragging.current = false
        setDraft(null)
      }

      const onSliderKeyDown = (event) => {
        if (sliderDisabled) return
        let next
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(maxIndex, index + 1)
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(0, index - 1)
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = maxIndex
        else return
        event.preventDefault()
        event.stopPropagation()
        if (next !== index) setDraft(next)
      }

      const header = h('div', { className: 'dsh-es-header' }, [
        h('span', {
          className: cls('dsh-es-level', isMax && 'is-max', burst && 'is-burst'),
          title: label,
        }, label),
        canReset ? h('button', {
          type: 'button',
          className: 'dsh-es-icon-button',
          'aria-label': t('menu.reset'),
          title: t('menu.reset'),
          'aria-disabled': controlsDisabled ? 'true' : undefined,
          onClick: () => {
            setDraft(null)
            onReset()
          },
        }, h(IconReset, { size: 14 })) : null,
      ])

      const badge = currentModel === undefined ? undefined : badgeText(resolveText, currentModel.badge)
      const modelRow = h('button', {
        ref: modelRowRef,
        type: 'button',
        className: 'dsh-es-model-row',
        title: currentModel === undefined ? t('trigger.select') : currentModel.name,
        'aria-label': t('menu.switchTo', { model: currentModel === undefined ? t('trigger.select') : currentModel.name }),
        'aria-disabled': controlsDisabled ? 'true' : undefined,
        onClick: onOpenModels,
      }, [
        h('span', { className: 'dsh-es-model-row-name' }, currentModel === undefined ? t('trigger.select') : currentModel.name),
        badge !== undefined ? h('span', {
          className: 'dsh-es-badge dsh-es-model-badge',
          'data-tone': currentModel?.badge?.tone,
        }, badge) : null,
        h(IconChevronRight, { size: 12, className: 'dsh-es-model-row-chevron' }),
      ])

      const ratio = choices.length > 1 ? index / (choices.length - 1) : 0
      const position = `calc(11px + (100% - 22px) * ${ratio})`
      const dots = choices.map((choice, dotIndex) => {
        if (dotIndex === index) return null
        const dotRatio = choices.length > 1 ? dotIndex / (choices.length - 1) : 0
        return h('span', {
          key: choice.key,
          className: cls('dsh-es-dot', dotIndex <= index && 'is-past', isMax && 'is-max'),
          style: { left: `calc(11px + (100% - 22px) * ${dotRatio})` },
        })
      })
      const sparks = isMax ? h('div', { className: 'dsh-es-sparks', 'aria-hidden': true },
        SPARKS.map((spark, sparkIndex) => h('span', {
          key: sparkIndex,
          className: 'dsh-es-spark',
          style: {
            '--es-left': spark.left,
            '--es-top': spark.top,
            '--es-size': `${spark.size}px`,
            '--es-delay': spark.delay,
          },
        }))) : null
      const slider = choices.length >= 2 ? h('div', { className: 'dsh-es-slider-wrap' }, [
        h('div', {
          ref: sliderRef,
          className: cls('dsh-es-track', isMax && 'is-max', sliderDisabled && 'is-disabled'),
          role: 'slider',
          tabIndex: sliderDisabled ? -1 : 0,
          'aria-valuemin': 0,
          'aria-valuemax': maxIndex,
          'aria-valuenow': index,
          'aria-valuetext': label,
          'aria-label': t('slider.aria'),
          'aria-disabled': sliderDisabled ? 'true' : undefined,
          'aria-busy': busy ? 'true' : undefined,
          'aria-describedby': isMax ? maxHintId : undefined,
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel,
          onLostPointerCapture: onPointerCancel,
          onKeyDown: onSliderKeyDown,
        }, [
          h('div', { className: 'dsh-es-track-clip', 'aria-hidden': true }, [
            h('div', {
              className: cls('dsh-es-track-fill', isMax && 'is-max'),
              style: { width: `calc(21px + (100% - 22px) * ${ratio})` },
            }),
            sparks,
          ]),
          ...dots,
          h('div', { className: cls('dsh-es-thumb', isMax && 'is-max', burst && 'is-burst'), style: { left: position } }),
        ]),
        isMax ? h('span', { id: maxHintId, className: 'dsh-es-sr' }, t('slider.max')) : null,
      ]) : null

      return h('div', { className: 'dsh-es-effort' }, [
        header,
        modelRow,
        note !== null ? h('p', { className: 'dsh-es-note' }, note) : null,
        slider,
        h(TeamRow, {
          teamAvailable,
          setTeamMode,
          locked: locked || busy,
          sessionId,
          useSession,
          useSessions,
          useProjection,
          t,
        }),
      ])
    }

    function EffortSliderSeat(props) {
      const {
        locked, available, store, load, select, resolveText, teamAvailable, setTeamMode,
        sessionId, useSession, useSessions, useProjection, t,
      } = props

      const source = store === null || store === undefined ? EMPTY_SOURCE : store
      const state = useSyncExternalStore(
        listener => source.subscribe(listener),
        () => source.getSnapshot(),
      )
      const translate = typeof t === 'function' ? t : (key) => key
      const safeLoad = typeof load === 'function' ? load : () => {}
      const safeSelect = typeof select === 'function' ? select : () => Promise.resolve(undefined)
      const safeSetTeamMode = typeof setTeamMode === 'function' ? setTeamMode : () => Promise.resolve('unavailable')
      const safeResolveText = typeof resolveText === 'function'
        ? resolveText
        : (text) => (typeof text === 'string' ? text : '')
      const [open, setOpen] = useState(false)
      const [view, setView] = useState('effort')
      const [query, setQuery] = useState('')
      const [actionError, setActionError] = useState(null)
      const [selectionFocus, setSelectionFocus] = useState(false)
      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const menuRef = useRef(null)
      const searchRef = useRef(null)
      const sliderRef = useRef(null)
      const modelRowRef = useRef(null)
      const selectingRef = useRef(false)
      const suppressBlur = useRef(false)
      const focusModelRow = useRef(false)
      const id = useId().replaceAll(':', '')
      const menuId = `${id}-menu`
      const anchorStyle = { '--dsh-es-anchor': `--dsh-es-${id}` }

      const groups = useMemo(() => orderProviders(Array.isArray(state.groups) ? state.groups : []), [state.groups])
      const currentGroup = state.current === null
        ? undefined
        : groups.find(group => group.id === state.current.provider)
      const currentModel = currentGroup === undefined
        ? undefined
        : currentGroup.models.find(model => model.id === state.current.model)
      const reasoning = currentModel?.reasoning
      const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort
      const choices = useMemo(() => effortChoices(reasoning, t), [reasoning, t])
      const storeIndex = choices.length === 0
        ? 0
        : Math.max(0, choices.findIndex(choice => choice.effort === effectiveEffort))
      const busy = state.pending !== null || state.status === 'selecting'
      const waiting = currentModel === undefined && (state.status === 'loading' || state.status === 'idle')

      const effortLabel = currentModel === undefined
        ? undefined
        : reasoning === undefined
          ? state.retainedEffort
          : effectiveEffort === undefined
            ? translate('menu.default')
            : reasoning.efforts?.find?.(effort => effort.id === effectiveEffort)?.name ?? effectiveEffort

      const storeIsMax = choices.length > 1
        && storeIndex === choices.length - 1
        && choices[storeIndex]?.effort !== undefined

      const defaultChoice = reasoning === undefined
        ? undefined
        : reasoning.defaultEffort !== undefined
          ? choices.find(choice => choice.effort === reasoning.defaultEffort)
          : choices.find(choice => choice.effort === undefined)
      const canReset = defaultChoice !== undefined && defaultChoice.effort !== effectiveEffort

      const triggerModel = waiting
        ? translate('trigger.loading')
        : currentModel?.name ?? translate('trigger.select')
      const triggerTitle = effortLabel === undefined ? triggerModel : `${triggerModel} · ${effortLabel}`
      const triggerAria = waiting
        ? translate('trigger.loading')
        : currentModel === undefined
          ? translate('trigger.select')
          : effortLabel === undefined
            ? translate('trigger.aria', { model: currentModel.name })
            : translate('trigger.ariaEffort', { model: currentModel.name, effort: effortLabel })

      const applySelection = (selection) => {
        if (selectingRef.current) return Promise.resolve(false)
        selectingRef.current = true
        setActionError(null)
        return Promise.resolve()
          .then(() => safeSelect(selection))
          .then((result) => {
            if (result === undefined) return false
            if (result.ok) {
              setActionError(null)
              return true
            }
            setActionError(describeSelectionError(result.error, t))
            return false
          }, (error) => {
            setActionError(translate('error.action', { message: error instanceof Error ? error.message : String(error) }))
            return false
          })
          .finally(() => { selectingRef.current = false })
      }

      const selectEffort = (choice) => {
        if (locked || busy || state.current === null || choice === undefined) return Promise.resolve(false)
        if (choice.effort === effectiveEffort) return Promise.resolve(true)
        const selection = {
          provider: state.current.provider,
          model: state.current.model,
          ...choice.effort === undefined ? {} : { reasoningEffort: choice.effort },
        }
        return applySelection(selection)
      }

      const openModels = () => {
        if (locked || busy) return
        setQuery('')
        setView('models')
      }

      const resetEffort = () => {
        if (defaultChoice !== undefined) void selectEffort(defaultChoice)
      }

      const close = (restoreFocus) => {
        setOpen(false)
        setView('effort')
        setQuery('')
        setActionError(null)
        if (restoreFocus === true) {
          queueMicrotask(() => { triggerRef.current?.focus() })
        }
      }

      const show = () => {
        setSelectionFocus(false)
        setActionError(null)
        setQuery('')
        setView(currentModel === undefined ? 'models' : 'effort')
        setOpen(true)
        safeLoad()
      }

      const chooseModel = (group, model) => {
        if (locked || busy) return
        if (state.current !== null && state.current.provider === group.id && state.current.model === model.id) {
          setSelectionFocus(true)
          close(true)
          return
        }
        void applySelection({ provider: group.id, model: model.id }).then((ok) => {
          if (!ok) return
          setSelectionFocus(true)
          close(true)
        })
      }

      const onRootKeyDown = (event) => {
        if (event.key === 'Tab' && event.shiftKey && view === 'models') {
          event.preventDefault()
          if (currentModel !== undefined) {
            setQuery('')
            focusModelRow.current = true
            setView('effort')
          } else {
            close(true)
          }
          return
        }
        if (event.key !== 'Escape') return
        event.preventDefault()
        if (view === 'models' && currentModel !== undefined) {
          setQuery('')
          focusModelRow.current = true
          setView('effort')
          return
        }
        close(true)
      }

      const onRootBlur = (event) => {
        if (!open) return
        if (suppressBlur.current) return
        const next = event.relatedTarget
        if (next instanceof Node && (
          rootRef.current?.contains(next) === true
          || menuRef.current?.contains(next) === true
        )) return
        close(false)
      }

      useEffect(() => {
        if (!open) return
        const onOutsideDown = (event) => {
          if (rootRef.current?.contains(event.target) === true) return
          if (menuRef.current?.contains(event.target) === true) return
          close(false)
        }
        document.addEventListener('mousedown', onOutsideDown)
        return () => { document.removeEventListener('mousedown', onOutsideDown) }
      }, [open])

      useEffect(() => {
        if (!open) return
        if (view !== 'effort') return
        const frame = requestAnimationFrame(() => {
          if (focusModelRow.current) {
            focusModelRow.current = false
            if (modelRowRef.current !== null && modelRowRef.current !== undefined) {
              modelRowRef.current.focus()
              return
            }
          }
          if (sliderRef.current !== null && sliderRef.current !== undefined) sliderRef.current.focus()
          else menuRef.current?.focus()
        })
        return () => { cancelAnimationFrame(frame) }
      }, [open, view])

      useEffect(() => {
        if (locked && open) close(false)
      }, [locked, open])

      if (!available) return null

      const triggerBadge = currentModel === undefined ? undefined : badgeText(safeResolveText, currentModel.badge)
      const trigger = h('button', {
        ref: triggerRef,
        type: 'button',
        className: 'dsh-es-trigger',
        style: anchorStyle,
        'aria-label': triggerAria,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': open ? menuId : undefined,
        'aria-busy': busy ? 'true' : undefined,
        title: triggerTitle,
        'data-selection-focus': selectionFocus ? '' : undefined,
        disabled: locked,
        onBlur: () => { setSelectionFocus(false) },
        onClick: () => { if (open) close(true); else show() },
      }, [
        h(IconModel, { size: 16, className: 'dsh-es-trigger-icon' }),
        h('span', { className: 'dsh-es-trigger-label' }, [
          triggerBadge !== undefined ? h('span', {
            className: 'dsh-es-badge',
            'data-tone': currentModel?.badge?.tone,
          }, triggerBadge) : null,
          h('span', null, triggerModel),
        ]),
        effortLabel !== undefined ? h('span', {
          className: cls('dsh-es-trigger-effort', storeIsMax && 'is-max'),
        }, effortLabel) : null,
        busy ? h(Spinner) : h(IconChevronDown, { size: 12, className: cls('dsh-es-chevron', open && 'is-open') }),
      ])

      const errorText = actionError ?? (state.error === null || state.error === undefined
        ? null
        : translate('error.load', { message: state.error }))
      const retryable = errorText !== null && actionError === null
      const errorStrip = errorText === null ? null : h('div', { className: 'dsh-es-error', role: 'alert' }, [
        h('span', { className: 'dsh-es-error-text' }, errorText),
        h('button', {
          type: 'button',
          className: 'dsh-es-retry',
          onClick: () => {
            if (retryable) safeLoad()
            else setActionError(null)
          },
        }, retryable ? translate('menu.retry') : translate('error.dismiss')),
      ])

      const dialogLabel = effortLabel === undefined ? translate('menu.aria') : `${translate('menu.aria')}: ${effortLabel}`
      const card = open ? createPortal(h('div', {
        ref: menuRef,
        id: menuId,
        className: cls('dsh-es-menu', view === 'effort' && 'is-effort-view'),
        style: anchorStyle,
        role: 'dialog',
        'aria-label': dialogLabel,
        'aria-busy': busy || state.status === 'loading' ? 'true' : undefined,
        tabIndex: -1,
        onMouseDown: (event) => {
          suppressBlur.current = true
          const clear = () => {
            suppressBlur.current = false
            document.removeEventListener('mouseup', clear, true)
          }
          document.addEventListener('mouseup', clear, true)
          const target = event.target
          if (!(target instanceof Element)) return
          if (target.closest('button, input, [role="slider"], [role="switch"]') !== null) return
          // Keep the current control focused when the user clicks card chrome;
          // otherwise the focus loss would close the card through onBlur.
          if (target.closest('.dsh-es-list') === target) return
          event.preventDefault()
        },
      }, [
        errorStrip,
        view === 'effort' ? h(EffortPanel, {
          reasoning,
          choices,
          storeIndex,
          currentModel,
          locked,
          busy,
          sliderRef,
          modelRowRef,
          canReset,
          onSelectEffort: selectEffort,
          onOpenModels: openModels,
          onReset: resetEffort,
          teamAvailable,
          setTeamMode: safeSetTeamMode,
          sessionId,
          useSession,
          useSessions,
          useProjection,
          t: translate,
          resolveText: safeResolveText,
        }) : h('div', { className: 'dsh-es-model-view' }, [
          h('div', { className: 'dsh-es-header' }, [
            currentModel === undefined
              ? h('span', { className: 'dsh-es-header-icon', 'aria-hidden': true }, h(IconModel, { size: 14 }))
              : h('button', {
                type: 'button',
                className: 'dsh-es-icon-button dsh-es-back',
                'aria-label': translate('menu.back'),
                title: translate('menu.back'),
                'aria-disabled': busy ? 'true' : undefined,
                onClick: () => {
                  if (busy) return
                  setQuery('')
                  focusModelRow.current = true
                  setView('effort')
                },
              }, h(IconChevronLeft, { size: 14 })),
            h('span', { className: 'dsh-es-level dsh-es-level-small', title: translate('menu.models') }, translate('menu.models')),
          ]),
          h(ModelPanel, {
            groups,
            state,
            current: state.current,
            query,
            setQuery,
            searchRef,
            menuRef,
            load: safeLoad,
            onChoose: chooseModel,
            t: translate,
            resolveText: safeResolveText,
            busy,
            locked,
          }),
        ]),
      ]), document.body) : null

      return h('div', {
        ref: rootRef,
        className: 'dsh-es-root',
        onKeyDown: onRootKeyDown,
        onBlur: onRootBlur,
      }, [trigger, card])
    }

    // ── Plugin entry: dictionaries, styles, slot shadowing ─────────────────
    function apply(ctx) {
      ctx.effect(() => {
        try {
          return ctx.locale.register(NS, { en, zh })
        } catch (error) {
          console.warn('effort-slider: dictionary registration failed', error)
          return () => {}
        }
      }, 'effort-slider: dictionaries')
      ctx.effect(() => {
        const element = document.createElement('style')
        element.dataset.plugin = '@local/effort-slider'
        element.textContent = STYLE
        document.head.append(element)
        return () => { element.remove() }
      }, 'effort-slider: styles')

      // Agent Teams is optional. Capturing its namespace through an inject
      // (rather than reading remote.agentTeams through the remote proxy) is
      // required by Cordis: property access on an injected service namespace
      // without that namespace in the inject list throws.
      const team = { service: undefined }
      ctx.inject(['remote', 'remote.agentTeams'], (teamScope) => {
        try {
          team.service = teamScope.remote.agentTeams
        } catch (error) {
          console.warn('effort-slider: Agent Teams namespace unavailable', error)
          team.service = undefined
        }
        return () => { team.service = undefined }
      })

      // Only `slots` (and the top-level locale service) is mandatory at
      // activation. The model directory and session scope are resolved
      // lazily when the seat renders, so a late service never leaves this
      // plugin stuck in a pending fiber with no UI.
      ctx.inject(['slots'], (scope) => {
        const locale = scope.get('locale') ?? ctx.locale
        const unavailable = () => ({
          available: false,
          store: EMPTY_SOURCE,
          load: () => {},
          select: () => Promise.resolve(undefined),
          resolveText: text => (typeof text === 'string' ? text : ''),
          teamAvailable: false,
          setTeamMode: () => Promise.resolve('unavailable'),
        })
        const options = {
          name: 'conversation.input.model',
          locale: NS,
          inject: (sessionId) => {
            const models = scope.get('modelDirectories')
            const sessions = scope.get('sessions')
            if (models === undefined || sessions === undefined) {
              return unavailable()
            }
            try {
              if (sessions.subagentAddress(sessionId) !== undefined) {
                  return unavailable()
              }
              const directory = models.directoryFor(sessionId)
              const agentTeams = team.service
              const resolveText = typeof locale?.resolveText === 'function'
                ? text => locale.resolveText(text)
                : text => (typeof text === 'string' ? text : '')
              return {
                available: true,
                store: directory.store,
                load: () => { void directory.load().catch(() => {}) },
                select: selection => directory.select(selection),
                resolveText,
                teamAvailable: typeof agentTeams?.setEnabled === 'function',
                setTeamMode: (enabled) => {
                  if (typeof agentTeams?.setEnabled !== 'function') return Promise.resolve('unavailable')
                  return agentTeams.setEnabled(sessionId, enabled).then(
                    result => result.ok ? null : `${result.error.code}: ${result.error.message}`,
                    error => error instanceof Error ? error.message : String(error),
                  )
                },
              }
            } catch (error) {
              console.warn('effort-slider: could not resolve the model directory', error)
              return unavailable()
            }
          },
        }
        scope.slots.inject('conversation.input.model', () => {
          let lastError
          for (let attempt = 0; attempt < 3; attempt += 1) {
            let lowest = 0
            try {
              for (const entry of scope.slots.entries('conversation.input.model')) {
                const priority = entry.options.priority ?? 0
                if (priority < lowest) lowest = priority
              }
            } catch (error) {
              lastError = error
            }
            try {
              return scope.slots.register({ ...options, priority: lowest - 1 }, EffortSliderSeat)
            } catch (error) {
              lastError = error
            }
          }
          console.error('effort-slider: could not shadow the model seat', lastError)
          return () => {}
        })
      })
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
