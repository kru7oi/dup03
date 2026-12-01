/* =====================================================
   Диспетчер 112 — игровая логика
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('gameModal');
    if (!modal) return;

    const closeBtn    = document.getElementById('gameClose');
    const startScreen = document.getElementById('gameStart');
    const playScreen  = document.getElementById('gamePlay');
    const endScreen   = document.getElementById('gameEnd');
    const startBtn    = document.getElementById('gameStartBtn');
    const restartBtn  = document.getElementById('gameRestartBtn');

    const scoreEl    = document.getElementById('gameScore');
    const timeEl     = document.getElementById('gameTime');
    const bestEl     = document.getElementById('gameBest');
    const finalScore = document.getElementById('gameFinalScore');
    const bestNote   = document.getElementById('gameBestNote');
    const callsEl    = document.getElementById('gameCalls');
    const servicesEl = document.getElementById('gameServices');
    const hintEl     = document.getElementById('gameHint');

    const ROUND_TIME      = 90;
    const CALL_LIFETIME   = 9;
    const MAX_CALLS       = 3;
    const SPAWN_INTERVAL  = 2000;
    const TICK_INTERVAL   = 100;
    const SCORE_CORRECT   = 10;
    const SCORE_WRONG     = -5;
    const SCORE_EXPIRED   = -8;

    const CALL_TYPES = [
        { service: 'fire', titles: [
            'Пожар в квартире','Возгорание в подвале','Горит автомобиль','Лесной пожар',
            'Задымление в подъезде','Обрушение здания','Пожар на складе','Горит сухая трава',
            'Замыкание проводки','Пожар на балконе','Возгорание мусора','Пожар на кухне',
            'Загорелся электроприбор','Горит бытовка','Пожар на заправке','Возгорание в гараже',
            'Горит крыша дома','Пожар в школе','Пожар в торговом центре','Дым из окон квартиры'
        ]},
        { service: 'police', titles: [
            'Кража в магазине','Подозрительный предмет','Нарушение порядка','Угон автомобиля',
            'Драка во дворе','Мародёрство','Угроза жизни','Проникновение в дом','Ограбление',
            'Хулиганство','Похищение','Взлом двери','Пропал человек','Уличная драка',
            'Кража кошелька','Порча имущества','Незаконная торговля','Угрозы по телефону',
            'Вандализм','Разбойное нападение'
        ]},
        { service: 'ambulance', titles: [
            'Пострадавший в ДТП','Человек без сознания','Сердечный приступ','Травма при пожаре',
            'Плохое самочувствие','Вызов врача на дом','Перелом конечности','Ожог','Отравление',
            'Потеря сознания','Ранение','Аллергическая реакция','Тяжёлое состояние',
            'Высокая температура','Кровотечение','Сильная головная боль','Пищевое отравление',
            'Обморок','Судорожный приступ','Сильная боль в груди'
        ]},
        { service: 'gas', titles: [
            'Запах газа в подъезде','Утечка газа','Химическая авария','Повреждение газопровода',
            'Резкий запах химии','Авария на заводе','Утечка хлора','Разлив ртути',
            'Аммиачная утечка','Повреждение цистерны','Взрыв бытового газа','Утечка пропана',
            'Отравление газом','Разгерметизация баллона','Загазованность помещения',
            'Утечка метана','Повреждение трубы','Авария на газовой станции','Запах ацетона',
            'Разлив кислоты'
        ]}
    ];

    const ALL_CALLS = CALL_TYPES.flatMap(type =>
        type.titles.map(title => ({ service: type.service, title }))
    );

    const state = {
        running: false, score: 0, time: ROUND_TIME,
        calls: [], selectedId: null,
        best: parseInt(localStorage.getItem('dispatch_best') || '0', 10)
    };

    let tickInterval = null;
    let spawnInterval = null;

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    function updateHUD() {
        scoreEl.textContent = state.score;
        const t  = Math.ceil(state.time);
        const mm = String(Math.floor(t / 60)).padStart(2, '0');
        const ss = String(t % 60).padStart(2, '0');
        timeEl.textContent = `${mm}:${ss}`;
        bestEl.textContent = state.best;
    }

    function updateHint() {
        if (state.calls.length === 0) hintEl.textContent = 'Ожидание вызовов...';
        else if (state.selectedId)    hintEl.textContent = 'Выберите службу для отправки';
        else                          hintEl.textContent = 'Выберите вызов, затем нажмите на службу';
    }

    function showToast(text, type) {
        const toast = document.createElement('div');
        toast.className = `game-toast game-toast--${type}`;
        toast.textContent = text;
        playScreen.appendChild(toast);
        setTimeout(() => toast.remove(), 1100);
    }

    function spawnCall() {
        if (!state.running || state.calls.length >= MAX_CALLS) return;
        const activeTitles = new Set(state.calls.map(c => c.title));
        const available = ALL_CALLS.filter(c => !activeTitles.has(c.title));
        if (available.length === 0) return;

        const chosen = pick(available);
        const call = {
            id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            service: chosen.service,
            title: chosen.title,
            timeLeft: CALL_LIFETIME,
            el: null, barEl: null
        };
        state.calls.push(call);
        renderCall(call);
        updateHint();
    }

    function renderCall(call) {
        const card = document.createElement('div');
        card.className = 'call-card';
        card.dataset.callId = call.id;
        card.innerHTML = `
            <span class="call-title">${call.title}</span>
            <div class="call-bar"><span class="call-bar-fill"></span></div>
        `;
        card.addEventListener('click', () => selectCall(call.id));
        callsEl.appendChild(card);
        call.el    = card;
        call.barEl = card.querySelector('.call-bar-fill');
        updateCallBar(call);
    }

    function updateCallBar(call) {
        if (!call.barEl) return;
        const ratio = Math.max(0, call.timeLeft / CALL_LIFETIME);
        call.barEl.style.transform = `scaleX(${ratio})`;
        if (ratio < 0.3) call.barEl.style.background = '#c04040';
    }

    function selectCall(id) {
        if (!state.running) return;
        state.selectedId = (state.selectedId === id) ? null : id;
        state.calls.forEach(c => {
            if (c.el) c.el.classList.toggle('is-selected', c.id === state.selectedId);
        });
        updateHint();
    }

    function removeCall(call) {
        if (call.el && call.el.parentNode) call.el.parentNode.removeChild(call.el);
        state.calls = state.calls.filter(c => c.id !== call.id);
        if (state.selectedId === call.id) state.selectedId = null;
        updateHint();
    }

    function expireCall(call) {
        state.score += SCORE_EXPIRED;
        showToast(`${SCORE_EXPIRED} · просрочено`, 'bad');
        removeCall(call);
        updateHUD();
    }

    function dispatch(service) {
        if (!state.running) return;
        const call = state.calls.find(c => c.id === state.selectedId);
        if (!call) { showToast('Сначала выберите вызов', 'bad'); return; }

        if (call.service === service) {
            state.score += SCORE_CORRECT;
            showToast(`+${SCORE_CORRECT}`, 'good');
            removeCall(call);
        } else {
            state.score += SCORE_WRONG;
            showToast(`${SCORE_WRONG} · не та служба`, 'bad');
        }
        updateHUD();
    }

    function tick() {
        if (!state.running) return;
        state.time -= TICK_INTERVAL / 1000;
        if (state.time <= 0) {
            state.time = 0; updateHUD(); endGame(); return;
        }
        updateHUD();
        for (let i = state.calls.length - 1; i >= 0; i--) {
            const call = state.calls[i];
            call.timeLeft -= TICK_INTERVAL / 1000;
            if (call.timeLeft <= 0) expireCall(call);
            else updateCallBar(call);
        }
    }

    function startGame() {
        state.running = true;
        state.score = 0;
        state.time  = ROUND_TIME;
        state.calls = [];
        state.selectedId = null;

        callsEl.innerHTML = '';
        startScreen.hidden = true;
        endScreen.hidden   = true;
        playScreen.hidden  = false;

        updateHUD();
        updateHint();

        spawnCall();
        setTimeout(spawnCall, 600);

        clearInterval(tickInterval);
        clearInterval(spawnInterval);
        tickInterval  = setInterval(tick, TICK_INTERVAL);
        spawnInterval = setInterval(spawnCall, SPAWN_INTERVAL);
    }

    function endGame() {
        state.running = false;
        clearInterval(tickInterval);
        clearInterval(spawnInterval);
        tickInterval = spawnInterval = null;

        callsEl.innerHTML = '';
        state.calls = [];
        state.selectedId = null;

        let note;
        if (state.score > state.best) {
            state.best = state.score;
            localStorage.setItem('dispatch_best', state.best);
            note = '🎉 Новый рекорд!';
        } else {
            note = `Рекорд: ${state.best}`;
        }
        finalScore.textContent = state.score;
        bestNote.textContent   = note;

        playScreen.hidden  = true;
        startScreen.hidden = true;
        endScreen.hidden   = false;
    }

    function stopGame() {
        state.running = false;
        clearInterval(tickInterval);
        clearInterval(spawnInterval);
        tickInterval = spawnInterval = null;
        callsEl.innerHTML = '';
        state.calls = [];
        state.selectedId = null;
    }

    function openGame() {
        // Закрыть вторую игру, если открыта
        const other = document.getElementById('flappyModal');
        if (other && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            other.setAttribute('aria-hidden', 'true');
        }

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        stopGame();
        startScreen.hidden = false;
        playScreen.hidden  = true;
        endScreen.hidden   = true;
        updateHUD();
    }

    function closeGame() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        stopGame();
    }

    /* ---------- Открытие по событию из меню/папки ---------- */
    document.addEventListener('game:open', (e) => {
        if (e.detail && e.detail.game === 'dispatch') openGame();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeGame);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeGame();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) closeGame();
    });

    if (startBtn)   startBtn.addEventListener('click', startGame);
    if (restartBtn) restartBtn.addEventListener('click', startGame);

    servicesEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.service-btn');
        if (!btn) return;
        dispatch(btn.dataset.service);
    });

    updateHUD();
});