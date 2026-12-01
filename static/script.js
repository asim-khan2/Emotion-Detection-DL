const $ = s => document.querySelector(s);
const EMO = {
  sadness:  { e: '😢', c: '#5b8def' },
  joy:      { e: '😄', c: '#ffc83d' },
  love:     { e: '❤️', c: '#ff5c8a' },
  anger:    { e: '😠', c: '#ff4d3d' },
  fear:     { e: '😨', c: '#a07bff' },
  surprise: { e: '😲', c: '#2ee6c5' },
};
const SAMPLES = [
  ['joy', 'I do not feel reassured anxiety is on each side.'],
  ['sadness', 'The house feels so empty without her'],
  ['anger', 'They lied to my face and expect me to forgive them'],
  ['fear', 'I heard footsteps behind me in the dark parking lot'],
  ['love', 'Feeling pretty romantic myself.'],
  ['surprise', 'I keep feeling pleasantly surprised by how supportive he is and how easily he adapts to new situations.'],
];
const CIRC = 2 * Math.PI * 96;
const root = document.documentElement;
const text = $('#text'), go = $('#go'), err = $('#error'), orb = $('#orb');

// build example chips and probability bars once
SAMPLES.forEach(([k, s]) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.style.setProperty('--chip', EMO[k].c);
  b.textContent = `${EMO[k].e} ${s.split(' ').slice(0, 4).join(' ')}…`;
  b.onclick = () => { text.value = s; sync(); analyze(); };
  $('#chips').append(b);
});
Object.entries(EMO).forEach(([k, m]) => {
  const r = document.createElement('div');
  r.className = 'bar'; r.dataset.k = k; r.style.setProperty('--bc', m.c);
  r.innerHTML = `<span class="lab">${m.e} ${k}</span><span class="tr"><span class="fl"></span></span><span class="pc">0%</span>`;
  $('#bars').append(r);
});

function sync() {
  $('#count').textContent = `${text.value.length} / 2000`;
  go.disabled = !text.value.trim();
}
text.addEventListener('input', sync);
text.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); analyze(); } });
$('#form').addEventListener('submit', e => { e.preventDefault(); analyze(); });

function countUp(to) {
  const el = $('#sub'), t0 = performance.now();
  const tick = now => {
    const p = Math.min((now - t0) / 900, 1), v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = `${v.toFixed(1)}% confident` + (p === 1 && to < 50 ? ' · mixed signals, closest match' : '');
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function render(d) {
  const top = d.predicted_emotion, m = EMO[top];
  root.style.setProperty('--c', m.c);
  $('#emoji').textContent = m.e;
  $('#name').textContent = top[0].toUpperCase() + top.slice(1);
  $('#ring').style.strokeDashoffset = CIRC * (1 - d.confidence);
  orb.classList.remove('think', 'pop'); void orb.offsetWidth; orb.classList.add('pop');
  countUp(d.confidence * 100);
  const probs = d.all_probabilites; // spelling matches the backend schema
  Object.entries(probs).sort((a, b) => b[1] - a[1]).forEach(([k, p], i) => {
    const row = document.querySelector(`.bar[data-k="${k}"]`);
    row.style.order = i;
    row.classList.toggle('top', k === top);
    row.querySelector('.fl').style.width = (p * 100).toFixed(1) + '%';
    row.querySelector('.pc').textContent = (p * 100).toFixed(1) + '%';
  });
}

async function analyze() {
  const value = text.value.trim();
  if (!value || go.classList.contains('busy')) return;
  err.hidden = true; go.classList.add('busy'); go.disabled = true;
  orb.classList.remove('pop'); orb.classList.add('think');
  $('#name').textContent = 'Reading…'; $('#sub').textContent = '';
  try {
    const res = await fetch('/predict', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: value }),
    });
    if (!res.ok) throw new Error(res.status === 503
      ? 'The model is still loading. Try again in a few seconds.'
      : res.status === 422 ? 'Enter between 1 and 2000 characters.' : 'Something went wrong on the server.');
    render(await res.json());
  } catch (e) {
    orb.classList.remove('think');
    $('#name').textContent = 'No result'; $('#sub').textContent = '';
    err.textContent = e instanceof TypeError ? 'Can’t reach the server. Check your connection and retry.' : e.message;
    err.hidden = false;
  } finally {
    go.classList.remove('busy'); sync();
  }
}

// aura follows the pointer
let raf;
addEventListener('pointermove', e => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    root.style.setProperty('--mx', (e.clientX / innerWidth * 100) + '%');
    root.style.setProperty('--my', (e.clientY / innerHeight * 100) + '%');
  });
});

// server status (free hosting can take a while to wake up)
async function health(tries = 0) {
  const s = $('#status'), label = s.querySelector('span');
  try {
    const d = await (await fetch('/health')).json();
    s.className = 'status ' + (d.model_loaded ? 'ok' : '');
    label.textContent = d.model_loaded ? 'Model ready' : 'Model loading…';
    if (!d.model_loaded && tries < 10) setTimeout(() => health(tries + 1), 3000);
  } catch {
    s.className = 'status bad'; label.textContent = 'Server offline';
    if (tries < 10) setTimeout(() => health(tries + 1), 4000);
  }
}
health(); sync();
