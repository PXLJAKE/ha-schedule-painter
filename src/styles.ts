import { css } from "lit";

/** Shared look. Everything follows the Home Assistant theme (light and dark). */
const base = css`
  :host {
    --wp-accent: var(--primary-color, #2f7d8c);
    --wp-fg: var(--primary-text-color, #1b2230);
    --wp-muted: var(--secondary-text-color, #5d6777);
    --wp-line: var(--divider-color, rgba(127, 127, 127, 0.25));
    --wp-off: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
    --wp-surface: var(--card-background-color, var(--ha-card-background, #fff));
    --wp-radius: 12px;
    color: var(--wp-fg);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
  }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    border: 0;
    background: none;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  [tabindex]:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--wp-accent);
    outline-offset: 2px;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .primary {
    background: var(--wp-accent);
    color: var(--text-primary-color, #fff);
    border-radius: 10px;
    padding: 10px 16px;
    font-weight: 600;
  }
  .ghost {
    border: 1px solid var(--wp-line);
    border-radius: 10px;
    padding: 9px 14px;
    font-weight: 500;
  }
  .ghost.active {
    border-color: var(--wp-accent);
    color: var(--wp-accent);
  }
  .danger {
    color: var(--error-color, #db4437);
  }
  .row {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    flex-wrap: wrap;
  }
  .chips {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .chip {
    border: 1px solid var(--wp-line);
    border-radius: 999px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 500;
  }
  .chip.on {
    border-color: var(--wp-accent);
    color: var(--wp-accent);
    background: color-mix(in srgb, var(--wp-accent) 12%, transparent);
  }
  .hint,
  .why {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--wp-muted);
  }
`;

export const editorStyles = [
  base,
  css`
    :host {
      display: grid;
      gap: 12px;
      --wp-height: 480px;
    }
    .seg {
      display: flex;
      background: var(--wp-off);
      border-radius: 10px;
      padding: 3px;
    }
    .seg button {
      flex: 1 1 auto;
      white-space: nowrap;
      padding: 8px 6px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--wp-muted);
    }
    .seg button.on {
      background: var(--wp-surface);
      color: var(--wp-fg);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }
    .confirm {
      display: grid;
      gap: 10px;
      padding: 12px;
      border-radius: var(--wp-radius);
      background: color-mix(in srgb, var(--warning-color, #e3a44b) 14%, transparent);
      font-size: 13.5px;
    }
    .days {
      display: flex;
      gap: 6px;
    }
    .days button {
      flex: 1;
      padding: 8px 0;
      border-radius: 9px;
      border: 1px solid var(--wp-line);
      font-weight: 600;
      font-size: 13px;
    }
    .days button.on {
      border-color: var(--wp-accent);
      color: var(--wp-accent);
      background: color-mix(in srgb, var(--wp-accent) 12%, transparent);
    }
    .timeline {
      display: grid;
      grid-template-columns: 44px 1fr;
      gap: 8px;
      height: var(--wp-height);
      padding-block: 6px;
    }
    .hours {
      position: relative;
    }
    .hours span {
      position: absolute;
      right: 0;
      transform: translateY(-50%);
      font-size: 10.5px;
      font-variant-numeric: tabular-nums;
      color: var(--wp-muted);
    }
    .col {
      position: relative;
      background: var(--wp-off);
      border-radius: var(--wp-radius);
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      cursor: crosshair;
    }
    .grid {
      position: absolute;
      left: 0;
      right: 0;
      height: 1px;
      background: var(--wp-line);
      pointer-events: none;
    }
    .now {
      position: absolute;
      left: -4px;
      right: -4px;
      height: 2px;
      background: var(--wp-fg);
      border-radius: 2px;
      pointer-events: none;
    }
    .block {
      position: absolute;
      left: 6px;
      right: 6px;
      min-height: 6px;
      background: var(--c);
      color: #fff;
      border-radius: 8px;
      padding: 4px 10px;
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 6px;
      overflow: visible;
      cursor: grab;
      transition: box-shadow 0.15s;
    }
    .dragging .block {
      transition: none;
    }
    .block.sel {
      box-shadow: 0 0 0 3px var(--wp-fg);
      z-index: 1;
    }
    .val {
      font-weight: 700;
      font-size: 15px;
      line-height: 1.2;
    }
    .time {
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      opacity: 0.92;
      white-space: nowrap;
    }
    .handle {
      position: absolute;
      left: 50%;
      width: 44px;
      height: 22px;
      margin-left: -22px;
      cursor: ns-resize;
      touch-action: none;
    }
    .handle::after {
      content: "";
      position: absolute;
      left: 6px;
      right: 6px;
      top: 8px;
      height: 6px;
      border-radius: 4px;
      background: #fff;
      box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.25);
    }
    .handle.top {
      top: -11px;
    }
    .handle.bottom {
      bottom: -11px;
    }
    .sheet {
      display: grid;
      gap: 12px;
      padding: 14px;
      border-radius: var(--wp-radius);
      border: 1px solid var(--wp-line);
      background: var(--wp-surface);
    }
    .times {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .times label {
      display: grid;
      gap: 4px;
      font-size: 12px;
      color: var(--wp-muted);
    }
    .times input {
      font: inherit;
      font-size: 17px;
      font-variant-numeric: tabular-nums;
      color: var(--wp-fg);
      background: transparent;
      border: 1px solid var(--wp-line);
      border-radius: 10px;
      padding: 8px 10px;
      min-width: 0;
    }
    .stepper {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid var(--wp-line);
      border-radius: var(--wp-radius);
      padding: 8px 10px;
    }
    .stepper b {
      font-size: 26px;
      font-variant-numeric: tabular-nums;
    }
    .round {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--wp-off);
      font-size: 22px;
      font-weight: 600;
      line-height: 1;
    }
    .tools {
      display: flex;
      gap: 8px;
    }
    .tools button {
      flex: 1;
      padding-inline: 6px;
      white-space: nowrap;
    }
    .toast {
      font-size: 13px;
      color: var(--wp-accent);
      font-weight: 600;
    }
    @media (prefers-reduced-motion: reduce) {
      .block {
        transition: none;
      }
    }
  `,
];

