// Film players. Video is never fetched until its frame is near the viewport,
// plays only while visible, and waits for a tap when motion is reduced or
// data is being saved.
import { env } from './env.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function setup(root) {
  const video = root.querySelector('video');
  if (!video) return;
  const feature = root.dataset.filmMode === 'feature';
  const ctl = root.querySelector('[data-film-ctl]');
  const seek = root.querySelector('[data-film-seek]');
  const time = root.querySelector('[data-film-time]');
  const toggles = root.querySelectorAll('[data-film-toggle]');
  const autoplay = !env.reduce && !env.saveData;
  let visible = false;
  let wanted = autoplay;   // does the reader want it running?
  let seeking = false;

  video.removeAttribute('controls');
  video.muted = true;
  if (ctl) ctl.hidden = false;

  const label = () => {
    const playing = !video.paused;
    root.classList.toggle('is-playing', playing);
    toggles.forEach((b) => b.setAttribute('aria-label', playing ? 'Pause the film' : 'Play the film'));
  };

  const play = () => {
    const p = video.play();
    if (p && p.catch) p.catch(() => { wanted = false; label(); });
  };
  const sync = () => { if (visible && wanted) play(); else video.pause(); };

  video.addEventListener('playing', () => { root.classList.add('has-played'); label(); });
  video.addEventListener('pause', label);
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    if (seek && !seeking) {
      seek.value = String(Math.round((video.currentTime / video.duration) * 1000));
      seek.style.setProperty('--p', `${(video.currentTime / video.duration) * 100}%`);
    }
    if (time) time.textContent = fmt(video.currentTime);
  });

  toggles.forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    wanted = video.paused;
    if (wanted) play(); else video.pause();
  }));

  if (seek) {
    const apply = () => {
      if (!video.duration) return;
      video.currentTime = (Number(seek.value) / 1000) * video.duration;
      seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
    };
    seek.addEventListener('pointerdown', () => { seeking = true; if (video.readyState === 0) video.load(); });
    seek.addEventListener('input', apply);
    seek.addEventListener('change', () => { apply(); seeking = false; });
    seek.addEventListener('pointerup', () => { seeking = false; });
  }

  if (feature) {
    root.querySelector('.film__frame').addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      wanted = video.paused;
      if (wanted) play(); else video.pause();
    });
  }

  // Ambient films (inside cards) follow an "active" flag set by their parent
  // as well as visibility, so only the card in front is decoding video.
  root._film = {
    setActive(on) { root._active = on; visible = on && root._seen; sync(); },
    video
  };
  root._active = feature;
  root._seen = false;

  new IntersectionObserver(([entry]) => {
    root._seen = entry.isIntersecting;
    visible = root._seen && (feature || root._active !== false);
    if (entry.isIntersecting && video.preload === 'none' && wanted) video.preload = 'metadata';
    sync();
  }, { rootMargin: '120px 0px', threshold: 0.2 }).observe(root);

  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); else sync(); });
  label();
}

export function initFilms(root = document) {
  root.querySelectorAll('[data-film]').forEach(setup);

  // A <picture> follows orientation changes automatically. A <video>
  // chooses its source only on load. Keep both front-page players on the
  // matching cut without starting downloads for the other nine players.
  const players = root.querySelectorAll('[data-reel] video, [data-spread] video');
  if (!players.length) return;
  const cut = matchMedia('(max-width: 700px)');
  cut.addEventListener('change', () => {
    for (const video of players) {
      if (!video.currentSrc || video.currentSrc.includes('-tall.') === cut.matches) continue;
      const resume = !video.paused;
      const time = video.currentTime;
      video.closest('[data-film], [data-reel-clip]').classList.remove('is-rolling', 'has-played');
      video.preload = resume ? 'auto' : 'none';
      video.load();
      if (resume) {
        video.currentTime = time;
        video.play().catch(() => {});
      }
    }
  });
}

// Small living figures only animate while they are on screen.
export function initLive(root = document) {
  const els = root.querySelectorAll('.pfig, [data-live]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting));
  }, { threshold: 0.25 });
  els.forEach((el) => io.observe(el));
}
