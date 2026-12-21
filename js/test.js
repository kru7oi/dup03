/* =====================================================
   ДУП.03 · Логика итогового теста
   Исправлено: в JSON сохраняется порядок вариантов,
   чтобы преподавательская страница могла восстановить
   правильный ответ после перемешивания.
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
    if (typeof QUESTIONS === 'undefined' || !Array.isArray(QUESTIONS)) {
        console.error('Банк вопросов не загружен');
        return;
    }

    const TOTAL_QUESTIONS = 35;
    const MAX_ATTEMPTS = 3;
    const STORAGE_KEY = 'dup03_test_state';

    /* ---------- DOM ---------- */
    const screens = {
        start:  document.getElementById('testStart'),
        play:   document.getElementById('testPlay'),
        finish: document.getElementById('testFinish')
    };
    const studentName   = document.getElementById('studentName');
    const studentGroup  = document.getElementById('studentGroup');
    const attemptsInfo  = document.getElementById('attemptsInfo');
    const startBtn      = document.getElementById('startTestBtn');

    const questionNumber = document.getElementById('questionNumber');
    const answeredCount  = document.getElementById('answeredCount');
    const testTimer      = document.getElementById('testTimer');
    const progressFill   = document.getElementById('progressFill');
    const questionTopic  = document.getElementById('questionTopic');
    const questionText   = document.getElementById('questionText');
    const optionsList    = document.getElementById('optionsList');
    const prevBtn        = document.getElementById('prevBtn');
    const nextBtn        = document.getElementById('nextBtn');
    const finishBtn      = document.getElementById('finishTestBtn');
    const jumpList       = document.getElementById('jumpList');

    const finishStudent  = document.getElementById('finishStudent');
    const finishGroup    = document.getElementById('finishGroup');
    const finishDate     = document.getElementById('finishDate');
    const finishAttempt  = document.getElementById('finishAttempt');
    const fileNamePreview = document.getElementById('fileNamePreview');
    const downloadBtn    = document.getElementById('downloadJsonBtn');

    /* ---------- Состояние ---------- */
    let state = {
        student: '',
        group: '',
        attempt: 1,
        questions: [],   // { id, topic, question, options: [тексты в показанном порядке], optionOrder: [индексы исходных], correctShown: индекс правильного в показанном порядке, selected: индекс в показанном порядке }
        current: 0,
        startedAt: null,
        finishedAt: null,
        timerId: null,
        elapsed: 0
    };

    /* ---------- localStorage ---------- */
    function loadStorage() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch (e) {
            return {};
        }
    }
    function saveStorage(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    function getAttemptsUsed() {
        const data = loadStorage();
        return data.attempts || 0;
    }
    function incrementAttempts() {
        const data = loadStorage();
        data.attempts = (data.attempts || 0) + 1;
        saveStorage(data);
        return data.attempts;
    }

    /* ---------- Перемешивание ---------- */
    function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    /* ---------- Выборка 35 вопросов ---------- */
    function pickQuestions() {
        const shuffled = shuffle(QUESTIONS);
        const selected = shuffled.slice(0, TOTAL_QUESTIONS);

        return selected.map(q => {
            // Исходные индексы вариантов: [0, 1, 2, 3]
            const originalIndices = q.options.map((_, idx) => idx);
            // Перемешиваем индексы
            const mixedIndices = shuffle(originalIndices);

            // Тексты в показанном порядке
            const shownOptions = mixedIndices.map(idx => q.options[idx]);
            // Где в показанном порядке находится правильный вариант
            const correctShown = mixedIndices.indexOf(q.correct);

            return {
                id: q.id,
                topic: q.topic,
                question: q.question,
                options: shownOptions,       // тексты в показанном порядке
                optionOrder: mixedIndices,   // порядок исходных индексов
                correctShown: correctShown,  // индекс правильного в показанном порядке
                selected: null               // индекс выбранного в показанном порядке
            };
        });
    }

    /* ---------- Таймер ---------- */
    function startTimer() {
        state.startedAt = Date.now();
        state.elapsed = 0;
        updateTimerDisplay();
        state.timerId = setInterval(() => {
            state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
            updateTimerDisplay();
        }, 1000);
    }
    function stopTimer() {
        if (state.timerId) {
            clearInterval(state.timerId);
            state.timerId = null;
        }
    }
    function updateTimerDisplay() {
        const m = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
        const s = String(state.elapsed % 60).padStart(2, '0');
        testTimer.textContent = `${m}:${s}`;
    }

    /* ---------- Отрисовка вопроса ---------- */
    function renderQuestion() {
        const q = state.questions[state.current];
        if (!q) return;

        questionNumber.textContent = state.current + 1;
        questionTopic.textContent = q.topic ? `Тема ${q.topic}` : 'Общий вопрос';
        questionText.textContent = q.question;

        optionsList.innerHTML = '';
        q.options.forEach((text, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'test-option' + (q.selected === idx ? ' is-selected' : '');
            btn.innerHTML = `<span class="test-option-letter">${String.fromCharCode(1040 + idx)}</span><span class="test-option-text">${text}</span>`;
            btn.addEventListener('click', () => selectOption(idx));
            optionsList.appendChild(btn);
        });

        updateProgress();
        updateNavButtons();
        renderJumpList();
    }

    function selectOption(idx) {
        const q = state.questions[state.current];
        q.selected = idx;
        renderQuestion();
    }

    function updateProgress() {
        const answered = state.questions.filter(q => q.selected !== null).length;
        answeredCount.textContent = answered;
        progressFill.style.width = ((state.current + 1) / state.questions.length * 100) + '%';
        finishBtn.disabled = answered < state.questions.length;
    }

    function updateNavButtons() {
        prevBtn.disabled = state.current === 0;
        nextBtn.disabled = state.current === state.questions.length - 1;
    }

    function renderJumpList() {
        jumpList.innerHTML = '';
        state.questions.forEach((q, idx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'test-jump-btn' +
                (idx === state.current ? ' is-current' : '') +
                (q.selected !== null ? ' is-answered' : '');
            b.textContent = idx + 1;
            b.addEventListener('click', () => {
                state.current = idx;
                renderQuestion();
            });
            jumpList.appendChild(b);
        });
    }

    /* ---------- Навигация ---------- */
    prevBtn.addEventListener('click', () => {
        if (state.current > 0) {
            state.current--;
            renderQuestion();
        }
    });
    nextBtn.addEventListener('click', () => {
        if (state.current < state.questions.length - 1) {
            state.current++;
            renderQuestion();
        }
    });

    /* ---------- Старт ---------- */
    function showScreen(name) {
        Object.values(screens).forEach(s => s.hidden = true);
        screens[name].hidden = false;
    }

    function renderAttemptsInfo() {
        const used = getAttemptsUsed();
        const left = MAX_ATTEMPTS - used;
        if (left <= 0) {
            attemptsInfo.innerHTML = `<div class="warn-box"><strong>Попытки исчерпаны.</strong> Вы использовали все ${MAX_ATTEMPTS} попытки. Тест больше недоступен.</div>`;
            startBtn.disabled = true;
        } else {
            attemptsInfo.innerHTML = `<div class="info-box"><strong>Осталось попыток:</strong> ${left} из ${MAX_ATTEMPTS}.</div>`;
            startBtn.disabled = false;
        }
    }

    startBtn.addEventListener('click', () => {
        const name = studentName.value.trim();
        const group = studentGroup.value.trim();
        if (!name || !group) {
            alert('Введите ФИО и группу');
            return;
        }

        const used = getAttemptsUsed();
        if (used >= MAX_ATTEMPTS) {
            alert('Попытки исчерпаны');
            return;
        }

        localStorage.setItem('dup03_student_name', name);
        localStorage.setItem('dup03_student_group', group);

        state.student = name;
        state.group = group;
        state.attempt = incrementAttempts();
        state.questions = pickQuestions();
        state.current = 0;
        state.finishedAt = null;

        showScreen('play');
        renderQuestion();
        startTimer();
    });

    /* ---------- Завершение ---------- */
    finishBtn.addEventListener('click', () => {
        if (!confirm('Завершить тест? После завершения изменить ответы будет нельзя.')) return;

        stopTimer();
        state.finishedAt = new Date();
        state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);

        finishStudent.textContent = state.student;
        finishGroup.textContent = state.group;
        finishDate.textContent = state.finishedAt.toLocaleString('ru-RU');
        finishAttempt.textContent = `Попытка ${state.attempt} из ${MAX_ATTEMPTS}`;

        const safeName = state.student.replace(/\s+/g, '_').replace(/[^a-zA-Zа-яА-Я0-9_\-]/g, '');
        const fileName = `test-${safeName}-${state.group}-попытка${state.attempt}.json`;
        fileNamePreview.textContent = fileName;

        showScreen('finish');
    });

    /* ---------- Скачивание JSON ---------- */
    function buildResultJSON() {
        return {
            student: state.student,
            group: state.group,
            date: state.finishedAt.toISOString(),
            attempt: state.attempt,
            total: state.questions.length,
            elapsedSeconds: state.elapsed,
            answers: state.questions.map(q => ({
                id: q.id,
                selected: q.selected,          // индекс в показанном порядке
                options: q.optionOrder         // порядок исходных индексов
            }))
        };
    }

    downloadBtn.addEventListener('click', () => {
        const data = buildResultJSON();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const safeName = state.student.replace(/\s+/g, '_').replace(/[^a-zA-Zа-яА-Я0-9_\-]/g, '');
        const fileName = `test-${safeName}-${state.group}-попытка${state.attempt}.json`;

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    /* ---------- Восстановление ФИО и группы ---------- */
    const savedName = localStorage.getItem('dup03_student_name');
    const savedGroup = localStorage.getItem('dup03_student_group');
    if (savedName) studentName.value = savedName;
    if (savedGroup) studentGroup.value = savedGroup;

    renderAttemptsInfo();
    showScreen('start');
});
