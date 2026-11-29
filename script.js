(() => {
  'use strict';

  // All successful sequences finish at the original ZYRTHALON website.
  const DESTINATION = 'https://infiniteprofile.github.io/ZYRTHALON/';
  const INITIAL_BUTTONS = 24;
  const APPEND_BATCH = 12;

  const intro = document.getElementById('intro');
  const challenge = document.getElementById('challenge');
  const universe = document.getElementById('buttonUniverse');
  const progressArea = document.getElementById('progressArea');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const countDisplay = document.getElementById('countDisplay');
  const modeLabel = document.getElementById('modeLabel');
  const instruction = document.getElementById('instruction');
  const loadingEdge = document.getElementById('loadingEdge');
  const backButton = document.getElementById('backButton');

  let target = 0;
  let activated = 0;
  let nextButtonId = 0;
  let isRedirecting = false;
  let observer = null;

  function goToDestination() {
    if (isRedirecting) return;
    isRedirecting = true;
    instruction.textContent = 'Sequence complete. Entering ZYRTHALON…';
    window.location.assign(DESTINATION);
  }

  function updateProgress() {
    countDisplay.textContent = activated.toLocaleString('en-US');
    if (target > 1) {
      const percent = Math.min(100, (activated / target) * 100);
      progressFill.style.width = `${percent}%`;
      progressText.textContent = `${activated.toLocaleString('en-US')} / ${target.toLocaleString('en-US')}`;
      progressTrack.setAttribute('aria-valuenow', String(activated));
    }
  }

  function createButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'infinite-button';
    button.dataset.buttonId = String(++nextButtonId);
    button.textContent = 'ACTIVATE';
    button.setAttribute('aria-label', `Activate button ${nextButtonId}`);
    button.addEventListener('click', () => activate(button), { once: true });
    return button;
  }

  function appendButtons(amount) {
    if (isRedirecting || activated >= target) return;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < amount; i += 1) fragment.appendChild(createButton());
    universe.appendChild(fragment);
  }

  function activate(button) {
    if (isRedirecting || button.disabled || activated >= target) return;
    button.disabled = true;
    button.classList.add('used');
    button.textContent = 'ACTIVATED';
    activated += 1;
    updateProgress();

    if (activated >= target) {
      if (observer) observer.disconnect();
      loadingEdge.hidden = true;
      goToDestination();
      return;
    }

    // Keep a continuous supply of fresh, individually clickable buttons.
    appendButtons(1);
  }

  function startMode(selectedTarget) {
    target = selectedTarget;
    activated = 0;
    nextButtonId = 0;
    isRedirecting = false;
    universe.replaceChildren();
    if (observer) observer.disconnect();

    intro.hidden = true;
    challenge.hidden = false;
    modeLabel.textContent = `${target.toLocaleString('en-US')} CLICK${target === 1 ? '' : 'S'} SEQUENCE`;

    // The one-click choice has a single direct-entry button and no progress bar.
    if (target === 1) {
      progressArea.hidden = true;
      countDisplay.textContent = '0';
      instruction.textContent = 'Press the button once to enter ZYRTHALON.';
      loadingEdge.hidden = true;
      appendButtons(1);
      return;
    }

    progressArea.hidden = false;
    loadingEdge.hidden = false;
    instruction.textContent = `Activate any ${target.toLocaleString('en-US')} buttons to enter ZYRTHALON.`;
    updateProgress();
    appendButtons(INITIAL_BUTTONS);

    // Pre-render further buttons as the visitor approaches the bottom of the stream.
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) appendButtons(APPEND_BATCH);
      }, { root: null, rootMargin: '900px 0px', threshold: 0 });
      observer.observe(loadingEdge);
    }
  }

  document.querySelectorAll('[data-mode]').forEach(choice => {
    choice.addEventListener('click', () => startMode(Number(choice.dataset.mode)));
  });

  backButton.addEventListener('click', () => {
    if (observer) observer.disconnect();
    target = 0;
    activated = 0;
    universe.replaceChildren();
    challenge.hidden = true;
    intro.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
