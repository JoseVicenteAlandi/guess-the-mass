// Música y efectos de sonido sintetizados (sin samples ni música con derechos) para los vídeos de redes.
// mix(duración, eventos, opciones) → WAV estéreo 44,1 kHz en un Buffer.
// Eventos: { t: segundos, type: 'whoosh' | 'pop' | 'tick' | 'riser' | 'impact' | 'ding' | 'wrong' | 'win' | 'swish', ... }
const SR = 44100;

function rngFrom(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function makeBus(dur) {
    const n = Math.ceil(dur * SR);
    return { n, L: new Float32Array(n), R: new Float32Array(n) };
}
function add(bus, i, v, pan = 0) {
    if (i < 0 || i >= bus.n) return;
    bus.L[i] += v * (1 - Math.max(0, pan));
    bus.R[i] += v * (1 + Math.min(0, pan));
}

// ---------- Instrumentos ----------
function kick(bus, t, amp = 1) {
    const s = Math.floor(t * SR), len = Math.floor(0.32 * SR);
    let ph = 0;
    for (let k = 0; k < len; k++) {
        const x = k / SR;
        const f = 45 + 110 * Math.exp(-x * 28);
        ph += 2 * Math.PI * f / SR;
        const env = Math.exp(-x * 9);
        const click = k < 90 ? (1 - k / 90) * 0.35 : 0;
        add(bus, s + k, amp * (Math.sin(ph) * env + click * (Math.random() * 2 - 1)));
    }
}
function clap(bus, t, amp = 0.5, rnd) {
    const s = Math.floor(t * SR), len = Math.floor(0.18 * SR);
    let lp = 0, prev = 0;
    for (let k = 0; k < len; k++) {
        const x = k / SR;
        const n = rnd() * 2 - 1;
        const hp = n - prev; prev = n;         // quita graves
        lp += (hp - lp) * 0.5;
        const bursts = x < 0.03 ? (Math.floor(x / 0.01) % 2 ? 0.6 : 1) : 1;
        const env = Math.exp(-x * 22) * bursts;
        add(bus, s + k, amp * lp * env, (rnd() - 0.5) * 0.3);
    }
}
function hat(bus, t, amp = 0.18, rnd, open = false) {
    const s = Math.floor(t * SR), len = Math.floor((open ? 0.16 : 0.045) * SR);
    let prev = 0;
    for (let k = 0; k < len; k++) {
        const n = rnd() * 2 - 1;
        const hp = n - prev; prev = n;
        const env = Math.exp(-k / SR * (open ? 18 : 70));
        add(bus, s + k, amp * hp * env, 0.25);
    }
}
function bass(bus, t, f, dur, amp = 0.32) {
    const s = Math.floor(t * SR), len = Math.floor(dur * SR);
    let ph = 0, lp = 0;
    for (let k = 0; k < len; k++) {
        const x = k / SR;
        ph += f / SR; ph -= Math.floor(ph);
        const saw = ph * 2 - 1;
        const cut = 0.04 + 0.25 * Math.exp(-x * 14);  // filtro que se cierra: «pluck»
        lp += (saw - lp) * cut;
        const env = Math.min(1, k / 80) * Math.exp(-x * 3.2) * (k > len - 200 ? (len - k) / 200 : 1);
        add(bus, s + k, amp * (lp * 1.4 + Math.sin(2 * Math.PI * f / 2 * x) * 0.5) * env);
    }
}
function pluck(bus, t, f, amp = 0.09, pan = 0) {
    const s = Math.floor(t * SR), len = Math.floor(0.22 * SR);
    let ph = 0, lp = 0;
    for (let k = 0; k < len; k++) {
        const x = k / SR;
        ph += f / SR; ph -= Math.floor(ph);
        const sq = ph < 0.5 ? 1 : -1;
        lp += (sq - lp) * (0.08 + 0.5 * Math.exp(-x * 30));
        add(bus, s + k, amp * lp * Math.exp(-x * 14), pan);
    }
}
function noiseSweep(bus, t, dur, f0, f1, amp, rnd, shape = 'up') {
    const s = Math.floor(t * SR), len = Math.floor(dur * SR);
    let lp = 0, bp = 0;
    for (let k = 0; k < len; k++) {
        const p = k / len;
        const fc = f0 * Math.pow(f1 / f0, p);
        const a = Math.min(0.99, 2 * Math.PI * fc / SR);
        const n = rnd() * 2 - 1;
        lp += (n - lp) * a;
        bp += (lp - bp) * a * 0.5;
        const env = shape === 'up' ? Math.pow(p, 1.6) : shape === 'bell' ? Math.sin(Math.PI * p) : (1 - p);
        add(bus, s + k, amp * (lp - bp) * 2.2 * env, (p - 0.5) * 0.8);
    }
}
function tone(bus, t, f0, f1, dur, amp, type = 'sine', decay = 10, pan = 0) {
    const s = Math.floor(t * SR), len = Math.floor(dur * SR);
    let ph = 0;
    for (let k = 0; k < len; k++) {
        const x = k / SR, p = k / len;
        const f = f0 * Math.pow(f1 / f0, p);
        ph += f / SR; ph -= Math.floor(ph);
        const w = type === 'sine' ? Math.sin(2 * Math.PI * ph) : type === 'square' ? (ph < 0.5 ? 1 : -1) * 0.5 : type === 'tri' ? (1 - 4 * Math.abs(ph - 0.5)) : (ph * 2 - 1) * 0.5;
        const env = Math.min(1, k / 40) * Math.exp(-x * decay);
        add(bus, s + k, amp * w * env, pan);
    }
}

// ---------- Efectos ----------
const SFX = {
    whoosh: (b, e, r) => noiseSweep(b, e.t - 0.18, 0.32, 300, 6000, 0.55, r, 'bell'),
    swish: (b, e, r) => noiseSweep(b, e.t - 0.08, 0.18, 1500, 9000, 0.35, r, 'bell'),
    pop: (b, e) => { const f = e.f || 700; tone(b, e.t, f, f * 1.9, 0.09, 0.35, 'sine', 30); tone(b, e.t, f * 2, f * 3, 0.05, 0.08, 'tri', 40); },
    tick: (b, e) => tone(b, e.t, e.f || 2200, e.f || 2200, 0.025, 0.16, 'square', 120),
    riser: (b, e, r) => { noiseSweep(b, e.t, e.dur || 0.9, 400, 9000, 0.35, r, 'up'); tone(b, e.t, 220, 1320, e.dur || 0.9, 0.08, 'saw', 0); },
    impact: (b, e, r) => { kick(b, e.t, 1.3); tone(b, e.t, 70, 38, 0.9, 0.55, 'sine', 3.5); noiseSweep(b, e.t, 0.5, 6000, 200, 0.5, r, 'down'); },
    ding: (b, e) => { [1, 1.5, 2.01, 3.02].forEach((m, i) => tone(b, e.t, 1046 * m, 1046 * m, 1.2, [0.22, 0.12, 0.08, 0.04][i], 'sine', 4 + i * 2)); },
    wrong: (b, e) => { tone(b, e.t, 160, 120, 0.35, 0.18, 'saw', 6); tone(b, e.t, 166, 124, 0.35, 0.18, 'saw', 6); },
    win: (b, e) => { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(b, e.t + i * 0.07, f, f, 0.5, 0.16, 'tri', 7, (i - 2) * 0.2); }); },
    cash: (b, e) => { tone(b, e.t, 1568, 1568, 0.25, 0.14, 'square', 12); tone(b, e.t + 0.08, 2093, 2093, 0.5, 0.14, 'square', 8); },
};

