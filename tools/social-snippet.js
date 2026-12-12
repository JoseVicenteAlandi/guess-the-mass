            // ================= Perfil: avatar, país y cuenta sin contraseña =================
            // La cuenta es un código secreto (XXXX-XXXX-XXXX-XXXX): quien lo tiene, entra. Sin correo ni contraseña.
            const ONLINE = !window.GTM_CG;  // en los portales de juegos no hay cuentas ni salas (solo el avatar)
            const COUNTRIES = ('AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ ' +
                'DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ ' +
                'LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PR PS PT PW PY QA ' +
                'RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW').split(' ');
            const flagOf = c => /^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(ch => 0x1F1A5 + ch.charCodeAt(0))) : '';
            function countryName(c) {
                try { return new Intl.DisplayNames([t.locale], { type: 'region' }).of(c) || c; } catch (e) { return c; }
            }
            function getProfile() {
                const p = load(K.profile, null);
                const o = { avatar: AV_DEFAULT, country: '' };
                if (p && typeof p === 'object') {
                    if (typeof p.avatar === 'string') o.avatar = avCode(avParse(p.avatar));
                    if (typeof p.country === 'string' && (p.country === '' || COUNTRIES.includes(p.country))) o.country = p.country;
                    return o;
                }
                // Primera vez: el país se adivina por el idioma del navegador (es-MX → México)
                const m = (navigator.language || '').match(/[-_]([A-Za-z]{2})$/);
                if (m && COUNTRIES.includes(m[1].toUpperCase())) o.country = m[1].toUpperCase();
                return o;
            }
            const CODE_RE = /^[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/;
            const getCode = () => { const c = load(K.acct, ''); return typeof c === 'string' && CODE_RE.test(c) ? c : ''; };

            function renderProfileBtn() {
                const b = $('btn-profile');
                if (b) b.innerHTML = avatarSVG(getProfile().avatar, 44);
            }
            // Datos de la cuenta que manda el servidor → se guardan en este dispositivo
            function applyPlayer(p) {
                if (!p) return;
                save(K.nick, p.nick);
                save(K.profile, { avatar: p.avatar || AV_DEFAULT, country: p.country || '' });
                if (p.xp > getXp()) save(K.xp, p.xp);
                renderProfileBtn();
            }
            function createAccount(nick, xp = getXp()) {
                const p = getProfile();
                return api('register', '', { nick, country: p.country, avatar: p.avatar, xp: Math.max(0, xp) })
                    .then(d => { save(K.acct, d.code); applyPlayer(d.player); return d; });
            }
            // Quien ya tenía apodo de antes pasa a tener cuenta sin hacer nada (se intenta una vez al día)
            function ensureAccount() {
                if (!ONLINE || getCode() || !getNick() || load(K.acctTry, '') === today()) return;
                save(K.acctTry, today());
                createAccount(getNick()).then(() => { if (!screens.home.classList.contains('hidden')) { renderHome(); toast(t.accReady); } }).catch(() => { });
            }

            let pfDraft = null, pfTab = 'c';
            const X_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F5F3FF" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
            function openDialog(dlg) { if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } }

            function openProfile(note) {
                const p = getProfile(), code = getCode();
                pfDraft = avParse(p.avatar);
                const dlg = $('profile-dialog');
                dlg.innerHTML = `<div class="rd-wrap pf-wrap">
                    <div class="rd-top"><h2></h2><button type="button" class="icon-btn" data-pf="close">${X_ICON}</button></div>
                    <div class="pf-top">
                        <div class="pf-preview" id="pf-preview"></div>
                        <div class="pf-fields">
                            <div class="pf-lv" id="pf-lv"></div>
                            <input type="text" class="pf-input pf-online" id="pf-nick" maxlength="16" autocomplete="nickname" enterkeyhint="done">
                            <select class="pf-input pf-online" id="pf-country"></select>
                        </div>
                    </div>
                    <div class="pf-tabs" id="pf-tabs"></div>
                    <div class="pf-grid" id="pf-grid"></div>
                    <div class="pf-msg" id="pf-msg" role="status"></div>
                    <button type="button" class="cta" id="pf-save"></button>
                    <div class="pf-acc pf-online" id="pf-acc"></div>
                </div>`;
                dlg.querySelector('h2').textContent = t.profileTitle;
                dlg.querySelector('[data-pf=close]').setAttribute('aria-label', t.close);
                dlg.querySelector('[data-pf=close]').addEventListener('click', () => dlg.close());
                const lv = levelOf(getXp());
                const next = Object.values(AV_UNLOCK).filter(n => n > lv).sort((a, b) => a - b)[0];
                $('pf-lv').innerHTML = `<b>${escapeHtml(t.level(lv, levelName(lv)))}</b>` + (next ? `<br>${escapeHtml(t.pfNext(next))}` : '');
                const nick = $('pf-nick');
                nick.value = getNick();
                nick.placeholder = t.nickPlaceholder;
                nick.setAttribute('aria-label', t.nickPlaceholder);
                const sel = $('pf-country');
                sel.setAttribute('aria-label', t.pfCountry);
                const opts = COUNTRIES.map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], t.locale));
                [['', t.pfNoCountry], ...opts].forEach(([c, n]) => {
                    const o = document.createElement('option');
                    o.value = c;
                    o.textContent = c ? `${flagOf(c)} ${n}` : `🌍 ${n}`;
                    sel.appendChild(o);
                });
                sel.value = p.country;
                const tabs = $('pf-tabs');
                AV_PARTS.forEach((part, i) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.dataset.part = part;
                    b.textContent = t.pfParts[i];
                    b.addEventListener('click', () => { sfx.tap(); pfTab = part; renderPf(); });
                    tabs.appendChild(b);
                });
                $('pf-save').textContent = t.pfSave;
                $('pf-save').addEventListener('click', savePf);
                const msg = $('pf-msg');
                msg.textContent = note || (ONLINE && !code ? t.pfHintNoAcc : '');

                const acc = $('pf-acc');
                if (code) {
                    acc.innerHTML = `<b class="pf-acc-t"></b><div class="pf-code"><code></code><button type="button" class="ghost-btn" data-pf="copy"></button></div><div class="pf-help"></div><button type="button" class="text-btn" data-pf="logout"></button>`;
                    acc.querySelector('.pf-acc-t').textContent = t.pfCodeTitle;
                    acc.querySelector('code').textContent = code;
                    acc.querySelector('[data-pf=copy]').textContent = t.pfCopy;
                    acc.querySelector('[data-pf=copy]').addEventListener('click', () => copyText(code, t.pfCodeCopied));
                    acc.querySelector('.pf-help').textContent = t.pfCodeHelp;
                    acc.querySelector('[data-pf=logout]').textContent = t.pfLogout;
                    acc.querySelector('[data-pf=logout]').addEventListener('click', () => {
                        if (!confirm(t.pfLogoutAsk)) return;
                        save(K.acct, ''); save(K.nick, ''); save(K.acctTry, today());
                        openProfile(); renderHome();
                    });
                } else {
                    acc.innerHTML = `<div class="pf-help"></div><form class="rank-form" novalidate><input type="text" maxlength="19" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"><button type="submit"></button></form>`;
                    acc.querySelector('.pf-help').textContent = t.pfHaveCode;
                    const inp = acc.querySelector('input');
                    inp.setAttribute('aria-label', t.pfCodeTitle);
                    acc.querySelector('button').textContent = t.pfLogin;
                    acc.querySelector('form').addEventListener('submit', ev => {
                        ev.preventDefault();
                        const raw = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                        const fail = txt => { msg.className = 'pf-msg err'; msg.textContent = txt; };
                        if (raw.length !== 16) return fail(t.pfBadCode);
                        const c = raw.match(/.{4}/g).join('-');
                        api('login', '', { code: c })
                            .then(d => {
                                save(K.acct, c);
                                applyPlayer(d.player);
                                // Si aquí tenía más experiencia, la cuenta se queda con la mayor
                                api('profile', '', { code: c, xp: getXp() }).catch(() => { });
                                sfx.good();
                                openProfile(t.pfLoggedIn(d.player.nick));
                                renderHome();
                            })
                            .catch(er => fail(er.code === 'bad_code' ? t.pfBadCode : t.pfOffline.split('.')[0] + '.'));
                    });
                }
                renderPf();
                openDialog(dlg);
            }

            function renderPf() {
                const lv = levelOf(getXp());
                $('pf-preview').innerHTML = avatarSVG(avCode(pfDraft), 88);
                $$('#pf-tabs button').forEach(b => { const on = b.dataset.part === pfTab; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
                const grid = $('pf-grid');
                grid.innerHTML = '';
                const label = t.pfParts[AV_PARTS.indexOf(pfTab)];
                for (let i = 0; i < AV_COUNT[pfTab]; i++) {
                    const need = avUnlockLevel(pfTab, i), locked = need > lv, on = pfDraft[pfTab] === i;
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = (on ? 'on' : '') + (locked ? ' locked' : '');
                    b.innerHTML = avatarSVG(avCode({ ...pfDraft, [pfTab]: i }), 56) + (locked ? `<span class="lk">${escapeHtml(t.pfLocked(need))}</span>` : '');
                    b.setAttribute('aria-label', `${label} ${i + 1}` + (locked ? `. ${t.pfLockedToast(need)}` : ''));
                    b.setAttribute('aria-pressed', on);
                    b.addEventListener('click', () => {
                        if (locked) { toast(t.pfLockedToast(need)); sfx.meh(); return; }
                        sfx.tap(); pfDraft[pfTab] = i; renderPf();
                    });
                    grid.appendChild(b);
                }
            }

            function savePf() {
                const dlg = $('profile-dialog'), msg = $('pf-msg'), btn = $('pf-save');
                const nickIn = $('pf-nick').value.trim().replace(/\s+/g, ' ');
                const country = $('pf-country').value, avatar = avCode(pfDraft);
                const fail = txt => { msg.className = 'pf-msg err'; msg.textContent = txt; };
                save(K.profile, { avatar, country });
                renderProfileBtn();
                const done = () => { sfx.good(); toast(t.pfSaved); dlg.close(); renderHome(); sideAt = 0; };
                if (!ONLINE) return done();
                if (nickIn && !NICK_RE.test(nickIn)) return fail(t.nickInvalid);
                const code = getCode();
                let req;
                if (code) req = api('profile', '', { code, nick: nickIn || getNick(), country, avatar, xp: getXp() }).then(d => { applyPlayer(d.player); done(); });
                else if (nickIn) req = createAccount(nickIn).then(() => { sfx.good(); openProfile(t.pfCreated); renderHome(); sideAt = 0; });
                else return done();
                btn.disabled = true;
                req.catch(er => fail(er.code === 'nick_taken' ? t.pfNickTaken : er.code === 'nick_invalid' ? t.nickInvalid : t.pfOffline))
                    .finally(() => { if ($('pf-save')) $('pf-save').disabled = false; });
            }

            // Fila de ranking con avatar y bandera
            function rankName(el, row) {
                el.innerHTML = (row.avatar ? avatarSVG(row.avatar, 26) : avatarSVG(AV_DEFAULT, 26).replace('class="avatar"', 'class="avatar ghost"')) + '<span class="tx"></span>';
                el.querySelector('.tx').textContent = (row.country ? flagOf(row.country) + ' ' : '') + row.nick;
            }

            // Piezas nuevas al subir de nivel (en la tarjeta de nivel del final)
            function renderUnlocks(lvB, lvA) {
                const box = $('end-unlock');
                const news = [];
                for (let l = lvB + 1; l <= lvA; l++) news.push(...avNewAt(l));
                if (!news.length) { box.classList.add('hidden'); return; }
                const base = avParse(getProfile().avatar);
                box.classList.remove('hidden');
                box.innerHTML = `<div class="eu-av">${news.slice(0, 4).map(k => avatarSVG(avCode({ ...base, [k[0]]: Number(k.slice(1)) }), 40)).join('')}</div>
                    <div class="eu-tx"><b></b><button type="button" class="text-btn"></button></div>`;
                box.querySelector('b').textContent = t.unlockNew(news.length);
                box.querySelector('button').textContent = t.unlockGo;
                box.querySelector('button').addEventListener('click', () => { sfx.tap(); pfTab = news[0][0]; openProfile(); pfTab = news[0][0]; renderPf(); });
            }

            // ================= Salas privadas (1 contra 1 o hasta 8) =================
            // Todos juegan con la misma semilla (los mismos objetos). El juego pregunta al servidor cada poco cómo va la sala.
            let room = null;   // { code, token, mode, state, gen, seed, players, host, timer, startGen, built }
            let rmMode = 'classic';
            const roomErr = er => ({ bad_room: t.roomErrCode, started: t.roomErrStarted, full: t.roomErrFull, nick_invalid: t.nickInvalid }[er && er.code] || t.roomErr);
            const roomBody = extra => { const p = getProfile(); return { room: room && room.code, token: room && room.token, nick: getNick(), avatar: p.avatar, country: p.country, code: getCode(), ...extra }; };
            const roomLink = code => `${baseUrl()}?sala=${code}` + (lang === 'en' ? '&lang=en' : '');

            function openRooms(prefill) {
                const dlg = $('room-dialog');
                if (room) { renderLobby(); openDialog(dlg); return; }
                dlg.innerHTML = `<div class="rd-wrap pf-wrap">
                    <div class="rd-top"><h2></h2><button type="button" class="icon-btn" data-rm="close">${X_ICON}</button></div>
                    <p class="rm-intro"></p>
                    <div class="rm-nick"><label for="rm-nick" class="pf-help"></label><input type="text" class="pf-input" id="rm-nick" maxlength="16" autocomplete="nickname"></div>
                    <div class="rm-box">
                        <div class="seg" role="group" id="rm-mode"><button type="button" data-rm-mode="classic"></button><button type="button" data-rm-mode="duel"></button></div>
                        <button type="button" class="cta" id="rm-create"></button>
                    </div>
                    <div class="rm-box">
                        <label for="rm-code" class="pf-help" id="rm-join-l"></label>
                        <form class="rank-form" id="rm-join" novalidate><input type="text" id="rm-code" class="rm-code-in" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="submit"></button></form>
                    </div>
                    <div class="pf-msg err" id="rm-msg" role="status"></div>
                </div>`;
                dlg.querySelector('h2').textContent = t.roomsTitle;
                dlg.querySelector('.rm-intro').textContent = t.roomsIntro;
                dlg.querySelector('[data-rm=close]').setAttribute('aria-label', t.close);
                dlg.querySelector('[data-rm=close]').addEventListener('click', () => dlg.close());
                const nickBox = dlg.querySelector('.rm-nick');
                nickBox.classList.toggle('hidden', !!getNick());
                nickBox.querySelector('label').textContent = t.roomNickAsk;
                $('rm-nick').placeholder = t.nickPlaceholder;
                $$('[data-rm-mode]').forEach(b => {
                    b.textContent = modeName(b.dataset.rmMode);
                    b.addEventListener('click', () => { sfx.tap(); rmMode = b.dataset.rmMode; paintMode(); });
                });
                const paintMode = () => $$('[data-rm-mode]').forEach(b => { const on = b.dataset.rmMode === rmMode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
                paintMode();
                $('rm-create').textContent = t.roomCreate;
                $('rm-join-l').textContent = t.roomJoinLabel;
                $('rm-code').placeholder = 'ABCD';
                if (prefill) $('rm-code').value = prefill;
                dlg.querySelector('#rm-join button').textContent = t.roomJoin;
                const msg = $('rm-msg');
                const busy = on => { const x = $('rm-create'), y = dlg.querySelector('#rm-join button'); if (x) x.disabled = on; if (y) y.disabled = on; };
                const needNick = () => {
                    if (getNick()) return true;
                    const v = $('rm-nick').value.trim().replace(/\s+/g, ' ');
                    if (!NICK_RE.test(v)) { msg.textContent = t.nickInvalid; $('rm-nick').focus(); return false; }
                    save(K.nick, v);
                    return true;
                };
                $('rm-create').addEventListener('click', () => {
                    if (!needNick()) return;
                    msg.textContent = ''; busy(true); sfx.tap();
                    api('room_create', '', { ...roomBody(), mode: rmMode })
                        .then(d => enterRoom(d.room, d.token))
                        .catch(er => { msg.textContent = roomErr(er); })
                        .finally(() => busy(false));
                });
                $('rm-join').addEventListener('submit', ev => {
                    ev.preventDefault();
                    const c = $('rm-code').value.toUpperCase().replace(/[^A-Z]/g, '');
                    if (c.length !== 4) { msg.textContent = t.roomErrCode; return; }
                    if (!needNick()) return;
                    msg.textContent = ''; busy(true); sfx.tap();
                    api('room_join', '', { ...roomBody(), room: c })
                        .then(d => enterRoom(d.room, d.token))
                        .catch(er => { msg.textContent = roomErr(er); })
                        .finally(() => busy(false));
                });
                openDialog(dlg);
                if (prefill && getNick()) $('rm-join').requestSubmit ? $('rm-join').requestSubmit() : null;
            }

            function enterRoom(code, token) {
                room = { code, token, mode: 'classic', state: 'lobby', gen: 0, seed: null, players: [], host: false, startGen: 0, built: false };
                renderLobby();
                roomPoll();
            }

            function roomPoll() {
                const r = room;
                if (!r) return;
                clearTimeout(r.timer);
                api('room_state', `&room=${r.code}&token=${encodeURIComponent(r.token)}`)
                    .then(d => {
                        if (room !== r) return;
                        const prevGen = r.gen, prevState = r.state;
                        Object.assign(r, { mode: d.mode, state: d.state, gen: d.gen, seed: d.seed, players: d.players, startsIn: d.starts_in });
                        r.host = d.players.some(p => p.me && p.host);
                        onRoomState(prevState, prevGen);
                    })
                    .catch(er => { if (room === r && (er.code === 'not_member' || er.code === 'bad_room')) { roomClose(); toast(t.roomErrCode); } })
                    .finally(() => {
                        if (room !== r) return;
                        const quick = r.state === 'lobby' || (r.state === 'done' && !screens.end.classList.contains('hidden'));
                        r.timer = setTimeout(roomPoll, document.hidden ? 5000 : quick ? 1500 : 2500);
                    });
            }

            function onRoomState(prevState, prevGen) {
                const r = room;
                if (r.state === 'playing' && r.startGen !== r.gen && r.seed !== null) {
                    // ¡Empieza! Cuenta atrás y a jugar todos con los mismos objetos
                    r.startGen = r.gen;
                    roomCountdown(Date.now() + (r.startsIn || 0) * 1000);
                    return;
                }
                if (r.state === 'lobby' && prevGen && r.gen !== prevGen) {
                    // Revancha: todos vuelven a la sala de espera
                    r.built = false;
                    openDialog($('room-dialog'));
                }
                if ($('room-dialog').open && r.state === 'lobby') renderLobby();
                if (variant === 'room' && (!screens.game.classList.contains('hidden') || !screens.duel.classList.contains('hidden'))) renderRoomLive();
                if (variant === 'room' && !screens.end.classList.contains('hidden')) renderRoomCard();
            }

            function renderLobby() {
                const r = room, dlg = $('room-dialog');
                if (!r.built) {
                    r.built = true;
                    dlg.innerHTML = `<div class="rd-wrap pf-wrap">
                        <div class="rd-top"><h2></h2><button type="button" class="icon-btn" data-rm="close">${X_ICON}</button></div>
                        <div class="rm-box rm-center"><div class="pf-help" id="rl-share"></div><div class="room-code" id="rl-code"></div>
                            <button type="button" class="ghost-btn" id="rl-link"></button></div>
                        <div class="rank-lines" id="rl-mode"></div>
                        <div class="pf-help" id="rl-count"></div>
                        <ul class="room-list" id="rl-list"></ul>
                        <div class="pf-help rm-center" id="rl-wait"></div>
                        <button type="button" class="cta" id="rl-start"></button>
                        <button type="button" class="text-btn" id="rl-leave"></button>
                    </div>`;
                    dlg.querySelector('h2').textContent = t.roomsTitle;
                    dlg.querySelector('[data-rm=close]').setAttribute('aria-label', t.roomLeave);
                    dlg.querySelector('[data-rm=close]').addEventListener('click', () => dlg.close());
                    $('rl-share').textContent = t.roomShare;
                    $('rl-code').textContent = r.code;
                    $('rl-link').textContent = navigator.share ? t.roomSendLink : t.roomCopyLink;
                    $('rl-link').addEventListener('click', () => {
                        const url = roomLink(r.code), text = t.roomShareText(r.code);
                        if (navigator.share) navigator.share({ title: 'Guess the Mass', text, url }).catch(() => { });
                        else copyText(text + '\n' + url, t.linkCopied);
                    });
                    $('rl-start').textContent = t.roomStart;
                    $('rl-start').addEventListener('click', () => {
                        sfx.tap();
                        $('rl-start').disabled = true;
                        api('room_start', '', roomBody()).then(roomPoll).catch(er => toast(roomErr(er)));
                    });
                    $('rl-leave').textContent = t.roomLeave;
                    $('rl-leave').addEventListener('click', () => dlg.close());
                }
                $('rl-mode').innerHTML = t.roomMode(escapeHtml(modeName(r.mode)));
                $('rl-count').textContent = t.roomPlayers(r.players.length);
                const list = $('rl-list');
                list.innerHTML = '';
                r.players.forEach(p => {
                    const li = document.createElement('li');
                    if (p.me) li.className = 'me';
                    li.innerHTML = avatarSVG(p.avatar, 34) + '<span class="tx"></span><span class="tag"></span>';
                    li.querySelector('.tx').textContent = (p.country ? flagOf(p.country) + ' ' : '') + p.nick;
                    li.querySelector('.tag').textContent = p.host ? '👑 ' + t.roomHost : p.me ? t.chartYou : '';
                    list.appendChild(li);
                });
                const enough = r.players.length >= 2;
                $('rl-start').classList.toggle('hidden', !r.host);
                $('rl-start').disabled = !enough;
                $('rl-wait').textContent = r.host ? (enough ? '' : t.roomNeed2) : t.roomWaitHost;
            }

            function roomCountdown(at) {
                const r = room, dlg = $('room-dialog');
                r.built = false;
                dlg.innerHTML = `<div class="rd-wrap rm-center"><div class="pf-help"></div><div class="room-count" id="rc-n"></div><div class="rank-lines"></div></div>`;
                dlg.querySelector('.pf-help').textContent = t.roomStarting;
                dlg.querySelector('.rank-lines').innerHTML = t.roomMode(escapeHtml(modeName(r.mode)));
                r.starting = true;
                openDialog(dlg);
                const tick = () => {
                    if (room !== r) return;
                    const left = Math.ceil((at - Date.now()) / 1000);
                    if (left > 0) { $('rc-n').textContent = left; sfx.tick(); setTimeout(tick, Math.min(1000, at - Date.now() - (left - 1) * 1000 + 10)); return; }
                    dlg.close();
                    r.starting = false;
                    startGame(r.mode, { variant: 'room', seed: r.seed });
                };
                tick();
            }

            // Al cerrar la sala de espera (X, Esc o «Salir») se sale de la sala
            $('room-dialog').addEventListener('close', () => { if (room && room.state === 'lobby' && !room.starting) roomClose(true); });
            $('room-dialog').addEventListener('click', ev => { if (ev.target === ev.currentTarget && !(room && room.starting)) ev.currentTarget.close(); });
            $('profile-dialog').addEventListener('click', ev => { if (ev.target === ev.currentTarget) ev.currentTarget.close(); });

            function roomClose(tellServer) {
                const r = room;
                if (!r) return;
                room = null;
                clearTimeout(r.timer);
                if (tellServer) api('room_leave', '', { room: r.code, token: r.token }).catch(() => { });
                $('room-live').classList.add('hidden');
                $('room-card').classList.add('hidden');
                const dlg = $('room-dialog');
                if (dlg.open) dlg.close();
            }

            // Marcador en directo durante la partida
            function renderRoomLive() {
                const box = $('room-live');
                if (variant !== 'room' || !room) { box.classList.add('hidden'); return; }
                const hud = scr().querySelector('.hud');
                if (box.previousElementSibling !== hud) hud.after(box);
                box.classList.remove('hidden');
                const ps = room.players.map(p => p.me ? { ...p, score, progress: history.length } : p).sort((a, b) => b.score - a.score);
                box.innerHTML = '';
                ps.forEach(p => {
                    const s = document.createElement('span');
                    if (p.me) s.className = 'me';
                    if (p.away && !p.finished) s.classList.add('away');
                    s.innerHTML = avatarSVG(p.avatar, 22) + '<i></i>';
                    s.querySelector('i').textContent = `${p.nick} · ${fmtNum(p.score)}` + (p.finished ? ' ✓' : ` (${p.progress}/${ROUNDS})`);
                    box.appendChild(s);
                });
            }

            const answersOf = () => history.map(h => mode === 'duel'
                ? { a: ITEMS.indexOf(h.pair.a), b: ITEMS.indexOf(h.pair.b), t: h.t }
                : { i: ITEMS.indexOf(h.it), g: h.guess });

            function roomRoundDone() {
                if (variant !== 'room' || !room) return;
                api('room_progress', '', { room: room.code, token: room.token, round: history.length, score }).catch(() => { });
                renderRoomLive();
            }

            function roomFinish() {
                const r = room;
                if (!r) return;
                const p = r.players.find(x => x.me);
                if (p) Object.assign(p, { score, progress: ROUNDS, finished: true });
                api('room_finish', '', { room: r.code, token: r.token, answers: answersOf(), code: getCode() })
                    .then(roomPoll).catch(() => { });
            }

            // Resultados de la sala en la pantalla final
            function renderRoomCard() {
                const card = $('room-card');
                if (variant !== 'room' || !room) { card.classList.add('hidden'); return; }
                const r = room;
                card.classList.remove('hidden');
                const ps = r.players.slice().sort((a, b) => b.score - a.score);
                const done = r.state === 'done';
                let head = t.roomResults;
                if (done && ps.length) {
                    const top = ps.filter(p => p.score === ps[0].score);
                    head = top.length > 1 ? t.roomTie : top[0].me ? t.roomYouWin : t.roomWinner(top[0].nick);
                }
                card.innerHTML = `<div class="rank-big rm-head"></div><ul class="room-list"></ul><div class="pf-help rm-wait"></div><div class="rm-actions"></div>`;
                card.querySelector('.rm-head').textContent = (done ? '🏆 ' : '') + head;
                const ul = card.querySelector('ul');
                ps.forEach((p, i) => {
                    const li = document.createElement('li');
                    if (p.me) li.className = 'me';
                    li.innerHTML = `<span class="pos"></span>${avatarSVG(p.avatar, 30)}<span class="tx"></span><span class="sc"></span>`;
                    li.querySelector('.pos').textContent = i + 1;
                    li.querySelector('.tx').textContent = (p.country ? flagOf(p.country) + ' ' : '') + p.nick;
                    li.querySelector('.sc').innerHTML = p.finished ? fmtNum(p.score) : `<small>${escapeHtml(p.away ? t.roomLeft : t.roomPlaying(p.progress))}</small> ${fmtNum(p.score)}`;
                    ul.appendChild(li);
                });
                const acts = card.querySelector('.rm-actions');
                if (r.host) {
                    acts.innerHTML = `<button type="button" class="cta" data-ra="${r.mode}"></button><button type="button" class="text-btn" data-ra="${r.mode === 'duel' ? 'classic' : 'duel'}"></button>`;
                    acts.children[0].textContent = t.roomAgain;
                    acts.children[1].textContent = t.roomAgainOther(modeName(r.mode === 'duel' ? 'classic' : 'duel'));
                    acts.querySelectorAll('[data-ra]').forEach(b => b.addEventListener('click', () => {
                        sfx.tap();
                        acts.querySelectorAll('button').forEach(x => x.disabled = true);
                        api('room_again', '', { room: r.code, token: r.token, mode: b.dataset.ra }).then(roomPoll).catch(er => toast(roomErr(er)));
                    }));
                    if (!done) card.querySelector('.rm-wait').textContent = t.roomWaitOthers;
                } else card.querySelector('.rm-wait').textContent = done ? t.roomWaitAgain : t.roomWaitOthers;
                const leave = document.createElement('button');
                leave.type = 'button'; leave.className = 'text-btn'; leave.textContent = t.roomLeave;
                leave.addEventListener('click', () => { roomClose(true); show('home'); });
                acts.appendChild(leave);
            }
