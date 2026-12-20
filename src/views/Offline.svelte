<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import Notice from '../components/Notice.svelte';
</script>

<div class="page">
  <PageHeader
    eyebrow="Offline"
    title="Gespeicherte Übungen"
    subtitle="Diese Aufnahmen kannst du auch ohne Internet anhören."
  />
  <div class="content">
    <Notice icon="download" title="Kommt in Etappe 4" text="Hier siehst du dann deine gespeicherten Aufnahmen und den belegten Platz." />
  </div>
</div>

<style>
  .content {
    margin-top: 28px;
  }
</style>
