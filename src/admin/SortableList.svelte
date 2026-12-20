<script lang="ts" generics="T extends { id: string }">
  import { tick, type Snippet } from 'svelte';
  import Icon from '../components/Icon.svelte';

  /**
   * Liste mit Ziehgriff: am Griff festhalten und nach oben/unten ziehen.
   * Mit der Tastatur: Griff fokussieren, Pfeil hoch/runter.
   */
  let {
    items,
    label,
    onreorder,
    row,
  }: {
    items: T[];
    /** Name des Eintrags für Screenreader */
    label: (item: T) => string;
    onreorder: (ids: string[]) => void;
    row: Snippet<[T]>;
  } = $props();

  const hintId = `sort-hint-${Math.random().toString(36).slice(2, 8)}`;
  let listEl: HTMLUListElement;
  let announce = $state('');

  let drag = $state<{ from: number; to: number; dy: number } | null>(null);
  let settling = $state(false); // nach dem Loslassen kurz ohne Animation, sonst springt es
  let startY = 0;
  let startScroll = 0;
  let lastY = 0;
  let mids: number[] = [];
  let step = 0;
  let frame = 0;

  function moved(ids: string[], from: number, to: number): string[] {
    const next = [...ids];
    const [id] = next.splice(from, 1);
    next.splice(to, 0, id);
    return next;
  }

  function rows(): HTMLElement[] {
    return Array.from(listEl.children) as HTMLElement[];
  }

  function down(e: PointerEvent, index: number) {
    if (e.button !== 0 || items.length < 2) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const rects = rows().map((el) => el.getBoundingClientRect());
    mids = rects.map((r) => r.top + window.scrollY + r.height / 2);
    const gap = rects.length > 1 ? rects[1].top - rects[0].bottom : 6;
    step = rects[index].height + gap;
    startY = lastY = e.clientY;
    startScroll = window.scrollY;
    drag = { from: index, to: index, dy: 0 };
    document.body.classList.add('dragging');
    frame = requestAnimationFrame(autoScroll);
  }

  function update() {
    if (!drag) return;
    const dy = lastY - startY + (window.scrollY - startScroll);
    const center = mids[drag.from] + dy;
    let to = drag.from;
    for (let i = drag.from + 1; i < mids.length; i++) if (center > mids[i]) to = i;
    for (let i = drag.from - 1; i >= 0; i--) if (center < mids[i]) to = i;
    drag.dy = dy;
    drag.to = to;
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    lastY = e.clientY;
    update();
  }

  // Am oberen/unteren Rand mitscrollen, damit lange Listen auf dem Handy gehen
  function autoScroll() {
    if (!drag) return;
    const edge = 80;
    const speed = lastY < edge ? -(edge - lastY) / 6 : lastY > innerHeight - edge ? (lastY - (innerHeight - edge)) / 6 : 0;
    if (speed) {
      window.scrollBy(0, speed);
      update();
    }
    frame = requestAnimationFrame(autoScroll);
  }

  function up() {
    if (!drag) return;
    cancelAnimationFrame(frame);
    document.body.classList.remove('dragging');
    const { from, to } = drag;
    settling = true;
    drag = null;
    if (from !== to) onreorder(moved(items.map((i) => i.id), from, to));
    requestAnimationFrame(() => requestAnimationFrame(() => (settling = false)));
  }

  function offset(index: number): number {
    if (!drag) return 0;
    const { from, to, dy } = drag;
    if (index === from) return dy;
    if (from < to && index > from && index <= to) return -step;
    if (from > to && index >= to && index < from) return step;
    return 0;
  }

  async function key(e: KeyboardEvent, index: number) {
    const to = e.key === 'ArrowUp' ? index - 1 : e.key === 'ArrowDown' ? index + 1 : -1;
    if (to < 0 || to >= items.length) return;
    e.preventDefault();
    const item = items[index];
    onreorder(moved(items.map((i) => i.id), index, to));
    await tick();
    listEl.querySelector<HTMLElement>(`[data-grip="${item.id}"]`)?.focus();
    announce = `${label(item)}: jetzt an Stelle ${to + 1} von ${items.length}.`;
  }
</script>

<p id={hintId} class="sr-only">Zum Verschieben ziehen oder Pfeiltaste nach oben oder unten drücken.</p>
<ul bind:this={listEl} class={{ list: true, active: !!drag, settling }}>
  {#each items as item, index (item.id)}
    <li class={{ it: true, lifted: drag?.from === index }} style:transform={offset(index) ? `translateY(${offset(index)}px)` : undefined}>
      <button
        type="button"
        class="grip"
        data-grip={item.id}
        aria-label="{label(item)} verschieben"
        aria-describedby={hintId}
        onpointerdown={(e) => down(e, index)}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
        onkeydown={(e) => key(e, index)}
      >
        <Icon name="grip" size={18} />
      </button>
      {@render row(item)}
    </li>
  {/each}
</ul>
<p class="sr-only" aria-live="polite">{announce}</p>

<style>
  .list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .it {
    position: relative;
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 48px;
    padding: 0 4px 0 0;
    border-radius: var(--r-input);
    background: var(--c-surface);
    font: 500 15px/1.2 var(--font-sans);
  }
  .active .it {
    transition: transform 0.18s var(--ease);
  }
  .active .it.lifted {
    z-index: 2;
    transition: none;
    box-shadow: 0 6px 20px rgb(var(--shadow) / 0.18);
  }
  .settling .it {
    transition: none;
  }
  .grip {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--c-icon-muted);
    cursor: grab;
    touch-action: none; /* am Griff wird gezogen, nicht gescrollt */
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none; /* iOS: kein Kontextmenü beim Festhalten */
  }
  .active .grip {
    cursor: grabbing;
  }
  :global(body.dragging) {
    user-select: none;
    -webkit-user-select: none;
  }
</style>