export const cardStyles = [
  base,
  css`
    ha-card {
      padding: 14px 14px 12px;
      display: grid;
      gap: 12px;
      overflow: hidden;
    }
    .title {
      font-size: 18px;
      font-weight: 600;
      margin: 0;
    }
    .tabs {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      margin-inline: -14px;
      padding-inline: 14px;
    }
    .tabs::-webkit-scrollbar {
      display: none;
    }
    .tab {
      flex: 0 0 auto;
      padding: 7px 13px;
      border-radius: 999px;
      background: var(--wp-off);
      color: var(--wp-muted);
      font-weight: 600;
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .tab.on {
      background: var(--wp-accent);
      color: var(--text-primary-color, #fff);
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.35;
    }
    .dot.lit {
      opacity: 1;
      background: var(--success-color, #43a047);
    }
    .tab.on .dot.lit {
      background: currentColor;
    }
    .status {
      display: grid;
      gap: 2px;
      padding: 10px 12px;
      border-radius: var(--wp-radius);
      background: color-mix(in srgb, var(--wp-accent) 11%, transparent);
    }
    .status small {
      color: var(--wp-muted);
      font-size: 12px;
    }
    .status b {
      font-size: 16px;
    }
    .week {
      display: grid;
      gap: 7px;
    }
    .wrow {
      display: grid;
      grid-template-columns: 28px 1fr;
      align-items: center;
      gap: 8px;
      padding: 0;
      text-align: left;
    }
    .wrow .d {
      font-size: 12px;
      font-weight: 600;
      color: var(--wp-muted);
    }
    .wrow.today .d {
      color: var(--wp-accent);
    }
    .track {
      position: relative;
      height: 22px;
      border-radius: 6px;
      background: var(--wp-off);
      overflow: hidden;
    }
    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      border-radius: 4px;
      background: var(--c);
    }
    .nowline {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      margin-left: -1px;
      background: var(--wp-fg);
    }
    .scale {
      display: grid;
      grid-template-columns: 28px 1fr;
      gap: 8px;
    }
    .scale div {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-variant-numeric: tabular-nums;
      color: var(--wp-muted);
    }
    .legend {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 11.5px;
      color: var(--wp-muted);
    }
    .legend i {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 3px;
      margin-right: 4px;
      vertical-align: -1px;
    }
    .foot {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      align-items: center;
      flex-wrap: wrap;
    }
    .foot .grow:empty {
      display: none;
    }
    .foot .grow {
      flex: 1 1 100%;
      font-size: 12.5px;
      color: var(--wp-muted);
    }
    .error {
      color: var(--error-color, #db4437);
      font-size: 13px;
      margin: 0;
    }
    .new {
      display: flex;
      gap: 8px;
    }
    .new input {
      flex: 1;
      min-width: 0;
      font: inherit;
      color: var(--wp-fg);
      background: transparent;
      border: 1px solid var(--wp-line);
      border-radius: 10px;
      padding: 8px 10px;
    }
    .type {
      display: grid;
      gap: 6px;
    }
    .type-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--wp-muted);
    }
    .seg {
      display: flex;
      background: var(--wp-off);
      border-radius: 10px;
      padding: 3px;
    }
    .seg button {
      flex: 1 1 auto;
      white-space: nowrap;
      padding: 8px 6px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--wp-muted);
    }
    .seg button.on {
      background: var(--wp-surface);
      color: var(--wp-fg);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
    }
    .empty {
      margin: 0;
      color: var(--wp-muted);
      font-size: 13.5px;
    }
  `,
];
