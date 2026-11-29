(() => {
  'use strict';
  const MAIN_URL = 'https://infiniteprofile.github.io/ZYRTHALON/';
  const BATCH_SIZE = 24;
  const state = { mode: 0, target: 0n, completed: 0n, round: 1n, nextId: 1n, direct: false, loading: false };
  const $ = (id) => document.getElementById(id);
  const intro = $('intro'), experience = $('experience'), stream = $('buttonStream'), sentinel = $('streamSentinel');
  const choices = document.querySelectorAll('.choice');

  function formatBig(value) { return value.toLocaleString('en-US'); }
  function createButton(id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'like-button';
    button.dataset.id = id.toString();
    button.innerHTML = '<span class="like-left"><span class="heart" aria-hidden="true">♥</span><span class="like-text">LIKE</span></span><span class="button-index">#' + formatBig(id) + '</span>';
    if (state.direct) {
      button.setAttribute('aria-label', 'Open the ZYRTHALON main website');
    } else {
      button.addEventListener('click', () => completeClick(button));
    }
    return button;
  }
  function appendBatch() {
    if (state.loading) return;
    state.loading = true;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < BATCH_SIZE; i++) {
      fragment.appendChild(createButton(state.nextId));
      state.nextId++;
    }
    stream.appendChild(fragment);
    $('loadedCount').textContent = formatBig(state.nextId - 1n).padStart(3, '0');
    state.loading = false;
  }
  function completeClick(button) {
    if (button.disabled || state.direct) return;
    button.disabled = true;
    button.classList.add('used');
    button.querySelector('.like-text').textContent = 'LIKED';
    state.completed++;
    updateProgress();
    if (state.completed >= state.target) {
      state.round++;
      state.completed = 0n;
      updateRound();
      const notice = document.createElement('div');
      notice.className = 'round-notice';
      notice.textContent = 'ROUND COMPLETE · ROUND ' + formatBig(state.round) + ' BEGINS';
      stream.insertBefore(notice, stream.firstChild);
      window.setTimeout(() => notice.remove(), 2200);
    }
  }
  function updateProgress() {
    const pct = Number((state.completed * 10000n) / state.target) / 100;
    $('progressCount').textContent = formatBig(state.completed);
    $('progressFill').style.width = Math.min(100, pct) + '%';
    $('progressBar').setAttribute('aria-valuenow', String(state.completed));
  }
  function updateRound() {
    $('round').textContent = formatBig(state.round);
    updateProgress();
  }
  function startMode(mode) {
    state.mode = mode;
    state.target = BigInt(mode);
    state.completed = 0n;
    state.round = 1n;
    state.nextId = 1n;
    state.direct = mode === 1;
    stream.replaceChildren();
    intro.hidden = true;
    experience.hidden = false;
    experience.classList.toggle('direct-mode', state.direct);
    $('modeHeading').textContent = state.direct ? 'DIRECT LINK' : mode === 10 ? 'TEN CLICKS' : mode === 100 ? 'HUNDRED CLICKS' : 'THOUSAND CLICKS';
    $('progressWrap').hidden = state.direct;
    $('progressTarget').textContent = formatBig(state.target);
    $('progressBar').setAttribute('aria-valuemax', String(mode));
    $('feedLabel').textContent = state.direct ? 'INFINITE DIRECT LINKS' : 'INFINITE BUTTON STREAM';
    $('streamNote').textContent = state.direct ? 'EVERY BUTTON OPENS THE MAIN ZYRTHALON WEBSITE' : 'SCROLL TO REVEAL MORE · THE STREAM NEVER ENDS';
    updateRound();
    appendBatch();
    appendBatch();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  choices.forEach((choice) => choice.addEventListener('click', () => startMode(Number(choice.dataset.mode))));
  $('back').addEventListener('click', () => {
    experience.hidden = true;
    intro.hidden = false;
    stream.replaceChildren();
    state.mode = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting) && !experience.hidden) appendBatch();
  }, { rootMargin: '900px 0px' }) : null;
  if (observer) observer.observe(sentinel);
  else window.addEventListener('scroll', () => {
    if (!experience.hidden && sentinel.getBoundingClientRect().top < window.innerHeight + 900) appendBatch();
  }, { passive: true });
  stream.addEventListener('click', (event) => {
    if (state.direct && event.target.closest('.like-button')) window.location.assign(MAIN_URL);
  });
})();
