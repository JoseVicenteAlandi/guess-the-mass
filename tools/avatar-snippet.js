            // ================= Avatar =================
            // Un personaje redondo hecho con capas SVG. Se guarda como 7 números: «color.ojos.boca.sombrero.gafas.complemento.fondo».
            // Cada pieza se desbloquea al llegar a un nivel (AV_UNLOCK). La 0 de cada capa la tiene todo el mundo.
            const AV_PARTS = ['c', 'e', 'm', 'h', 'g', 'a', 'b'];
            const AV_COLORS = ['#C6FF3D', '#FF4FA3', '#7CC6FE', '#FF9F43', '#A78BFA', '#4ADE80', '#FFD166', '#FF6B6B', '#F5F3FF', '#C08457', 'gold', 'rainbow', 'galaxy'];
            const AV_BGS = ['#2A1E52', '#5B2A86', '#1E3A8A', '#14532D', '#7C2D12', 'sunset', 'stars'];
            const AV_COUNT = { c: AV_COLORS.length, e: 8, m: 8, h: 14, g: 7, a: 9, b: AV_BGS.length };
            // nivel en el que se desbloquea cada pieza (lo que no sale aquí está desde el nivel 1)
            const AV_UNLOCK = {
                h1: 2, g1: 3, c4: 4, a1: 5, e2: 6, h2: 7, m2: 8, b2: 9, g2: 10, h3: 11, c5: 12, a2: 13, e3: 14, h4: 15, m3: 16, b3: 17,
                g3: 18, a3: 19, h5: 20, c6: 21, e4: 22, a4: 23, h6: 24, b4: 25, g4: 26, m4: 27, c7: 28, a5: 29, h7: 30, e5: 31, g5: 32,
                c8: 33, a6: 34, h8: 35, m5: 36, b5: 37, e6: 38, c9: 39, h9: 40, h10: 41, g6: 42, a7: 44, h11: 46, m6: 48, c10: 50,
                h12: 55, e7: 60, b6: 65, h13: 70, m7: 75, c11: 80, a8: 90, c12: 100
            };
            const avUnlockLevel = (p, i) => (p === 'h' && i === 10 && new Date().getMonth() === 11) ? 1 : (AV_UNLOCK[p + i] || 1);
            const AV_DEFAULT = '0.0.0.0.0.0.0';
            function avParse(code) {
                const n = String(code || '').split('.').map(Number);
                const o = {};
                AV_PARTS.forEach((p, i) => { const v = n[i]; o[p] = Number.isInteger(v) && v >= 0 && v < AV_COUNT[p] ? v : 0; });
                return o;
            }
            const avCode = o => AV_PARTS.map(p => o[p] || 0).join('.');
            // Piezas que se estrenan justo en este nivel (para avisar al subir)
            const avNewAt = lv => Object.keys(AV_UNLOCK).filter(k => AV_UNLOCK[k] === lv);

            let avSeq = 0;
            function avatarSVG(code, size = 40) {
                const o = avParse(code), id = 'av' + (++avSeq);
                const col = AV_COLORS[o.c], bg = AV_BGS[o.b];
                const darkBody = col === 'galaxy';
                const ink = darkBody ? '#F5F3FF' : '#0E0B1F';
                let defs = '', body = col, back = bg;
                if (col === 'gold') { defs += `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".5" stop-color="#FFD166"/><stop offset="1" stop-color="#E0A800"/></linearGradient>`; body = `url(#${id}g)`; }
                if (col === 'rainbow') { defs += `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6B6B"/><stop offset=".25" stop-color="#FFD166"/><stop offset=".5" stop-color="#4ADE80"/><stop offset=".75" stop-color="#7CC6FE"/><stop offset="1" stop-color="#A78BFA"/></linearGradient>`; body = `url(#${id}g)`; }
                if (col === 'galaxy') { defs += `<radialGradient id="${id}g" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7C3AED"/><stop offset=".6" stop-color="#312E81"/><stop offset="1" stop-color="#0B1026"/></radialGradient>`; body = `url(#${id}g)`; }
                if (bg === 'sunset') { defs += `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF4FA3"/><stop offset="1" stop-color="#FF9F43"/></linearGradient>`; back = `url(#${id}b)`; }
                if (bg === 'stars') back = '#0B1026';
                defs += `<clipPath id="${id}c"><circle cx="50" cy="50" r="50"/></clipPath>`;
                const sw = 'stroke-linecap="round" stroke-linejoin="round"';
                const star = (cx, cy, r, fill, stroke = 'none') => {
                    let d = '';
                    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
                    return `<path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${sw}/>`;
                };
                const heart = (cx, cy, s, fill, extra = '') => `<path d="M${cx} ${cy + 5 * s}C${cx - 9 * s} ${cy - 1 * s} ${cx - 5 * s} ${cy - 8 * s} ${cx} ${cy - 3.5 * s}C${cx + 5 * s} ${cy - 8 * s} ${cx + 9 * s} ${cy - 1 * s} ${cx} ${cy + 5 * s}Z" fill="${fill}" ${extra}/>`;
                let g = '';
                // fondo
                g += `<rect width="100" height="100" fill="${back}"/>`;
                if (bg === 'stars') [[14, 18], [82, 14], [88, 46], [10, 60], [22, 86], [76, 84], [50, 8], [92, 72]].forEach(([x, y], i) => g += `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.8}" fill="#fff" opacity=".85"/>`);
                g += `<g transform="translate(5 2) scale(.9)">`;  // el personaje, algo más pequeño para que quepan sombreros y complementos
                // complemento que va detrás (cascos)
                if (o.a === 4) g += `<path d="M18 60Q18 18 50 18Q82 18 82 60" fill="none" stroke="#1F1A33" stroke-width="6"/>`;
                // cuerpo
                g += `<circle cx="50" cy="60" r="31" fill="${body}"/>`;
                g += `<ellipse cx="40" cy="44" rx="11" ry="7" fill="#fff" opacity=".28" transform="rotate(-25 40 44)"/>`;
                g += `<path d="M21 66a31 31 0 0 0 58 0a31 24 0 0 1 -58 0Z" fill="#000" opacity=".1"/>`;
                // ojos
                const E = [[39, 56], [61, 56]];
                const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${ink}"/><circle cx="${x + 1.4}" cy="${y - 1.5}" r="1.3" fill="#fff"/>`;
                const arc = (x, y) => `<path d="M${x - 5} ${y + 1}q5 -6 10 0" fill="none" stroke="${ink}" stroke-width="3.4" ${sw}/>`;
                switch (o.e) {
                    case 0: g += E.map(([x, y]) => dot(x, y)).join(''); break;
                    case 1: g += E.map(([x, y]) => arc(x, y)).join(''); break;
                    case 2: g += E.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" stroke="${ink}" stroke-width="1.5"/><circle cx="${x + 1.5}" cy="${y + 1}" r="3.8" fill="#0E0B1F"/><circle cx="${x + 2.6}" cy="${y - .4}" r="1.2" fill="#fff"/>`).join(''); break;
                    case 3: g += E.map(([x, y]) => `<path d="M${x - 5} ${y - 1}q5 5 10 0" fill="none" stroke="${ink}" stroke-width="3.2" ${sw}/>`).join(''); break;
                    case 4: g += dot(39, 56) + arc(61, 56); break;
                    case 5: g += E.map(([x, y]) => star(x, y, 6.5, '#FFD166', ink)).join(''); break;
                    case 6: g += E.map(([x, y]) => heart(x, y, .9, '#FF4FA3', `stroke="${ink}" stroke-width="1.2"`)).join(''); break;
                    case 7: g += E.map(([x, y]) => dot(x, y)).join('') + `<path d="M32 46l11 4M68 46l-11 4" stroke="${ink}" stroke-width="3.2" ${sw}/>`; break;
                }
                // boca
                switch (o.m) {
                    case 0: g += `<path d="M42 68q8 8 16 0" fill="none" stroke="${ink}" stroke-width="3.4" ${sw}/>`; break;
                    case 1: g += `<path d="M40 67q10 13 20 0Z" fill="${ink}" stroke="${ink}" stroke-width="2" ${sw}/><path d="M45 73q5 3 10 0q-5 -3 -10 0Z" fill="#FF6B8B"/>`; break;
                    case 2: g += `<ellipse cx="50" cy="71" rx="4" ry="5" fill="${ink}"/>`; break;
                    case 3: g += `<path d="M46 71q4 8 8 0Z" fill="#FF6B8B" stroke="${ink}" stroke-width="1.5"/><path d="M42 68q8 7 16 0" fill="none" stroke="${ink}" stroke-width="3.4" ${sw}/>`; break;
                    case 4: g += `<path d="M43 70h14" stroke="${ink}" stroke-width="3.4" ${sw}/>`; break;
                    case 5: g += `<path d="M40 67q10 13 20 0Z" fill="${ink}" stroke="${ink}" stroke-width="2" ${sw}/><path d="M41.5 67.5h17l-1.5 2.6h-14Z" fill="#fff"/>`; break;
                    case 6: g += `<path d="M42 68q4 5 8 0q4 5 8 0" fill="none" stroke="${ink}" stroke-width="3" ${sw}/>`; break;
                    case 7: g += `<path d="M41 68q9 7 18 0" fill="none" stroke="${ink}" stroke-width="3.2" ${sw}/><path d="M44.5 70l1.8 4l1.8 -3.2ZM52 70.8l1.8 3.2l1.8 -4Z" fill="#fff" stroke="${ink}" stroke-width=".8"/>`; break;
                }
                // gafas
                switch (o.g) {
                    case 1: g += `<circle cx="39" cy="56" r="8.5" fill="#fff" fill-opacity=".18" stroke="${ink}" stroke-width="2.6"/><circle cx="61" cy="56" r="8.5" fill="#fff" fill-opacity=".18" stroke="${ink}" stroke-width="2.6"/><path d="M47.5 55q2.5 -2 5 0M30.5 55l-8 -3M69.5 55l8 -3" fill="none" stroke="${ink}" stroke-width="2.4" ${sw}/>`; break;
                    case 2: g += `<path d="M29 51h20v6q-10 9 -20 0ZM51 51h20v6q-10 9 -20 0Z" fill="#111" stroke="#111" stroke-width="1.5" ${sw}/><path d="M49 52.5h2M29 51l-7 -2M71 51l7 -2" stroke="#111" stroke-width="2.4" ${sw}/><path d="M33 53.5l5 0" stroke="#fff" stroke-width="1.6" opacity=".6" ${sw}/>`; break;
                    case 3: g += star(39, 56, 10, 'rgba(255,79,163,.35)', '#FF4FA3') + star(61, 56, 10, 'rgba(255,79,163,.35)', '#FF4FA3') + `<path d="M48 55h4" stroke="#FF4FA3" stroke-width="2.4" ${sw}/>`; break;
                    case 4: g += `<circle cx="61" cy="56" r="8.5" fill="#fff" fill-opacity=".2" stroke="#E0A800" stroke-width="2.6"/><path d="M68 61q6 10 2 22" fill="none" stroke="#E0A800" stroke-width="1.4" stroke-dasharray="2 2"/>`; break;
                    case 5: g += `<path d="M28 50h44v12h-44Z" fill="#F5F3FF" stroke="#F5F3FF" stroke-width="2" ${sw}/><rect x="31" y="52" width="16" height="8" rx="2" fill="#FF4D4D" opacity=".85"/><rect x="53" y="52" width="16" height="8" rx="2" fill="#38E1FF" opacity=".85"/>`; break;
                    case 6: g += heart(39, 56, 1.55, 'rgba(255,79,163,.4)', 'stroke="#FF4FA3" stroke-width="2.2"') + heart(61, 56, 1.55, 'rgba(255,79,163,.4)', 'stroke="#FF4FA3" stroke-width="2.2"') + `<path d="M47.5 55h5" stroke="#FF4FA3" stroke-width="2.4" ${sw}/>`; break;
                }
                // complementos
                switch (o.a) {
                    case 1: g += `<path d="M50 89l-12 -7v14ZM50 89l12 -7v14Z" fill="#FF4FA3" stroke="#B8236F" stroke-width="1.5" ${sw}/><circle cx="50" cy="89" r="3.4" fill="#B8236F"/>`; break;
                    case 2: g += `<path d="M22 80q28 14 56 0l2 8q-30 16 -60 0Z" fill="#E63946"/><path d="M64 86l4 14h-9l-1 -12Z" fill="#C1121F"/><path d="M30 85l2 -3M40 88l1 -3M52 89l0 -3" stroke="#fff" stroke-width="2" opacity=".5" ${sw}/>`; break;
                    case 3: g += `<path d="M42 78l8 12l8 -12" fill="none" stroke="#7CC6FE" stroke-width="5" ${sw}/><circle cx="50" cy="91" r="7" fill="#FFD166" stroke="#E0A800" stroke-width="2"/>` + star(50, 91, 3.6, '#E0A800'); break;
                    case 4: g += `<rect x="12" y="50" width="12" height="20" rx="5" fill="#FF4FA3" stroke="#1F1A33" stroke-width="2.5"/><rect x="76" y="50" width="12" height="20" rx="5" fill="#FF4FA3" stroke="#1F1A33" stroke-width="2.5"/>`; break;
                    case 5: g += `<path d="M50 63c-4 -3 -10 -2 -13 1c-2 2 -5 2 -6 0c1 5 8 7 13 4c2 -1 4 -3 6 -5c2 2 4 4 6 5c5 3 12 1 13 -4c-1 2 -4 2 -6 0c-3 -3 -9 -4 -13 -1Z" fill="#5B3A1E"/>`; break;
                    case 6: g += `<path d="M46 82h8l-2 4h-4Z" fill="#1E3A8A"/><path d="M48 86h4l3 14h-10Z" fill="#2563EB"/><path d="M46.5 92l7 -3M46 96l8 -3" stroke="#93C5FD" stroke-width="1.5"/>`; break;
                    case 7: g += `<path d="M30 82q20 16 40 0" fill="none" stroke="#FFD166" stroke-width="3.2" stroke-dasharray="1 3.5" ${sw}/><circle cx="50" cy="91" r="5" fill="#FFD166" stroke="#E0A800" stroke-width="1.5"/>`; break;
                    case 8: g += `<circle cx="70" cy="82" r="9" fill="#C6FF3D" stroke="#0E0B1F" stroke-width="1.5"/><path d="M70 76v11M65 87h10M64 79h12M64 79l-2.5 4.5h5ZM76 79l-2.5 4.5h5Z" fill="none" stroke="#0E0B1F" stroke-width="1.4" ${sw}/>`; break;
                }
                // sombreros
                switch (o.h) {
                    case 1: g += `<path d="M22 40q28 -34 56 0Z" fill="#FF4FA3"/><path d="M48 40q22 -6 38 2q-18 6 -38 0Z" fill="#B8236F"/><circle cx="50" cy="20" r="2.6" fill="#B8236F"/>`; break;
                    case 2: g += `<path d="M21 42q29 -40 58 0Z" fill="#7CC6FE"/><rect x="20" y="36" width="60" height="9" rx="4.5" fill="#4E9FDB"/><circle cx="50" cy="12" r="6" fill="#F5F3FF"/>`; break;
                    case 3: g += `<path d="M37 34L50 4L63 34Z" fill="#FFD166"/><path d="M41.5 24l6 -3M44.5 17l5 -2.5M40 31l12 -5" stroke="#FF4FA3" stroke-width="3" ${sw}/><circle cx="50" cy="5" r="4.5" fill="#FF4FA3"/>`; break;
                    case 4: g += `<rect x="33" y="20" width="34" height="16" rx="3" fill="#FFFFFF" stroke="#D9D4EE" stroke-width="1.5"/><circle cx="37" cy="17" r="10" fill="#fff"/><circle cx="50" cy="12" r="12" fill="#fff"/><circle cx="63" cy="17" r="10" fill="#fff"/><path d="M40 30v4M50 30v4M60 30v4" stroke="#D9D4EE" stroke-width="1.5"/>`; break;
                    case 5: g += `<rect x="24" y="31" width="52" height="6" rx="3" fill="#1F1A33"/><rect x="34" y="6" width="32" height="27" rx="2" fill="#1F1A33"/><rect x="34" y="25" width="32" height="5" fill="#FF4FA3"/>`; break;
                    case 6: g += `<path d="M34 34q-1 -24 16 -20q17 -4 16 20Z" fill="#C08457"/><rect x="34" y="27" width="32" height="5" fill="#7A4A26"/><path d="M14 33q36 12 72 0q-6 8 -36 9q-30 -1 -36 -9Z" fill="#A8693A"/>`; break;
                    case 7: g += `<path d="M30 36V15l10 10l10 -15l10 15l10 -10v21Z" fill="#FFD166" stroke="#E0A800" stroke-width="2" ${sw}/><circle cx="50" cy="28" r="3" fill="#FF4FA3"/><circle cx="38" cy="30" r="2.2" fill="#7CC6FE"/><circle cx="62" cy="30" r="2.2" fill="#4ADE80"/>`; break;
                    case 8: g += `<path d="M26 32q-16 -6 -13 -24q5 14 18 16ZM74 32q16 -6 13 -24q-5 14 -18 16Z" fill="#F5F3FF" stroke="#D9D4EE" stroke-width="1.5"/><path d="M24 40q26 -38 52 0Z" fill="#9CA3AF"/><rect x="23" y="35" width="54" height="7" rx="3.5" fill="#6B7280"/><path d="M50 16v20" stroke="#6B7280" stroke-width="4"/>`; break;
                    case 9: g += `<ellipse cx="50" cy="13" rx="19" ry="5.5" fill="none" stroke="#FFD166" stroke-width="4"/><ellipse cx="50" cy="13" rx="19" ry="5.5" fill="none" stroke="#FFF3B0" stroke-width="1.2"/>`; break;
                    case 10: g += `<path d="M22 40Q30 10 58 12Q76 14 82 36L74 38Q70 24 60 22Q44 22 34 40Z" fill="#E63946"/><rect x="20" y="35" width="58" height="9" rx="4.5" fill="#F5F3FF"/><circle cx="80" cy="38" r="6" fill="#F5F3FF"/>`; break;
                    case 11: g += `<path d="M34 26v10q16 7 32 0v-10" fill="#1F1A33"/><path d="M18 24L50 13L82 24L50 35Z" fill="#2E2650" stroke="#1F1A33" stroke-width="1.5" ${sw}/><path d="M50 24L72 30v12" fill="none" stroke="#FFD166" stroke-width="2" ${sw}/><circle cx="72" cy="43" r="2.6" fill="#FFD166"/>`; break;
                    case 12: g += `<path d="M28 36L52 0L72 36Z" fill="#6D28D9"/><ellipse cx="50" cy="36" rx="28" ry="6" fill="#5B21B6"/>` + star(50, 22, 5, '#FFD166') + star(60, 30, 3, '#FFD166') + star(42, 30, 2.6, '#FFD166'); break;
                    case 13: g += `<path d="M22 40q28 -34 56 0Z" fill="#FFD166"/><path d="M50 22l0 -9" stroke="#1F1A33" stroke-width="2.4"/><ellipse cx="41" cy="12" rx="9" ry="3" fill="#FF4FA3"/><ellipse cx="59" cy="12" rx="9" ry="3" fill="#7CC6FE"/><circle cx="50" cy="12" r="2.6" fill="#1F1A33"/><path d="M22 40q28 -10 56 0" fill="none" stroke="#E0A800" stroke-width="3"/>`; break;
                }
                g += `</g>`;
                return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs>${defs}</defs><g clip-path="url(#${id}c)">${g}</g></svg>`;
            }
