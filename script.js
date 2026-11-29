(() => {
  'use strict';

  const choicePanel = document.getElementById('choicePanel');
  const sessionPanel = document.getElementById('sessionPanel');
  let likeButton = document.getElementById('likeButton');
  const changeChoice = document.getElementById('changeChoice');
  const roundState = document.getElementById('roundState');
  const sessionTitle = document.getElementById('sessionTitle');
  const progressCaption = document.getElementById('progressCaption');
  const progressValue = document.getElementById('progressValue');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const progressHint = document.getElementById('progressHint');
  const roundSizeLabel = document.getElementById('roundSizeLabel');
  const nextStepLabel = document.getElementById('nextStepLabel');
  const stageNote = document.getElementById('stageNote');
  const historyList = document.getElementById('historyList');
  const totalCount = document.getElementById('totalCount');

  const numberFormat = new Intl.NumberFormat('en-US');

  let roundSize = 10n;
  let roundNumber = 1n;
  let completedInRound = 0n;
  let totalPresses = 0n;
  let roundIsComplete = false;
  let currentHistoryGrid = null;
  let currentRoundCard = null;

  function formatBigInt(value) {
    return numberFormat.format(value);
  }

  function createRoundHistory(round) {
    const card = document.createElement('section');
    card.className = 'round-history';
    card.setAttribute('aria-label', `Round ${round.toString()} button history`);

    const heading = document.createElement('div');
    heading.className = 'round-history-head';

    const title = document.createElement('span');
    title.textContent = `ROUND ${formatBigInt(round)}`;

    const count = document.createElement('span');
    count.className = 'round-history-count';
    count.textContent = `0 / ${formatBigInt(roundSize)}`;

    heading.append(title, count);

    const grid = document.createElement('div');
    grid.className = 'history-grid';

    card.append(heading, grid);
    historyList.appendChild(card);

    currentRoundCard = card;
    currentHistoryGrid = grid;
    return { card, count };
  }

  let currentRoundCount = null;

  function updateProgress() {
    const percent = Number(completedInRound) / Number(roundSize) * 100;
    const roundedPercent = Math.max(0, Math.min(100, percent));

    progressFill.style.width = `${roundedPercent}%`;
    progressTrack.setAttribute('aria-valuenow', String(Math.round(roundedPercent)));
    progressValue.textContent = `${formatBigInt(completedInRound)} / ${formatBigInt(roundSize)}`;
    progressHint.textContent = `${Math.round(roundedPercent)}% completed`;
    progressCaption.textContent = roundIsComplete
      ? `ROUND ${formatBigInt(roundNumber)} COMPLETE`
      : `ROUND ${formatBigInt(roundNumber)} PROGRESS`;
    roundState.textContent = roundIsComplete
      ? `ROUND ${formatBigInt(roundNumber)} COMPLETE`
      : `ROUND ${formatBigInt(roundNumber)}`;
    sessionTitle.textContent = roundIsComplete
      ? 'Another round is ready.'
      : 'Your sequence is active.';
    if (currentRoundCount) {
      currentRoundCount.textContent = `${formatBigInt(completedInRound)} / ${formatBigInt(roundSize)}`;
    }
    totalCount.textContent = `${formatBigInt(totalPresses)} PRESSES`;
  }

  function updateNextButton() {
    const displayRound = roundIsComplete ? roundNumber + 1n : roundNumber;
    const displayStep = roundIsComplete ? 1n : completedInRound + 1n;
    nextStepLabel.textContent = `ROUND ${formatBigInt(displayRound)} · STEP ${formatBigInt(displayStep)}`;
    stageNote.textContent = roundIsComplete
      ? `Round ${formatBigInt(roundNumber)} is complete. Press again to begin the next round.`
      : 'Press once. Your next button will appear.';
    likeButton.setAttribute('aria-label', `Like and reveal round ${displayRound.toString()}, step ${displayStep.toString()}`);
  }

  function startSequence(size) {
    roundSize = BigInt(size);
    roundNumber = 1n;
    completedInRound = 0n;
    totalPresses = 0n;
    roundIsComplete = false;
    currentHistoryGrid = null;
    currentRoundCard = null;
    currentRoundCount = null;

    historyList.replaceChildren();
    choicePanel.hidden = true;
    sessionPanel.hidden = false;
    roundSizeLabel.textContent = `${formatBigInt(roundSize)} PRESSES PER ROUND`;
    createRoundHistory(roundNumber);
    currentRoundCount = currentRoundCard.querySelector('.round-history-count');
    updateProgress();
    updateNextButton();
  }

  function addCompletedButton(round, step) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'history-button';
    item.disabled = true;
    item.setAttribute('aria-label', `Completed like button, round ${round.toString()}, step ${step.toString()}`);

    const label = document.createElement('span');
    label.className = 'history-button-label';
    label.textContent = 'LIKED';

    const meta = document.createElement('span');
    meta.className = 'history-button-step';
    meta.textContent = `#${formatBigInt(step)}`;

    const heart = document.createElement('span');
    heart.className = 'history-heart';
    heart.setAttribute('aria-hidden', 'true');
    heart.textContent = '♥';

    item.append(heart, label, meta);
    currentHistoryGrid.appendChild(item);
  }

  function completeCurrentRound() {
    roundIsComplete = true;
    const banner = document.createElement('div');
    banner.className = 'round-complete';
    banner.textContent = `ROUND ${formatBigInt(roundNumber)} COMPLETE — THE NEXT ROUND IS READY`;
    historyList.appendChild(banner);
  }

  function revealNextButton() {
    const previousButton = likeButton;
    const keepFocus = document.activeElement === previousButton;
    const nextButton = previousButton.cloneNode(true);
    nextButton.classList.remove('next-arrival');
    previousButton.replaceWith(nextButton);
    likeButton = nextButton;
    likeButton.addEventListener('click', handleLike);
    likeButton.classList.add('next-arrival');
    if (keepFocus) likeButton.focus({ preventScroll: true });
  }

  function handleLike() {
    if (roundIsComplete) {
      roundNumber += 1n;
      completedInRound = 0n;
      roundIsComplete = false;
      createRoundHistory(roundNumber);
      currentRoundCount = currentRoundCard.querySelector('.round-history-count');
    }

    const pressedRound = roundNumber;
    const pressedStep = completedInRound + 1n;

    addCompletedButton(pressedRound, pressedStep);
    completedInRound += 1n;
    totalPresses += 1n;

    if (completedInRound === roundSize) {
      completeCurrentRound();
    }

    updateProgress();
    revealNextButton();
    updateNextButton();
  }

  document.querySelectorAll('[data-round]').forEach((button) => {
    button.addEventListener('click', () => startSequence(button.dataset.round));
  });

  likeButton.addEventListener('click', handleLike);

  changeChoice.addEventListener('click', () => {
    sessionPanel.hidden = true;
    choicePanel.hidden = false;
    historyList.replaceChildren();
  });
})();
