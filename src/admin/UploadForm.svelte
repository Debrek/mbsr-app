<script lang="ts">
  import Icon from '../components/Icon.svelte';
  import { config } from '../config';
  import { formatBytes, formatMinutes } from '../lib/format';
  import { showToast } from '../lib/toast.svelte';
  import { admin, audioType, startUpload, type UploadHandle } from './admin.svelte';

  let file = $state<File | null>(null);
  let fileError = $state('');
  let durationSec = $state(0);
  let durationKnown = $state(true);
  let manualMinutes = $state('');
  let title = $state('');
  let categoryId = $state(admin.categories[0]?.id ?? '');
  let description = $state('');
  let progress = $state<number | null>(null);
  let formError = $state('');
  let dragOver = $state(false);
  let handle: UploadHandle | null = null;

  let uploading = $derived(progress !== null);
  const maxBytes = config.maxUploadMB * 1024 * 1024;

  // Kategorie gelöscht? Dann auf die erste vorhandene zurückfallen
  $effect(() => {
    if (!admin.categories.some((c) => c.id === categoryId)) categoryId = admin.categories[0]?.id ?? '';
  });

  // Während des Hochladens nicht versehentlich die Seite schließen
  $effect(() => {
    if (!uploading) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  });

  /** Dauer aus der Datei lesen (ohne sie ganz zu laden) */
  function probeDuration(f: File) {
    durationSec = 0;
    durationKnown = true;
    const url = URL.createObjectURL(f);
    const audio = new Audio();
    let finished = false;
    const finish = (sec: number) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      audio.removeAttribute('src');
      if (file !== f) return;
      if (Number.isFinite(sec) && sec > 0) durationSec = Math.round(sec);
      else durationKnown = false;
    };
    const timer = setTimeout(() => finish(NaN), 10000);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(audio.duration);
    audio.onerror = () => finish(NaN);
    audio.src = url;
    audio.load(); // direkt im Tipp-Ereignis, sonst lädt iOS nichts
  }

  function choose(f: File | undefined) {
    fileError = '';
    formError = '';
    if (!f) return;
    if (!audioType(f)) {
      fileError = 'Diese Datei wird nicht unterstützt. Bitte wähle eine MP3- oder M4A-Datei.';
      return;
    }
    if (f.size > maxBytes) {
      fileError = `Diese Datei ist ${formatBytes(f.size)} groß – erlaubt sind bis zu ${config.maxUploadMB} MB. Tipp: Als MP3 mit 64–96 kbit/s (Mono) gespeichert, passt auch eine lange Aufnahme.`;
      return;
    }
    file = f;
    if (!title.trim()) title = f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().slice(0, 120);
    probeDuration(f);
  }

  function onchange(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    choose(input.files?.[0]);
    input.value = ''; // dieselbe Datei später noch einmal wählbar
  }

  function ondrop(e: DragEvent) {
    e.preventDefault();
    dragOver = false;
    if (!uploading) choose(e.dataTransfer?.files[0]);
  }

  function reset() {
    file = null;
    title = '';
    description = '';
    manualMinutes = '';
    durationSec = 0;
    durationKnown = true;
    progress = null;
    handle = null;
  }

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    formError = '';
    if (uploading) return;
    if (!file) return (formError = 'Bitte wähle zuerst eine Audiodatei aus.');
    const t = title.trim();
    if (!t) return (formError = 'Bitte gib einen Titel ein.');
    if (!categoryId) return (formError = 'Bitte lege zuerst unten eine Kategorie an.');
    let seconds = durationSec;
    if (!durationKnown) {
      const min = Number(manualMinutes.replace(',', '.'));
      if (!(min > 0)) return (formError = 'Bitte gib die Dauer in Minuten ein.');
      seconds = Math.round(min * 60);
    }

    progress = 0;
    handle = startUpload({
      file,
      title: t,
      categoryId,
      description: description.trim() || null,
      durationSec: seconds,
      onProgress: (f) => (progress = f),
    });
    const ok = await handle.done;
    if (ok) {
      showToast(`„${t}“ ist jetzt für alle freigegeben.`);
      reset();
    } else {
      progress = null;
      handle = null;
    }
  }

  function cancel() {
    handle?.cancel();
    progress = null;
    handle = null;
    showToast('Hochladen abgebrochen.');
  }
</script>

