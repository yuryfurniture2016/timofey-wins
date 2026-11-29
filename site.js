const releases = 'https://github.com/yuryfurniture2016/timofey-wins/releases/download/v.1.pipiska';
const gifts = {
  shoes: { name: 'Тапки', file: 'tapochki.glb', size: '142,5 МБ', orbit: '21deg 68deg 105%' },
  head: { name: 'Башка', file: 'head.of.glb', size: '150,9 МБ', orbit: '13deg 84deg 105%' },
  suit: {
    name: 'Костюмчик',
    file: 'tripo_pbr_model_fa3e3faf-ad8b-4a44-81b9-c98f3c1d707a_meshopt.5.glb',
    size: '32,9 МБ',
    orbit: '70deg 80deg 112%',
  },
  card: { name: 'Roblox Gift Card' },
};

const byId = (id) => document.getElementById(id);
const openGifts = byId('open-gifts');
const collection = byId('collection');
const giftPanel = byId('gift-panel');
const modelPanel = byId('model-panel');
const giftCard = byId('gift-card');
const giftTitle = byId('gift-title');
const shell = byId('viewer-shell');
const viewer = byId('viewer');
const stage = byId('view-stage');
const status = byId('view-status');
const poster = byId('view-poster');
const retry = byId('retry');
const reset = byId('reset-view');
const rotationButton = byId('auto-rotate');
const expand = byId('expand-viewer');
const close = byId('close-viewer');
const selections = [...document.querySelectorAll('button[data-gift]')];
const downloads = [byId('download'), byId('modal-download')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const staticMode = byId('static-mode');

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The controls still work for this visit when storage is unavailable.
  }
}

const stillImages = [...document.querySelectorAll('picture source')];
function applyStaticMode() {
  document.documentElement.classList.toggle('static-mode', staticMode.checked);
  for (const source of stillImages) {
    source.media = staticMode.checked ? 'all' : 'not all';
  }
}
function updateMotionPreference() {
  const saved = readPreference('timofey:static');
  staticMode.checked = saved === null ? motion.matches : saved === '1';
  applyStaticMode();
  if (motion.matches) {
    rotationEnabled = false;
    syncRotation();
  }
}

function revealCollection(visit = false) {
  const first = collection.hidden;
  collection.hidden = false;
  openGifts.setAttribute('aria-expanded', 'true');
  if (!visit) return;

  writePreference('timofey:gifts', '1');
  if (first && !staticMode.checked) collection.classList.add('revealed');
  const heading = byId('collection-title');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

let selection;
let activeLoad;
let decoding = Promise.resolve();
let viewerModule;
let displayURL;
let cardVisited = false;
let rotationEnabled = !motion.matches;
let lockedScroll;
const activePointers = new Set();
const modelCache = new Map();

function ensureViewer() {
  if (!viewerModule) {
    window.ModelViewerElement = {
      meshoptDecoderLocation: new URL('./assets/vendor/meshopt_decoder.js', import.meta.url).href,
    };
    viewerModule = import('./assets/vendor/model-viewer.min.js').catch((error) => {
      viewerModule = undefined;
      throw error;
    });
  }
  return viewerModule;
}

function syncRotation() {
  rotationButton.setAttribute('aria-pressed', String(rotationEnabled));
  viewer.autoRotate = rotationEnabled && stage.dataset.state === 'ready' &&
    !modelPanel.hidden && activePointers.size === 0;
}

function setStage(state, message = '') {
  stage.dataset.state = state;
  status.textContent = message;
  retry.hidden = state !== 'error';
  reset.disabled = state !== 'ready';
  viewer.cameraControls = state === 'ready';
  syncRotation();
}

function resetView() {
  viewer.cameraOrbit = gifts[selection].orbit;
  viewer.cameraTarget = 'auto auto auto';
  viewer.fieldOfView = '30deg';
  // These properties describe the starting view. Gestures change the live camera.
  viewer.requestUpdate('cameraOrbit', null);
  viewer.requestUpdate('cameraTarget', null);
  viewer.requestUpdate('fieldOfView', null);
  viewer.resetTurntableRotation();
  viewer.jumpCameraToGoal();
}

function attachModel(url) {
  if (displayURL === url && viewer.loaded) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const onLoad = (event) => {
      if (event.detail.url !== url) return;
      cleanup();
      displayURL = url;
      resolve();
    };
    const onError = (event) => {
      cleanup();
      displayURL = undefined;
      reject(event.detail?.sourceError || new Error('The 3D viewer failed to load'));
    };
    function cleanup() {
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
    }
    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    viewer.src = url;
  });
}

