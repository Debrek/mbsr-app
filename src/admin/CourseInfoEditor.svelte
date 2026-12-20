<script lang="ts">
  import { showToast } from '../lib/toast.svelte';
  import { saveCourseInfo } from './admin.svelte';

  // Bearbeiten direkt auf der Kursinfo-Seite (nur für die angemeldete Kursleitung)
  let { initial, onclose }: { initial: string; onclose: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let text = $state(initial);
  let busy = $state(false);
  let error = $state('');
  let field: HTMLTextAreaElement;

  $effect(() => field.focus());

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    busy = true;
    error = '';
    if (await saveCourseInfo(text.trim())) {
      showToast('Kursinfo gespeichert. Teilnehmende sehen sie beim nächsten Öffnen.');
      onclose();
    } else {
      error = 'Nicht gespeichert. Bist du noch unter „Für die Kursleitung“ angemeldet?';
    }
    busy = false;
  }
</script>

<form class="panel editor" {onsubmit} novalidate>
  <label class="label" for="info-text">Kursinfo-Text – z. B. Begrüßung und Kontakt. Eine leere Zeile beginnt einen neuen Absatz.</label>
  <textarea id="info-text" class="input" rows="12" maxlength="5000" bind:value={text} bind:this={field}></textarea>
  {#if error}<p class="msg" role="alert">{error}</p>{/if}
  <div class="actions">
    <button class="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Wird gespeichert …' : 'Speichern'}</button>
    <button type="button" class="btn btn-secondary outline" onclick={onclose}>Abbrechen</button>
  </div>
</form>

<style>
  .editor {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .label {
    margin-bottom: 0;
    font-weight: 400;
    line-height: 1.45;
  }
  textarea {
    min-height: 260px;
  }
  .msg {
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .actions .btn {
    flex: 1 1 auto;
  }
  .outline {
    border: 1px solid var(--c-line-strong);
    min-height: 48px;
  }
</style>
