<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import Icon from '../components/Icon.svelte';
  import { config } from '../config';

  function back() {
    if (history.length > 1) history.back();
    else location.hash = '#/';
  }
</script>

<div class="page">
  <button type="button" class="back" onclick={back}><Icon name="back" size={18} /> Zurück</button>
  <PageHeader eyebrow={config.appName} title="Datenschutz" size="l" />

  <article class="panel">
    <p class="lead">
      Kurz gesagt: Diese App kommt ohne Konto, ohne Cookies, ohne Werbung und ohne Tracking aus. Du musst keinen Namen und
      keine E-Mail-Adresse angeben.
    </p>

    <h2 class="title-m">Verantwortlich</h2>
    <p>
      {config.leaderName}. Die Kontaktdaten findest du im
      <a href={config.impressumUrl} target="_blank" rel="noopener">Impressum</a>. Ergänzend gilt die
      <a href={config.homepagePrivacyUrl} target="_blank" rel="noopener">Datenschutzerklärung der Praxis-Homepage</a>.
    </p>

    <h2 class="title-m">Was auf deinem Gerät gespeichert wird</h2>
    <ul>
      <li>der Kurs-Code, damit du ihn nur einmal eingeben musst,</li>
      <li>wo du in einer Übung zuletzt warst,</li>
      <li>Übungen, die du selbst offline speicherst.</li>
    </ul>
    <p>
      Diese Daten bleiben auf deinem Gerät und werden nicht an uns übertragen. Gespeicherte Übungen kannst du im Tab
      „Offline“ löschen; alles andere verschwindet, wenn du die App vom Home-Bildschirm entfernst oder die Websitedaten im
      Browser löschst.
    </p>

    <h2 class="title-m">Wenn du die App öffnest</h2>
    <p>
      Die App selbst wird über GitHub Pages ausgeliefert (GitHub, Inc., USA). Dabei verarbeitet GitHub technisch notwendige
      Verbindungsdaten wie deine IP-Adresse, etwa um den Dienst sicher zu betreiben.
      <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener"
        >Datenschutzerklärung von GitHub</a
      >
    </p>

    <h2 class="title-m">Übungen und Kurs-Code</h2>
    <p>
      Die Aufnahmen liegen bei Supabase (Supabase, Inc.) auf Servern in Irland (EU). Beim Laden der Übungen wird dein
      Kurs-Code geprüft; auch dabei fallen technisch notwendige Verbindungsdaten wie die IP-Adresse an. Es wird kein Profil
      über dich angelegt, und es wird nicht ausgewertet, wer welche Übung hört.
      <a href="https://supabase.com/privacy" target="_blank" rel="noopener">Datenschutzerklärung von Supabase</a>
    </p>
    <p>Die Schriften sind Teil der App – es gibt keine Verbindung zu Google oder anderen Diensten.</p>

    <h2 class="title-m">Rechtsgrundlage</h2>
    <p>
      Das Bereitstellen der App beruht auf unserem berechtigten Interesse, die Kursaufnahmen sicher und zuverlässig
      anzubieten (Art. 6 Abs. 1 lit. f DSGVO). Die Speicherung auf deinem Gerät ist für die von dir gewünschten Funktionen
      unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).
    </p>

    <h2 class="title-m">Deine Rechte</h2>
    <p>
      Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch sowie das Recht,
      dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Schreib dafür einfach an die Adresse im Impressum.
    </p>

    <h2 class="title-m">Für die Kursleitung</h2>
    <p>Für den Verwaltungsbereich gibt es ein einziges Konto der Kursleitung; dessen Anmeldedaten liegen ebenfalls bei Supabase.</p>
  </article>
</div>

<style>
  .back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--touch);
    margin: -12px 0 12px -6px;
    padding: 0 6px;
    border: 0;
    background: none;
    color: var(--c-accent);
    font: 500 15px/1 var(--font-sans);
  }
  .panel {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  h2 {
    margin-top: 10px;
  }
  p,
  li {
    font: 400 15px/1.55 var(--font-sans);
  }
  .lead {
    font-weight: 500;
  }
  ul {
    margin: 0;
    padding-left: 20px;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
