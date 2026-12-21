/* =====================================================
   ДУП.03 · Проверка итогового теста
   Учитывает перемешивание вариантов.
   Правильный ответ в показанном порядке вычисляется как
   options.indexOf(банк.correct), где options — порядок
   исходных индексов из JSON.
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
    if (typeof QUESTIONS === 'undefined' || !Array.isArray(QUESTIONS)) {
        console.error('Банк вопросов не загружен');
        return;
    }

    /* ---------- Карта вопросов по id ---------- */
    const QUESTIONS_MAP = {};
    QUESTIONS.forEach(q => { QUESTIONS_MAP[q.id] = q; });

    /* ---------- DOM ---------- */
    const fileInput    = document.getElementById('fileInput');
    const dropZone     = document.getElementById('dropZone');
    const resultBlock  = document.getElementById('resultBlock');
    const resultHeader = document.getElementById('resultHeader');
    const resultScore  = document.getElementById('resultScore');
    const resultDetails = document.getElementById('resultDetails');
    const reviewBlock  = document.getElementById('reviewBlock');
    const reviewList   = document.getElementById('reviewList');

    /* ---------- Загрузка файла ---------- */
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('is-dragover');
    });
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('is-dragover');
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('is-dragover');
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });

    function handleFile(file) {
        if (!file.name.toLowerCase().endsWith('.json')) {
            alert('Нужен JSON-файл');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(reader.result);
                checkResult(data);
            } catch (err) {
                alert('Не удалось разобрать JSON: ' + err.message);
            }
        };
        reader.readAsText(file);
    }

    /* ---------- Проверка ---------- */
       function checkResult(data) {
        if (!data || !Array.isArray(data.answers)) {
            alert('Некорректный формат файла');
            return;
        }

        if (data.version !== 3) {
            alert('JSON создан старой версией теста (без поля version). Попросите студента пройти тест заново после обновления страницы (Ctrl+Shift+R).');
            return;
        }

        for (const ans of data.answers) {
            if (!Array.isArray(ans.options) || ans.options.length !== 4) {
                alert('В JSON отсутствует поле options. Это старая версия теста. Студент должен пройти тест заново.');
                return;
            }
        }

        let correctCount = 0;
        const review = [];

        data.answers.forEach(ans => {
            const q = QUESTIONS_MAP[ans.id];
            if (!q) return;

            const optionOrder = Array.isArray(ans.options)
                ? ans.options
                : q.options.map((_, i) => i);

            const correctShown = optionOrder.indexOf(q.correct);
            const shownOptions = optionOrder.map(idx => q.options[idx]);

            const isCorrect = ans.selected === correctShown;
            if (isCorrect) correctCount++;

            review.push({
                id: ans.id,
                question: q.question,
                options: shownOptions,
                correct: correctShown,
                selected: ans.selected,
                isCorrect
            });
        });

        const total = data.total || data.answers.length;
        const percent = total > 0 ? Math.round(correctCount / total * 100) : 0;

        let grade = '2';
        if (percent >= 90) grade = '5';
        else if (percent >= 75) grade = '4';
        else if (percent >= 60) grade = '3';

        renderResult(data, correctCount, total, percent, grade);
        renderReview(review);
    }

    /* ---------- Отображение результата ---------- */
    function renderResult(data, correct, total, percent, grade) {
        resultBlock.hidden = false;

        resultHeader.innerHTML = `
            <div class="test-result-student">
                <i class="ri-user-line"></i>
                <strong>${escapeHtml(data.student || '—')}</strong>
                <span>${escapeHtml(data.group || '—')}</span>
            </div>
            <div class="test-result-meta">
                <span><i class="ri-calendar-line"></i> ${data.date ? new Date(data.date).toLocaleString('ru-RU') : '—'}</span>
                <span><i class="ri-repeat-line"></i> Попытка №${data.attempt || '—'}</span>
                <span><i class="ri-time-line"></i> ${formatTime(data.elapsedSeconds)}</span>
            </div>
        `;

        resultScore.innerHTML = `
            <div class="score-card">
                <div class="score-value">${correct} / ${total}</div>
                <div class="score-label">Правильных ответов</div>
            </div>
            <div class="score-card">
                <div class="score-value">${percent}%</div>
                <div class="score-label">Процент</div>
            </div>
            <div class="score-card score-card--grade grade-${grade}">
                <div class="score-value">${grade}</div>
                <div class="score-label">Оценка</div>
            </div>
        `;

        resultDetails.innerHTML = `
            <div class="info-box">
                <h6>Шкала оценки</h6>
                <p>90–100% — 5 · 75–89% — 4 · 60–74% — 3 · &lt;60% — 2</p>
            </div>
        `;
    }

    /* ---------- Разбор ответов ---------- */
    function renderReview(review) {
        reviewBlock.hidden = false;
        reviewList.innerHTML = '';

        review.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'review-item ' + (item.isCorrect ? 'is-correct' : 'is-wrong');

            const optionsHtml = item.options.map((opt, i) => {
                let cls = 'review-option';
                if (i === item.correct) cls += ' is-correct-option';
                if (i === item.selected && !item.isCorrect) cls += ' is-selected-wrong';
                const mark = i === item.correct ? '✓' : (i === item.selected ? '✗' : '');
                return `<div class="${cls}"><span class="review-mark">${mark}</span>${escapeHtml(opt)}</div>`;
            }).join('');

            card.innerHTML = `
                <div class="review-head">
                    <span class="review-num">${idx + 1}</span>
                    <span class="review-status">${item.isCorrect ? 'Верно' : 'Неверно'}</span>
                </div>
                <div class="review-question">${escapeHtml(item.question)}</div>
                <div class="review-options">${optionsHtml}</div>
            `;

            reviewList.appendChild(card);
        });
    }

    /* ---------- Утилиты ---------- */
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatTime(sec) {
        if (!sec && sec !== 0) return '—';
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${m}:${s}`;
    }
});
