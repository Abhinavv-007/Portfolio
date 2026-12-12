// The lead photograph, printed live. A fragment shader screens the picture
// into a single black plate at 45 degrees. Under the pointer a printer's
// loupe opens: the same picture, magnified, separated into four process inks.
// It renders only when something changes, never on a free-running loop.
import { gsap } from '../../core/motion.js';
import { env, clamp } from '../../core/env.js';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform float uCell;
uniform float uProgress;
uniform vec2 uPointer;
uniform float uLens;
uniform float uLensR;
uniform float uZoom;
uniform vec3 uPaper;
uniform vec3 uInk;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec3 photo(vec2 frag){
  vec2 uv = frag / uRes;
  float ra = uRes.x / uRes.y, ia = uImg.x / uImg.y;
  vec2 s = ra > ia ? vec2(1., ia / ra) : vec2(ra / ia, 1.);
  uv = (uv - .5) * s + .5;
  return texture2D(uTex, clamp(uv, 0., 1.)).rgb;
}

// Coverage of one screened plate. which: 0 C, 1 M, 2 Y, 3 K, 4 mono.
float plate(vec2 frag, float angle, float cell, int which){
  mat2 r = rot(angle);
  vec2 q = r * frag;
  vec2 g = (floor(q / cell) + .5) * cell;
  vec3 c = photo(rot(-angle) * g);
  float v;
  if (which == 4) {
    float l = dot(c, vec3(.299, .587, .114));
    v = 1. - pow(smoothstep(.02, .8, l), .6);
  } else {
    vec3 cmy = 1. - c;
    float k = min(cmy.r, min(cmy.g, cmy.b));
    vec3 u = (cmy - k) / max(1. - k, .001);
    v = which == 0 ? u.r : which == 1 ? u.g : which == 2 ? u.b : smoothstep(.1, .95, k);
  }
  float rad = sqrt(clamp(v, 0., 1.)) * cell * .7;
  float d = length(q - g);
  float aa = max(cell * .06, .75);
  return smoothstep(rad + aa, rad - aa, d);
}

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = frag / uRes;

  // The plate arrives top to bottom, dots swelling as the ink takes.
  float edge = uProgress * 1.3;
  float arrive = 1. - smoothstep(edge - .3, edge, uv.y + (hash(floor(frag / uCell)) - .5) * .08);

  float grain = hash(frag + 7.);
  vec3 paper = uPaper * (1. - .035 * hash(floor(frag * .5)));

  float k = plate(frag, .7854, uCell, 4) * arrive;
  vec3 col = mix(paper, uInk, k * (.9 + .1 * grain));

  // Loupe
  float dist = length(frag - uPointer);
  float R = uLensR * uLens;
  if (uLens > .001 && dist < R + 2.) {
    vec2 f = uPointer + (frag - uPointer) / uZoom;
    float cell = uCell * 1.15;
    float cc = plate(f, .2618, cell, 0);
    float cm = plate(f, 1.309, cell, 1);
    float cy = plate(f, 0., cell, 2);
    float ck = plate(f, .7854, cell, 3);
    vec3 lens = uPaper;
    lens *= mix(vec3(1.), vec3(.02, .66, .93), cc * .92);
    lens *= mix(vec3(1.), vec3(.92, .03, .5), cm * .92);
    lens *= mix(vec3(1.), vec3(1., .9, .04), cy * .92);
    lens = mix(lens, uInk, ck * .96);
    // glass: a little shade toward the rim, a hard ring
    float rim = smoothstep(R * .62, R, dist);
    lens *= 1. - rim * .16;
    float inside = smoothstep(R, R - 1.5, dist);
    col = mix(col, lens, inside);
    float ring = smoothstep(2.6, 0., abs(dist - R));
    col = mix(col, uInk, ring);
  }

  gl_FragColor = vec4(col, 1.);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function initHalftone(frame) {
  const img = frame.querySelector('img');
  const canvas = frame.querySelector('canvas');
  if (!img || !canvas) return null;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
  } catch (error) {
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ['uTex', 'uRes', 'uImg', 'uCell', 'uProgress', 'uPointer', 'uLens', 'uLensR', 'uZoom', 'uPaper', 'uInk'].forEach((n) => { U[n] = gl.getUniformLocation(program, n); });

  const state = { progress: env.reduce ? 1 : 0, lens: 0, x: 0, y: 0, ready: false };
  let dpr = 1, w = 0, h = 0, queued = false;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, env.low ? 1.5 : 2);
    w = Math.max(2, Math.round(frame.clientWidth * dpr));
    h = Math.max(2, Math.round(frame.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    render();
  }

  function draw() {
    queued = false;
    if (!state.ready) return;
    const narrow = frame.clientWidth < 420;
    gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uCell, (narrow ? 3.3 : 3.9) * dpr);
    gl.uniform1f(U.uProgress, state.progress);
    gl.uniform2f(U.uPointer, state.x * dpr, state.y * dpr);
    gl.uniform1f(U.uLens, state.lens);
    gl.uniform1f(U.uLensR, (narrow ? 82 : 104) * dpr);
    gl.uniform1f(U.uZoom, 2.6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function render() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  }

  function upload() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(U.uTex, 0);
    gl.uniform2f(U.uImg, img.naturalWidth, img.naturalHeight);
    gl.uniform3fv(U.uPaper, hex('#ece8df'));
    gl.uniform3fv(U.uInk, hex('#151412'));
    state.ready = true;
    size();
    frame.classList.add('is-live');
  }

  const whenDecoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  const loaded = (img.complete && img.naturalWidth ? whenDecoded : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }))
    .then(() => { if (img.naturalWidth) upload(); });

  // Pointer: the loupe follows, and opens and closes on a spring.
  const lensTo = (v) => gsap.to(state, { lens: v, duration: v ? 0.55 : 0.35, ease: v ? 'back.out(1.6)' : 'power2.in', onUpdate: render, overwrite: 'auto' });
  // A reader taking the loupe always gets control, even during the hint.
  let taken = false;
  const move = (e) => {
    taken = true;
    const box = frame.getBoundingClientRect();
    const touch = e.pointerType !== 'mouse';
    state.x = clamp(e.clientX - box.left, 0, box.width);
    // Lift the glass above a fingertip so it is not hidden under it.
    state.y = clamp(e.clientY - box.top - (touch ? 84 : 0), 0, box.height);
    render();
  };
  frame.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { move(e); lensTo(1); } });
  frame.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) move(e); });
  frame.addEventListener('pointerleave', () => lensTo(0));
  frame.addEventListener('pointerdown', (e) => { move(e); lensTo(1); });
  frame.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') lensTo(0); });
  frame.addEventListener('pointercancel', () => lensTo(0));

  if ('ResizeObserver' in window) new ResizeObserver(size).observe(frame);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); frame.classList.remove('is-live'); });

  return {
    loaded,
    // Ink the plate, then pass the loupe across the face once as a hint.
    print() {
      if (env.reduce) { state.progress = 1; render(); return gsap.timeline(); }
      const tl = gsap.timeline();
      tl.to(state, { progress: 1, duration: 1.7, ease: 'power2.inOut', onUpdate: render });
      const hint = { t: 0 };
      tl.to(hint, {
        t: 1,
        duration: 2.1,
        ease: 'sine.inOut',
        onStart: () => { if (!taken) lensTo(1); },
        onUpdate: () => {
          if (taken) return;
          const bw = frame.clientWidth, bh = frame.clientHeight;
          state.x = bw * (0.72 - 0.34 * hint.t);
          state.y = bh * (0.46 - 0.2 * Math.sin(hint.t * Math.PI));
          render();
        },
        onComplete: () => { if (!taken) lensTo(0); }
      }, '+=0.15');
      return tl;
    }
  };
}