<form class="panel form" {onsubmit} novalidate>
  <h2 class="title-m">Neue Aufnahme</h2>

  {#if file}
    <div class="chosen">
      <span class="icon-circle"><Icon name="music" /></span>
      <span class="info">
        <span class="name">{file.name}</span>
        <span class="meta muted">
          {formatBytes(file.size)}{#if durationSec}{' · '}{formatMinutes(durationSec)}{/if}
        </span>
      </span>
      {#if !uploading}
        <button type="button" class="btn-icon" aria-label="Andere Datei wählen" onclick={reset}><Icon name="close" /></button>
      {/if}
    </div>
  {:else}
    <label
      class={{ drop: true, over: dragOver }}
      ondragover={(e) => {
        e.preventDefault();
        dragOver = true;
      }}
      ondragleave={() => (dragOver = false)}
      {ondrop}
    >
      <Icon name="upload" size={28} />
      <span class="drop-title">Audiodatei auswählen</span>
      <span class="drop-text">MP3 oder M4A vom Handy oder Computer</span>
      <input class="sr-only" type="file" accept="audio/*,.mp3,.m4a" {onchange} aria-describedby={fileError ? 'file-msg' : undefined} />
    </label>
  {/if}
  {#if fileError}<p id="file-msg" class="msg" role="alert">{fileError}</p>{/if}

  <div>
    <label class="label" for="up-title">Titel</label>
    <input id="up-title" class="input" bind:value={title} maxlength="120" disabled={uploading} autocomplete="off" />
  </div>
  <div>
    <label class="label" for="up-cat">Kategorie</label>
    <select id="up-cat" class="input" bind:value={categoryId} disabled={uploading}>
      {#each admin.categories as c (c.id)}
        <option value={c.id}>{c.name}</option>
      {/each}
    </select>
  </div>
  <div>
    <label class="label" for="up-desc">Kurze Beschreibung <span class="opt">(freiwillig)</span></label>
    <textarea id="up-desc" class="input" rows="2" maxlength="1000" bind:value={description} disabled={uploading}></textarea>
  </div>
  {#if file && !durationKnown}
    <div>
      <label class="label" for="up-min">Dauer in Minuten</label>
      <input id="up-min" class="input short" inputmode="decimal" bind:value={manualMinutes} disabled={uploading} />
      <p class="hint muted">Die Dauer ließ sich aus der Datei nicht auslesen.</p>
    </div>
  {/if}

  {#if formError}<p class="msg" role="alert">{formError}</p>{/if}

  {#if uploading}
    <div class="progress">
      <div class="bar" role="progressbar" aria-label="Hochladen" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round((progress ?? 0) * 100)}>
        <span style:width="{(progress ?? 0) * 100}%"></span>
      </div>
      <p class="progress-text">
        {(progress ?? 0) < 1 ? `Wird hochgeladen … ${Math.round((progress ?? 0) * 100)} %` : 'Wird gespeichert …'}
      </p>
      <p class="hint muted">Lass die Seite bitte offen, bis es fertig ist.</p>
      <button type="button" class="btn btn-secondary outline" onclick={cancel}>Abbrechen</button>
    </div>
  {:else}
    <button class="btn btn-primary" type="submit">Für alle freigeben</button>
  {/if}
</form>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .drop {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 22px 12px;
    border: 2px dashed var(--c-drop-border);
    border-radius: var(--r-card);
    background: var(--c-drop-bg);
    color: var(--c-accent);
    text-align: center;
    cursor: pointer;
  }
  .drop.over,
  .drop:hover {
    border-color: var(--c-accent);
  }
  .drop:focus-within {
    outline: 3px solid var(--c-accent);
    outline-offset: 2px;
  }
  .drop-title {
    font: 600 15px/1.3 var(--font-sans);
  }
  .drop-text {
    font: 400 13px/1.3 var(--font-sans);
    color: var(--c-drop-text);
  }
  .chosen {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 4px 12px 12px;
    border-radius: var(--r-card);
    background: var(--c-drop-bg);
  }
  .info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .name {
    font: 500 15px/1.3 var(--font-sans);
    overflow-wrap: anywhere;
  }
  .meta {
    font: 400 13px/1.3 var(--font-sans);
  }
  .opt {
    font-weight: 400;
    color: var(--c-text-muted);
  }
  .short {
    max-width: 140px;
  }
  .hint {
    margin-top: 6px;
    font: 400 13px/1.4 var(--font-sans);
  }
  .msg {
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .progress {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bar {
    height: 8px;
    border-radius: 4px;
    background: var(--c-track);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--c-accent);
    transition: width 0.3s linear;
  }
  .progress-text {
    font: 500 14px/1.3 var(--font-sans);
  }
  .outline {
    align-self: flex-start;
    border: 1px solid var(--c-line-strong);
  }
</style>
