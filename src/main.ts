// Schriften werden mit der App ausgeliefert – keine Anfragen an Google.
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/inter/wght.css';
import './styles/tokens.css';
import './styles/themes.css';
import './styles/base.css';

import { mount } from 'svelte';
import App from './App.svelte';
import { initOffline } from './lib/offline.svelte';
import { setupPwa } from './pwa';
import { startCourse } from './lib/course.svelte';
import { initInstall } from './lib/install.svelte';

initInstall();
startCourse();
mount(App, { target: document.getElementById('app')! });
initOffline();
setupPwa();
