(() => {
  'use strict';
  const DESTINATION = 'https://infiniteprofile.github.io/ZYRTHALON/';
  const BATCH_SIZE = 36;
  const intro = document.getElementById('intro');
  const journey = document.getElementById('journey');
  const grid = document.getElementById('gateGrid');
  const sentinel = document.getElementById('sentinel');
  const progressWrap = document.getElementById('progressWrap');
  const progressFill = document.getElementById('progressFill');
  const progressCount = document.getElementById('progressCount');
  const journeyMode = document.getElementById('journeyMode');
  const journeyHint = document.getElementById('journeyHint');
  const modalStack = document.getElementById('modalStack');
  const exitButton = document.getElementById('exitJourney');
  let target = 1;
  let completed = 0;
  let collectionSerial = 0;
  let activeCollection = null;
  let observer = null;
  let redirecting = false;

  const firstNames = ['Astra','Vael','Nyx','Kael','Zara','Orin','Veyra','Soren','Azra','Kairo','Liora','Zev','Arden','Mira','Thalen','Riven','Aeris','Drax','Selene','Noctis','Eryx','Vesper','Alaric','Cyran'];
  const lastNames = ['Voss','Ardent','Nocturne','Vale','Thorne','Veyron','Draven','Solari','Kestrel','Ravenn','Aether','Morrow','Dusk','Astral','Corven','Onyx','Eclipse','Sable','Orion','Valk'];
  const realms = ['OBSIDIAN SECTOR','CRIMSON DISTRICT','THE OUTER VEIL','NEXUS ARCHIVE','DUSK FRONTIER','VOID TERRITORY'];
  const pick = (arr, n) => arr[n % arr.length];
  function hash(text) { let h = 2166136261; for (let i=0;i<text.length;i++) { h ^= text.charCodeAt(i); h = Math.imul(h,16777619); } return h >>> 0; }
  function profileFor(collectionId, index) {
    const seed = hash(`${collectionId}:${index}:ZYRTHALON`);
    const name = `${pick(firstNames, seed)} ${pick(lastNames, seed >>> 5)}`;
    const id = (BigInt(collectionId + 1) * 1000000000000n + BigInt(index + 1)).toString();
    return {name, id, realm:pick(realms, seed >>> 11), serial:index + 1};
  }
  function makeCard(profile, onChoose, compact=false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gate-card';
    button.innerHTML = `<span class="gate-index"></span><span class="gate-name"></span><span class="gate-sub"></span>`;
    button.querySelector('.gate-index').textContent = `IDENTITY ${String(profile.serial).padStart(4,'0')}`;
    button.querySelector('.gate-name').textContent = profile.name;
    button.querySelector('.gate-sub').textContent = profile.realm;
    button.setAttribute('aria-label', `Open ${profile.name}, ${profile.realm}`);
    button.addEventListener('click', () => onChoose(profile));
    return button;
  }
  function updateProgress() {
    if (target === 1) return;
    progressCount.textContent = `${completed} / ${target}`;
    progressFill.style.width = `${Math.min(100, completed / target * 100)}%`;
  }
  function stopObserver() { if (observer) observer.disconnect(); observer = null; }
  function createCollection(container, collectionId, choose, isModal=false) {
    const state = {container, collectionId, nextIndex:0, choose, isModal, sentinel:null, observer:null};
    const marker = document.createElement('div');
    marker.className = isModal ? 'modal-sentinel' : 'load-sentinel';
    state.sentinel = marker;
    function appendBatch() {
      const frag = document.createDocumentFragment();
      for (let i=0; i<BATCH_SIZE; i++) {
        const profile = profileFor(collectionId, state.nextIndex++);
        frag.appendChild(makeCard(profile, choose, isModal));
      }
      container.insertBefore(frag, marker);
    }
    container.appendChild(marker);
    appendBatch();
    if ('IntersectionObserver' in window) {
      state.observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) appendBatch();
      }, {root:isModal ? container.closest('.gate-modal-inner') : null, rootMargin:'900px 0px'});
      state.observer.observe(marker);
    } else {
      let ticking = false;
      const root = isModal ? container.closest('.gate-modal-inner') : window;
      const check = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const r = marker.getBoundingClientRect();
          const near = isModal ? r.top < root.getBoundingClientRect().bottom + 900 : r.top < innerHeight + 900;
          if (near) appendBatch();
        });
      };
      (isModal ? root : window).addEventListener('scroll', check, {passive:true});
      if (isModal) root.addEventListener('scroll', check, {passive:true});
      window.addEventListener('resize', check, {passive:true});
      state.observer = {disconnect(){(isModal ? root : window).removeEventListener('scroll',check);window.removeEventListener('resize',check);}};
    }
    return state;
  }
  function redirectToMain() {
    if (redirecting) return;
    redirecting = true;
    document.body.classList.add('redirecting');
    window.location.assign(DESTINATION);
  }
  function showNextCollection() {
    // A selection is one completed gate. The final selection goes directly to the main site.
    completed++;
    updateProgress();
    if (completed >= target) { redirectToMain(); return; }
    openNextPopup();
  }
  function openNextPopup() {
    collectionSerial++;
    const modal = document.createElement('section');
    modal.className = 'gate-modal';
    modal.setAttribute('role','dialog');
    modal.setAttribute('aria-modal','true');
    modal.setAttribute('aria-label', `Infinite identity collection ${completed + 1}`);
    const inner = document.createElement('div');
    inner.className = 'gate-modal-inner';
    const top = document.createElement('div');
    top.className = 'modal-top';
    const copy = document.createElement('div');
    const eyebrow = document.createElement('p'); eyebrow.className='eyebrow'; eyebrow.textContent = `GATE ${completed + 1} OF ${target}`;
    const title = document.createElement('h3'); title.textContent = 'Another infinite collection.';
    const desc = document.createElement('p'); desc.textContent = 'Choose any identity. Your selection opens the next collection.';
    copy.append(eyebrow,title,desc);
    top.append(copy);
    const p = document.createElement('div'); p.className='modal-progress';
    if (target === 1) p.hidden = true;
    const meta = document.createElement('div'); meta.className='progress-meta';
    const label=document.createElement('span');label.textContent='JOURNEY PROGRESS';
    const count=document.createElement('strong');count.textContent=`${completed} / ${target}`;
    meta.append(label,count);
    const track=document.createElement('div');track.className='progress-track';
    const fill=document.createElement('div');fill.className='progress-fill';fill.style.width=`${completed/target*100}%`;track.append(fill);p.append(meta,track);
    const cards=document.createElement('div');cards.className='modal-grid';
    const hint=document.createElement('p');hint.className='modal-hint';hint.textContent='SCROLL TO DISCOVER MORE IDENTITIES · THIS COLLECTION HAS NO END';
    inner.append(top,p,cards,hint);modal.appendChild(inner);modalStack.appendChild(modal);
    createCollection(cards, collectionSerial, () => { showNextCollection(); }, true);
    close.focus({preventScroll:true});
  }
  function startJourney(count) {
    target = count;
    completed = 0;
    collectionSerial = 0;
    redirecting = false;
    intro.hidden = true;
    journey.hidden = false;
    modalStack.replaceChildren();
    grid.replaceChildren();
    journeyMode.textContent = count === 1 ? 'ONE GATE · DIRECT ENTRY' : `${count.toLocaleString()} GATE JOURNEY`;
    journeyHint.textContent = count === 1 ? 'Choose any identity. One selection takes you directly to ZYRTHALON.' : 'Choose any identity to open a new infinite collection. Complete the selected number of gates to enter ZYRTHALON.';
    progressWrap.hidden = count === 1;
    progressFill.style.width = '0%';
    updateProgress();
    activeCollection = createCollection(grid, 0, () => showNextCollection(), false);
    window.scrollTo({top:0,behavior:'instant'});
  }
  document.querySelectorAll('.choice').forEach(button => button.addEventListener('click', () => startJourney(Number(button.dataset.count))));
  exitButton.addEventListener('click', () => {
    stopObserver();
    modalStack.replaceChildren();grid.replaceChildren();journey.hidden=true;intro.hidden=false;completed=0;target=1;
    window.scrollTo({top:0,behavior:'instant'});
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modalStack.lastElementChild) modalStack.lastElementChild.remove();
  });
})();