async function getModelURL(key, signal, refresh) {
  const cached = modelCache.get(key);
  if (cached && !refresh) return cached;

  const response = await fetch(`./assets/models/${key}.glb`, {
    signal,
    cache: refresh ? 'reload' : 'default',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const blob = await response.blob();
  signal.throwIfAborted();
  const url = URL.createObjectURL(blob);
  if (cached) URL.revokeObjectURL(cached);
  modelCache.set(key, url);
  return url;
}

async function loadModel(key, refresh = false) {
  const controller = new AbortController();
  activeLoad = controller;
  const { signal } = controller;
  setStage('loading', 'Загружаем 3D-модель…');
  try {
    const [, url] = await Promise.all([ensureViewer(), getModelURL(key, signal, refresh)]);
    // The shared viewer finishes any decode it has already started before it
    // switches sources. Only the current selection can change the panel state.
    const job = decoding.then(async () => {
      signal.throwIfAborted();
      await attachModel(url);
      signal.throwIfAborted();
      if (viewer.updateComplete) await viewer.updateComplete;
      signal.throwIfAborted();
      resetView();
      await viewer.updateComplete;
      signal.throwIfAborted();
      setStage('ready', 'Модель готова');
    });
    decoding = job.catch(() => {});
    await job;
  } catch {
    if (!signal.aborted) setStage('error', 'Не удалось открыть 3D-модель.');
  }
}

function selectGift(key) {
  if (selection === key) return;
  activeLoad?.abort();
  activePointers.clear();
  selection = key;

  for (const button of selections) {
    button.setAttribute('aria-pressed', String(button.dataset.gift === key));
  }
  const gift = gifts[key];
  giftPanel.hidden = false;
  giftTitle.textContent = gift.name;
  modelPanel.hidden = key === 'card';
  giftCard.hidden = key !== 'card';
  downloads[0].hidden = key === 'card';

  if (key === 'card') {
    syncRotation();
    if (!cardVisited) {
      giftCard.querySelector('.gift-card-art').classList.add('first-visit');
      cardVisited = true;
    }
    return;
  }

  for (const link of downloads) {
    link.href = `${releases}/${gift.file}`;
    link.textContent = `Скачать GLB · ${gift.size}`;
  }
  poster.src = `./assets/posters/${key}.webp`;
  shell.setAttribute('aria-label', `3D-просмотр «${gift.name}»`);
  viewer.setAttribute('alt', `3D-модель «${gift.name}»`);
  loadModel(key);
}

function showExpanded() {
  lockedScroll = window.scrollY;
  document.body.style.setProperty('--locked-scroll', `-${lockedScroll}px`);
  document.body.classList.add('scroll-lock');
  viewer.setAttribute('touch-action', 'none');
  shell.close();
  shell.showModal();
  close.focus({ preventScroll: true });
}

function closeExpanded() {
  if (lockedScroll === undefined) return;
  shell.close();
  shell.setAttribute('open', '');
  viewer.setAttribute('touch-action', 'pan-y');
  document.body.classList.remove('scroll-lock');
  document.body.style.removeProperty('--locked-scroll');
  window.scrollTo(0, lockedScroll);
  lockedScroll = undefined;
  expand.focus({ preventScroll: true });
}

openGifts.addEventListener('click', () => revealCollection(true));
if (readPreference('timofey:gifts') === '1') revealCollection();

for (const button of selections) {
  button.addEventListener('click', () => selectGift(button.dataset.gift));
}
retry.addEventListener('click', () => loadModel(selection, true));
reset.addEventListener('click', resetView);
expand.addEventListener('click', showExpanded);
close.addEventListener('click', closeExpanded);
shell.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeExpanded();
});

rotationButton.addEventListener('click', () => {
  rotationEnabled = !rotationEnabled;
  syncRotation();
});
viewer.addEventListener('pointerdown', (event) => {
  activePointers.add(event.pointerId);
  syncRotation();
}, true);
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  window.addEventListener(type, (event) => {
    if (activePointers.delete(event.pointerId)) syncRotation();
  }, true);
}
window.addEventListener('blur', () => {
  activePointers.clear();
  syncRotation();
});
viewer.addEventListener('error', (event) => {
  if (event.detail?.type === 'webglcontextlost' && stage.dataset.state === 'ready') {
    displayURL = undefined;
    setStage('error', '3D-просмотр прервался.');
  }
});

staticMode.addEventListener('change', () => {
  writePreference('timofey:static', staticMode.checked ? '1' : '0');
  applyStaticMode();
});
motion.addEventListener('change', updateMotionPreference);
updateMotionPreference();
syncRotation();
