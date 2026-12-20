<script lang="ts">
  import { formatSpoken } from '../lib/format';

  // Fortschrittsbalken zum Ziehen und Antippen (Maus, Finger, Tastatur).
  // Während des Ziehens meldet er `oninput`, beim Loslassen `onchange`.
  let {
    value,
    max,
    disabled = false,
    oninput,
    onchange,
  }: {
    value: number;
    max: number;
    disabled?: boolean;
    oninput?: (v: number | null) => void;
    onchange: (v: number) => void;
  } = $props();

  let el: HTMLDivElement;
  let dragging = $state(false);

  let percent = $derived(max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0);

  function valueAt(clientX: number) {
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * max;
  }

  function down(e: PointerEvent) {
    if (disabled || e.button > 0) return;
    el.setPointerCapture(e.pointerId);
    dragging = true;
    oninput?.(valueAt(e.clientX));
  }
  function move(e: PointerEvent) {
    if (dragging) oninput?.(valueAt(e.clientX));
  }
  function up(e: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    const v = valueAt(e.clientX);
    oninput?.(null);
    onchange(v);
  }
  function cancel() {
    dragging = false;
    oninput?.(null);
  }

  function key(e: KeyboardEvent) {
    if (disabled) return;
    const steps: Record<string, number> = {
      ArrowLeft: -5,
      ArrowDown: -5,
      ArrowRight: 5,
      ArrowUp: 5,
      PageDown: -60,
      PageUp: 60,
    };
    let next: number | null = null;
    if (e.key in steps) next = value + steps[e.key];
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = max;
    if (next === null) return;
    e.preventDefault();
    onchange(Math.min(max, Math.max(0, next)));
  }
</script>

<div
  bind:this={el}
  class={['seek', { dragging, disabled }]}
  role="slider"
  tabindex={disabled ? -1 : 0}
  aria-label="Position in der Aufnahme"
  aria-valuemin={0}
  aria-valuemax={Math.round(max)}
  aria-valuenow={Math.round(value)}
  aria-valuetext="{formatSpoken(value)} von {formatSpoken(max)}"
  aria-disabled={disabled}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={cancel}
  onkeydown={key}
>
  <div class="track">
    <div class="fill" style:width="{percent}%"></div>
    <div class="thumb" style:left="{percent}%"></div>
  </div>
</div>

<style>
  /* 44 px hohe Tippfläche, sichtbar ist nur der 6-px-Balken */
  .seek {
    position: relative;
    height: var(--touch);
    display: flex;
    align-items: center;
    cursor: pointer;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }
  .seek.disabled {
    cursor: default;
    opacity: 0.5;
  }
  .track {
    position: relative;
    width: 100%;
    height: 6px;
    border-radius: 3px;
    background: var(--c-track);
  }
  .fill {
    height: 6px;
    border-radius: 3px;
    background: var(--c-accent);
  }
  .thumb {
    position: absolute;
    top: -6px;
    width: 18px;
    height: 18px;
    margin-left: -9px;
    border-radius: 50%;
    background: var(--c-accent);
    border: 3px solid var(--c-bg);
    transition: transform 0.15s var(--ease);
  }
  .dragging .thumb {
    transform: scale(1.25);
  }
</style>