// ---------- Música: 128 BPM, La menor – Fa – Do – Sol ----------
function music(bus, dur, bpm, rnd, opts) {
    const beat = 60 / bpm, bars = Math.ceil(dur / (beat * 4)) + 1;
    const prog = [[110, [220, 261.6, 329.6]], [87.31, [174.6, 220, 261.6]], [130.8, [261.6, 329.6, 392]], [98, [196, 246.9, 293.7]]];
    const drop = opts.drops || [];   // [inicio, fin): sin batería (antes de cada revelación)
    const inDrop = t => drop.some(([a, b]) => t >= a && t < b);
    for (let bar = 0; bar < bars; bar++) {
        const [root, chord] = prog[bar % 4];
        for (let q = 0; q < 8; q++) {          // corcheas
            const t = (bar * 4 + q / 2) * beat;
            if (t >= dur) continue;
            const dropped = inDrop(t);
            if (q % 2 === 0 && !dropped) kick(bus, t, 0.85);
            if ((q === 2 || q === 6) && !dropped) clap(bus, t, 0.42, rnd);
            if (q % 2 === 1 && !dropped) hat(bus, t, 0.14, rnd, q === 7);
            if (!dropped || q % 2 === 0) bass(bus, t, root * (q === 3 || q === 7 ? 2 : 1), beat / 2 * 0.95, dropped ? 0.16 : 0.3);
            const note = chord[[0, 1, 2, 1, 0, 2, 1, 2][q]] * 2;
            pluck(bus, t, note, dropped ? 0.05 : 0.075, q % 2 ? 0.35 : -0.35);
            if (!dropped && q % 2 === 1) hat(bus, t + beat / 4, 0.07, rnd);   // semicorchea extra: más energía
        }
    }
}

