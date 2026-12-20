<script lang="ts">
  import Icon from './Icon.svelte';
  import { formatRemaining } from '../lib/format';
  import { player, toggle, close } from '../lib/player.svelte';
  import { href } from '../lib/router.svelte';

  // Leiste über den Tabs, solange eine Übung geladen ist und man woanders in der App ist
  let rec = $derived(player.current!);
  let percent = $derived(player.duration ? Math.min(100, (player.position / player.duration) * 100) : 0);
  let sub = $derived(
    player.error
      ? 'Wiedergabe unterbrochen'
      : `${player.playing ? 'Läuft' : 'Pausiert'} · ${formatRemaining(player.duration - player.position)}`,
  );
</script>

<section class="mini" aria-label="Aktuelle Übung">
  <a class="info" href={href.player(rec.id)}>
    <span class="title">{rec.title}</span>
    <span class="sub">{sub}</span>
  </a>
  <button class="pp" aria-label={player.playing ? 'Pause' : 'Abspielen'} onclick={toggle}>
    <Icon name={player.playing ? 'pause' : 'play'} size={18} />
  </button>
  <button class="x" aria-label="Übung beenden" onclick={close}>
    <Icon name="close" size={20} />
  </button>
  <span class="track" aria-hidden="true"><span class="fill" style:width="{percent}%"></span></span>
</section>

<style>
  .mini {
    position: fixed;
    left: 50%;
    bottom: calc(var(--tabbar-h) + 8px + env(safe-area-inset-bottom, 0px));
    z-index: 11;
    transform: translateX(-50%);
    width: calc(min(100vw, var(--page-max)) - 2 * 12px);
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 4px 9px 16px;
    border-radius: var(--r-card);
    background: var(--c-accent);
    color: var(--c-on-accent);
    box-shadow: 0 6px 20px rgb(var(--shadow) / 0.16);
    overflow: hidden;
    animation: rise 0.25s var(--ease);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translate(-50%, 10px);
    }
  }
  .info {
    flex: 1;
    min-width: 0;
    min-height: var(--touch);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    color: var(--c-on-accent);
  }
  .info:hover {
    color: var(--c-on-accent);
  }
  .title {
    font: var(--title-weight) 16px/1.2 var(--font-serif);
    font-variation-settings: 'SOFT' var(--serif-soft);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .sub {
    font: 500 12px/1.2 var(--font-sans);
    color: var(--c-on-accent-muted);
  }
  button {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--touch);
    height: var(--touch);
    padding: 0;
    border: 0;
    border-radius: 50%;
  }
  .pp {
    background: var(--c-accent-contrast);
    color: var(--c-accent);
  }
  .x {
    background: none;
    color: var(--c-on-accent-muted);
  }
  .x:hover {
    color: var(--c-on-accent);
  }
  :focus-visible {
    outline-color: var(--c-accent-contrast);
  }
  .track {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--c-accent-track);
  }
  .fill {
    display: block;
    height: 3px;
    background: var(--c-accent-contrast);
  }
</style>
