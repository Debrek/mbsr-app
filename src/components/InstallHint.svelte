<script lang="ts">
  import Icon from './Icon.svelte';
  import { config } from '../config';
  import { currentCode } from '../lib/course.svelte';
  import { dismissInstall, install, promptInstall } from '../lib/install.svelte';

  // card: Hinweis auf der Startseite (wegtippbar) · section: dauerhaft auf der Kursinfo-Seite
  let { variant = 'card' }: { variant?: 'card' | 'section' } = $props();

  const code = currentCode();
  let headingId = $derived(`install-${variant}`);
</script>

<section class={['install', variant]} aria-labelledby={headingId}>
  <div class="head">
    <span class="icon-circle"><Icon name="plus-square" /></span>
    <h2 id={headingId} class="title-m">Als App auf den Home-Bildschirm</h2>
    {#if variant === 'card'}
      <button type="button" class="btn-icon close" aria-label="Hinweis schließen" onclick={dismissInstall}><Icon name="close" /></button>
    {/if}
  </div>

  {#if install.platform === 'ios'}
    <p class="why">So startet {config.appName} wie eine App, und deine offline gespeicherten Übungen bleiben sicher erhalten.</p>
    <ol>
      <li>
        Tippe auf <strong>Teilen</strong>
        <span class="inline-icon" aria-hidden="true"><Icon name="share" size={18} /></span> – in Safari unten in der Leiste
        oder hinter <strong>•••</strong>.
      </li>
      <li>
        Wähle <strong>„Zum Home-Bildschirm“</strong>
        <span class="inline-icon" aria-hidden="true"><Icon name="plus-square" size={18} /></span> (eventuell etwas nach unten wischen).
      </li>
      <li>
        Öffne die App danach über das neue Symbol.{#if code}{' '}Falls sie nach dem Kurs-Code fragt:
          <strong class="code">{code}</strong>{/if}
      </li>
    </ol>
    <p class="tip muted">Tipp: Übungen am besten erst in der App vom Home-Bildschirm offline speichern.</p>
  {:else if install.canPrompt}
    <p class="why">Dann startet {config.appName} wie eine App – ohne Browser-Leiste, mit eigenem Symbol.</p>
    <button type="button" class="btn btn-primary" onclick={promptInstall}>App installieren</button>
  {:else if install.platform === 'android'}
    <p class="why">Dann startet {config.appName} wie eine App – ohne Browser-Leiste, mit eigenem Symbol.</p>
    <ol>
      <li>Tippe im Browser oben rechts auf <strong>⋮</strong> (drei Punkte).</li>
      <li>Wähle <strong>„App installieren“</strong> oder <strong>„Zum Startbildschirm hinzufügen“</strong>.</li>
    </ol>
  {:else}
    <p class="why">
      Auf dem Handy kannst du die App auf den Home-Bildschirm legen: Öffne dazu <strong>{location.host}</strong> im Browser deines
      Handys.
    </p>
  {/if}
</section>

<style>
  .install {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border-radius: var(--r-panel);
    background: var(--c-surface);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  h2 {
    flex: 1;
  }
  .close {
    margin: -8px -10px -8px 0;
  }
  .why,
  ol {
    font: 400 15px/1.5 var(--font-sans);
  }
  ol {
    margin: 0;
    padding-left: 22px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  strong {
    font-weight: 600;
  }
  .code {
    letter-spacing: 0.04em;
  }
  .inline-icon {
    display: inline-block;
    vertical-align: -3px;
    color: var(--c-accent);
  }
  .tip {
    font: 400 14px/1.45 var(--font-sans);
  }
  .btn {
    align-self: flex-start;
  }
</style>