function mix(dur, events, opts = {}) {
    const rnd = rngFrom(opts.seed || 7);
    const mus = makeBus(dur), fx = makeBus(dur);
    music(mus, dur, opts.bpm || 128, rnd, opts);
    for (const e of events) if (SFX[e.type]) SFX[e.type](fx, e, rnd);
    // Mezcla: la música baja un poco cuando suena un golpe (sidechain sencillo)
    const duck = new Float32Array(mus.n).fill(1);
    for (const e of events) if (e.type === 'impact' || e.type === 'ding') {
        const s = Math.floor(e.t * SR);
        for (let k = 0; k < SR * 0.5; k++) if (s + k < mus.n) duck[s + k] = Math.min(duck[s + k], 0.45 + 0.55 * (k / (SR * 0.5)));
    }
    const out = Buffer.alloc(44 + mus.n * 4);
    let peak = 0;
    const L = new Float32Array(mus.n), R = new Float32Array(mus.n);
    const fadeIn = 0.02 * SR, fadeOut = 0.25 * SR;
    for (let i = 0; i < mus.n; i++) {
        const f = Math.min(1, i / fadeIn, (mus.n - i) / fadeOut);
        L[i] = (mus.L[i] * 0.55 * duck[i] + fx.L[i]) * f;
        R[i] = (mus.R[i] * 0.55 * duck[i] + fx.R[i]) * f;
        peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    }
    const g = 0.89 / Math.max(peak, 1e-6);
    // Cabecera WAV
    out.write('RIFF', 0); out.writeUInt32LE(36 + mus.n * 4, 4); out.write('WAVE', 8);
    out.write('fmt ', 12); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
    out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
    out.write('data', 36); out.writeUInt32LE(mus.n * 4, 40);
    for (let i = 0; i < mus.n; i++) {
        const soft = x => Math.tanh(x * g * 1.3) / Math.tanh(1.3);   // un poco de saturación: suena más «gordo»
        out.writeInt16LE(Math.round(soft(L[i]) * 32767), 44 + i * 4);
        out.writeInt16LE(Math.round(soft(R[i]) * 32767), 46 + i * 4);
    }
    return out;
}

module.exports = { mix, SR };
