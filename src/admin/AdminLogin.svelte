<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { config } from '../config';
  import { href } from '../lib/router.svelte';
  import { signIn } from './admin.svelte';
  import LegalLinks from '../components/LegalLinks.svelte';

  let password = $state('');
  let message = $state('');
  let busy = $state(false);

  async function onsubmit(e: SubmitEvent) {
    e.preventDefault();
    if (busy) return;
    busy = true;
    message = (await signIn(password)) ?? '';
    busy = false;
  }
</script>

<div class="page">
  <PageHeader eyebrow="Kursleitung" title="Anmelden" subtitle="Hier verwaltest du die Aufnahmen, den Kurs-Code und die Kursinfo." />

  <form class="panel" {onsubmit} novalidate>
    <!-- Für Passwort-Manager (z. B. iCloud-Schlüsselbund): das Konto ist immer dasselbe -->
    <input class="sr-only" type="email" name="username" autocomplete="username" value={config.adminEmail} readonly tabindex="-1" aria-hidden="true" />
    <label class="label" for="pw">Passwort</label>
    <input
      id="pw"
      class="input"
      type="password"
      name="password"
      bind:value={password}
      autocomplete="current-password"
      enterkeyhint="go"
      aria-invalid={message ? 'true' : undefined}
      aria-describedby={message ? 'pw-msg' : undefined}
    />
    {#if message}<p id="pw-msg" class="msg" role="alert">{message}</p>{/if}
    <button class="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>{busy ? 'Einen Moment …' : 'Anmelden'}</button>
  </form>

  <p class="back"><a href={href.list}>Zurück zu den Übungen</a></p>
  <LegalLinks admin={false} />
</div>

<style>
  form {
    margin-top: 28px;
    display: flex;
    flex-direction: column;
  }
  .msg {
    margin-top: 8px;
    font: 500 14px/1.4 var(--font-sans);
    color: var(--c-error);
  }
  .btn {
    margin-top: 16px;
  }
  .back {
    margin-top: 20px;
    font: 500 14px/1.4 var(--font-sans);
  }
  .back a {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
