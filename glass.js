// Move the light along the glass, including when the pointer crosses the hollow centre.
const glass = document.querySelector('.glass');
const rim = glass.querySelector('#rim');
const view = glass.querySelector('svg').viewBox.baseVal;
const light = glass.querySelector('#light');
const spark = glass.querySelector('.spark');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let rimLength;
let samples;
let position = 0;
let target = 0;
let frameId;
let fadeTimer;
let sweeping = false;
let hovering = false;
let interacted = false;

// Measure on first use so a saved Classic preference can hide the SVG at launch.
function measureRim() {
  if (samples) return;
  rimLength = rim.getTotalLength();
  const count = 180;
  samples = Array.from({ length: count }, (_, i) => rim.getPointAtLength((rimLength * i) / count));
}

function illuminate(turn) {
  position = turn - Math.floor(turn);
  const point = rim.getPointAtLength(position * rimLength);
  light.setAttribute('cx', point.x);
  light.setAttribute('cy', point.y);
  spark.setAttribute('transform', `translate(${point.x} ${point.y})`);
  glass.classList.add('lit');
}

function fade() {
  glass.classList.remove('lit');
}

function follow() {
  // Take the shorter route around the closed loop, even across its starting point.
  const difference = target - position;
  const distance = difference - Math.round(difference);
  const settled = Math.abs(distance) < 0.001;
  illuminate(settled ? target : position + distance * 0.24);
  if (!settled) frameId = requestAnimationFrame(follow);
}

function aim(event) {
  if (!event.isPrimary) return;
  interacted = true;
  measureRim();
  hovering = event.pointerType !== 'touch';
  const bounds = glass.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) * view.width) / bounds.width;
  const y = ((event.clientY - bounds.top) * view.height) / bounds.height;
  let nearest = Infinity;
  samples.forEach((point, index) => {
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distance < nearest) {
      nearest = distance;
      target = index / samples.length;
    }
  });
  sweeping = false;
  clearTimeout(fadeTimer);
  cancelAnimationFrame(frameId);
  if (reduceMotion.matches || !glass.classList.contains('lit')) illuminate(target);
  else frameId = requestAnimationFrame(follow);
}

function release() {
  hovering = false;
  if (sweeping) return;
  cancelAnimationFrame(frameId);
  fade();
}

function sweep() {
  measureRim();
  cancelAnimationFrame(frameId);
  clearTimeout(fadeTimer);
  const start = position;
  const began = performance.now();
  sweeping = !reduceMotion.matches;
  if (!sweeping) {
    illuminate(target);
    fadeTimer = setTimeout(fade, 650);
    return;
  }

  function travel(now) {
    const progress = Math.min(1, Math.max(0, (now - began) / 1900));
    illuminate(start + progress - Math.sin(2 * Math.PI * progress) * 0.08);
    if (progress < 1 && !reduceMotion.matches && glass.getClientRects().length) {
      frameId = requestAnimationFrame(travel);
      return;
    }
    sweeping = false;
    if (hovering && !reduceMotion.matches) follow();
    else fade();
  }
  frameId = requestAnimationFrame(travel);
}

glass.addEventListener('pointermove', aim);
glass.addEventListener('pointerdown', aim);
glass.addEventListener('pointerleave', release);
glass.addEventListener('pointercancel', release);
glass.addEventListener('click', () => {
  interacted = true;
  sweep();
});

// A single pass hints at the interaction. The logo rests between gestures.
window.addEventListener('load', () => {
  if (!interacted && !reduceMotion.matches && glass.getClientRects().length) sweep();
});
