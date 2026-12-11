const phases = { work: 45, rest: 15, reset: 60, stretch: 30 };
let selectedPhase = 'work',
  remaining = phases.work,
  running = false,
  deadline = 0,
  ticker,
  frame;
const play = document.querySelector('#play');
const clock = document.querySelector('.clock');
const demo = document.querySelector('#demo');
const status = document.querySelector('#timer-status');
const stretch = document.querySelector('#stretch');
const finish = document.querySelector('.rainbow-finish');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function paint() {
  const progress = 1 - remaining / phases[selectedPhase];
  demo.style.setProperty('--progress', progress * 100 + '%');
  const seconds = Math.ceil(remaining);
  const label = `${seconds} seconds`;
  if (clock.getAttribute('aria-label') === label) return;
  document.querySelector('#minutes').textContent = String(Math.floor(seconds / 60)).padStart(2, '0');
  document.querySelector('#seconds').textContent = String(seconds % 60).padStart(2, '0');
  clock.setAttribute('aria-label', label);
}
function stop() {
  running = false;
  clearInterval(ticker);
  demo.classList.remove('running', 'paused');
  play.textContent = 'Start';
  play.setAttribute('aria-label', 'Start timer preview');
  stretch.disabled = false;
}
function clearFinish() {
  cancelAnimationFrame(frame);
  finish.classList.remove('visible', 'still');
}
// Mirrors the app's 7.5-second, layered angular-gradient finish and stepped sweep.
function celebrate() {
  clearFinish();
  finish.classList.add('visible');
  const started = performance.now();
  const stops = [0, 0.12, 0.26, 0.43, 0.61, 0.78, 1];
  function draw(now) {
    const progress = Math.min((now - started) / 7500, 1);
    if (reducedMotion.matches) {
      finish.classList.add('still');
    } else {
      finish.classList.remove('still');
      const upper = stops.findIndex((stop) => progress <= stop);
      const lower = stops[Math.max(0, upper - 1)];
      const span = Math.max(stops[upper] - lower, 0.0001);
      const local = (progress - lower) / span;
      const eased = local < 0.65 ? local * 0.45 : 0.2925 + ((local - 0.65) / 0.35) * 0.7075;
      const stepped = lower + span * eased;
      finish.style.setProperty('--sweep', `${stepped * 420}deg`);
      finish.style.setProperty('--reverse', `${-140 + stepped * 340}deg`);
      finish.style.setProperty('--accent', `${110 - stepped * 290}deg`);
      finish.style.setProperty('--fade', 1 - progress);
      finish.style.setProperty('--glow', Math.sin(progress * Math.PI) * 0.5);
    }
    if (progress < 1) frame = requestAnimationFrame(draw);
    else clearFinish();
  }
  frame = requestAnimationFrame(draw);
}
function tick() {
  remaining = Math.max(0, (deadline - Date.now()) / 1000);
  paint();
  if (remaining === 0) {
    stop();
    demo.dataset.phase = 'finished';
    status.textContent =
      selectedPhase === 'stretch'
        ? 'A little better. Take that feeling with you.'
        : 'Nicely done. Ready to go again?';
    celebrate();
  }
}
function start() {
  clearFinish();
  if (!remaining) remaining = phases[selectedPhase];
  demo.dataset.phase = selectedPhase;
  running = true;
  deadline = Date.now() + remaining * 1000;
  demo.classList.remove('paused');
  demo.classList.add('running');
  play.textContent = 'Pause';
  play.setAttribute('aria-label', 'Pause timer preview');
  stretch.disabled = selectedPhase === 'stretch';
  status.textContent =
    selectedPhase === 'stretch'
      ? 'Your half-minute. Move gently, at your own pace.'
      : 'A taste of the timer. Your workout lives in the app.';
  ticker = setInterval(tick, 150);
  paint();
}
function selectPhase(name) {
  stop();
  clearFinish();
  selectedPhase = name;
  remaining = phases[name];
  demo.dataset.phase = name;
  document.querySelectorAll('.phase').forEach((button) => {
    const selected = button.dataset.phase === name;
    button.setAttribute('aria-pressed', String(selected));
  });
  status.textContent = 'A taste of the timer. Your workout lives in the app.';
  paint();
}
play.addEventListener('click', () => {
  if (running) {
    tick();
    if (!running) return;
    stop();
    demo.classList.add('paused');
    play.textContent = 'Resume';
    play.setAttribute('aria-label', 'Resume timer preview');
    status.textContent = 'Paused. Continue when you’re ready.';
  } else start();
});
document
  .querySelectorAll('.phase')
  .forEach((button) => button.addEventListener('click', () => selectPhase(button.dataset.phase)));
stretch.addEventListener('click', () => {
  selectPhase('stretch');
  start();
  clock.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && running) tick();
});
const cat = document.querySelector('.studio-cat');
let catTimeout;
cat.addEventListener('click', () => {
  if (cat.classList.contains('wink')) return;
  cat.classList.add('wink');
  document.querySelector('#cat-status').textContent = 'You can hear me, can’t you?';
  clearTimeout(catTimeout);
  catTimeout = setTimeout(() => {
    cat.classList.remove('wink');
    document.querySelector('#cat-status').textContent = '';
  }, 2500);
});
document.querySelector('#year').textContent = new Date().getFullYear();
