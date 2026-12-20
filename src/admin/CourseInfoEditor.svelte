<script lang="ts">
  import { showToast } from '../lib/toast.svelte';
  import { admin, saveCourseInfo } from './admin.svelte';

  let text = $state(admin.settings?.course_info ?? '');
  let busy = $state(false);
  let dirty = $derived(text !== (admin.settings?.course_info ?? ''));

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    if (busy || !dirty) return;
    busy = true;
    if (await saveCourseInfo(text.trim())) {
      text = text.trim();
      showToast('Kursinfo gespeichert.');
    }
    busy = false;
  }
</script>

<form class="info" aria-labelledby="info-title" {onsubmit} novalidate>
  <h2 id="info-title" class="title-m">Kursinfo</h2>
  <label class="label" for="info-text">
    Erscheint bei den Teilnehmenden unter „Kursinfo“ – z. B. Begrüßung und Kontakt. Eine leere Zeile beginnt einen neuen Absatz.
  </label>
  <textarea id="info-text" class="input" rows="9" maxlength="5000" bind:value={text}></textarea>
  <button class="btn btn-primary" type="submit" disabled={busy || !dirty}>
    {busy ? 'Wird gespeichert …' : dirty ? 'Kursinfo speichern' : 'Gespeichert'}
  </button>
</form>

<style>
  .info {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .label {
    margin-bottom: 0;
    font-weight: 400;
    line-height: 1.45;
  }
</style>
