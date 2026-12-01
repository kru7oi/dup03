document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Тема ---------- */
    const html        = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const metaTheme   = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (theme) => {
        html.setAttribute('data-theme', theme);
        if (themeToggle) {
            themeToggle.innerHTML = theme === 'dark'
                ? '<i class="ri-sun-line"></i>'
                : '<i class="ri-moon-line"></i>';
        }
        if (metaTheme) {
            metaTheme.content = theme === 'dark' ? '#1c1a17' : '#efe9df';
        }
    };
    applyTheme(localStorage.getItem('theme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', next);
            applyTheme(next);
        });
    }

    /* ---------- Часы ---------- */
    const clock = document.getElementById('clock');
    if (clock) {
        const tick = () => {
            const n = new Date();
            clock.textContent =
                `${String(n.getHours()).padStart(2, '0')}:` +
                `${String(n.getMinutes()).padStart(2, '0')}`;
        };
        tick();
        setInterval(tick, 15000);
    }

    /* ---------- Плавающая кнопка «вниз/вверх» ---------- */
    if (document.body.classList.contains('section-page')) {
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'scroll-fab';
        fab.setAttribute('aria-label', 'Прокрутить вниз');
        fab.innerHTML = '<i class="ri-arrow-down-line"></i>';
        document.body.appendChild(fab);

        let atBottom = false;
        let scrollable = false;

        const getScrollInfo = () => {
            const scrollTop    = window.scrollY || window.pageYOffset ||
                                 document.documentElement.scrollTop || 0;
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = document.documentElement.clientHeight;
            const maxScroll    = Math.max(0, scrollHeight - clientHeight);
            return { scrollTop, maxScroll };
        };

        const setIcon = (isUp) => {
            if (isUp === fab.classList.contains('is-up')) return;
            fab.classList.toggle('is-up', isUp);
            fab.innerHTML = isUp
                ? '<i class="ri-arrow-up-line"></i>'
                : '<i class="ri-arrow-down-line"></i>';
            fab.setAttribute('aria-label', isUp ? 'Прокрутить вверх' : 'Прокрутить вниз');
        };

        const checkScroll = () => {
            const { scrollTop, maxScroll } = getScrollInfo();
            scrollable = maxScroll > 100;

            if (!scrollable) {
                fab.classList.remove('is-visible');
                return;
            }
            fab.classList.add('is-visible');

            // У нижней границы (200px) — кнопка «вверх», иначе «вниз»
            atBottom = scrollTop >= maxScroll - 200;
            setIcon(atBottom);
        };

        window.addEventListener('scroll', checkScroll, { passive: true });
        window.addEventListener('resize', checkScroll);
        checkScroll();

        fab.addEventListener('click', () => {
            const { maxScroll } = getScrollInfo();
            if (atBottom) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: maxScroll, behavior: 'smooth' });
            }
        });
    }

    /* ---------- Данные папок ---------- */
    const FOLDERS = {
        sem1: {
            title: 'Семестр 1',
            subtitle: '68 часов · 4 раздела',
            items: [
                { title: 'Раздел 1. Автоматизированные рабочие места для решения профессиональных задач',
                  meta: '13 ч · 2 темы', href: 'pages/razdel-1.html',
                  icon: 'ri-computer-line', tile: '#c98a3a' },
                { title: 'Раздел 2. Базовые системные программные продукты и пакеты прикладных программ',
                  meta: '35 ч · 3 темы', href: 'pages/razdel-2.html',
                  icon: 'ri-file-text-line', tile: '#b86a4a' },
                { title: 'Раздел 3. Телекоммуникационные технологии в профессиональной деятельности',
                  meta: '15 ч · 2 темы', href: 'pages/razdel-3.html',
                  icon: 'ri-wifi-line', tile: '#8a9a5b' },
                { title: 'Раздел 4. Основные методы и приёмы обеспечения информационной безопасности',
                  meta: '4 ч · 1 тема', href: 'pages/razdel-4.html',
                  icon: 'ri-shield-keyhole-line', tile: '#a04a5a' },
                { title: 'Промежуточная аттестация',
                  meta: 'Дифференцированный зачёт', href: 'pages/zachet.html',
                  icon: 'ri-award-line', tile: '#b89a5a' }
            ]
        },
        sem2: {
            title: 'Семестр 2',
            subtitle: '76 часов · 6 разделов',
            items: [
                { title: 'Раздел 5. Введение в информационные технологии управления в ЧС',
                  meta: '10 ч · 2 темы', href: 'pages/razdel-5.html',
                  icon: 'ri-alarm-warning-line', tile: '#b89a5a' },
                { title: 'Раздел 6. Информационные системы для управления ЧС',
                  meta: '14 ч · 3 темы', href: 'pages/razdel-6.html',
                  icon: 'ri-map-pin-line', tile: '#8a6a4a' },
                { title: 'Раздел 7. Технологии обработки и анализа данных в ЧС',
                  meta: '15 ч · 3 темы', href: 'pages/razdel-7.html',
                  icon: 'ri-database-2-line', tile: '#6a8a7a' },
                { title: 'Раздел 8. Коммуникационные технологии в управлении ЧС',
                  meta: '12 ч · 2 темы', href: 'pages/razdel-8.html',
                  icon: 'ri-signal-tower-line', tile: '#8a5a7a' },
                { title: 'Раздел 9. Управление информационной безопасностью в ЧС',
                  meta: '9 ч · 2 темы', href: 'pages/razdel-9.html',
                  icon: 'ri-lock-password-line', tile: '#6a6a7a' },
                { title: 'Раздел 10. Практические аспекты использования ИТ в управлении ЧС',
                  meta: '15 ч · 1 тема', href: 'pages/razdel-10.html',
                  icon: 'ri-tools-line', tile: '#9a8a7a' },
                { title: 'Промежуточная аттестация',
                  meta: 'Дифференцированный зачёт', href: 'pages/zachet.html',
                  icon: 'ri-award-line', tile: '#b89a5a' }
            ]
        },
        ref: {
            title: 'Справочники',
            subtitle: 'Материалы курса',
            items: [
                { title: 'Все разделы курса',
                  meta: 'Полный список разделов', href: 'pages/sections.html',
                  icon: 'ri-stack-line', tile: '#b89a5a' },
                { title: 'Глоссарий',
                  meta: 'Термины и определения', href: 'pages/glossary.html',
                  icon: 'ri-book-2-line', tile: '#8a9a5b' },
                { title: 'О курсе',
                  meta: 'Аннотация, цели, компетенции', href: 'pages/about.html',
                  icon: 'ri-information-line', tile: '#9a8a7a' },
                { title: 'Преподаватель',
                  meta: 'Контакты и часы консультаций', href: 'pages/teacher.html',
                  icon: 'ri-user-star-line', tile: '#c98a3a' }
            ]
        },
        games: {
            title: 'Игры',
            subtitle: 'Мини-игры по специальности',
            layout: 'games',
            items: [
                { title: 'Диспетчер 112',
                  meta: 'Принимайте вызовы и направляйте правильные службы, пока не истекло время смены.',
                  game: 'dispatch',
                  icon: 'ri-alarm-warning-line', tile: '#d68a2e' },
                { title: 'Пожарный вертолёт',
                  meta: 'Летите над горящим лесом, проходите между столбами дыма. Клик, тап или пробел — подъём.',
                  game: 'flappy',
                  icon: 'ri-flight-takeoff-line', tile: '#5a8a9a' }
            ]
        }
    };

    /* ---------- Окно папки ---------- */
    const windowEl       = document.getElementById('window');
    const windowBackdrop = document.getElementById('windowBackdrop');
    const windowTitle    = document.getElementById('windowTitle');
    const windowMeta     = document.getElementById('windowMeta');
    const windowList     = document.getElementById('windowList');
    const windowClose    = document.getElementById('windowClose');

    if (windowEl && windowBackdrop && windowList) {
        const openFolder = (key) => {
            const folder = FOLDERS[key];
            if (!folder) return;

            windowTitle.textContent = folder.title;
            windowMeta.textContent  = folder.subtitle;

            windowList.classList.remove('game-grid');

            if (folder.layout === 'games') {
                windowList.classList.add('game-grid');
                windowList.innerHTML = folder.items.map(item => `
                    <li>
                        <button type="button" class="game-card" data-game="${item.game}">
                            <span class="game-card-icon" style="--tile:${item.tile}">
                                <i class="${item.icon}"></i>
                            </span>
                            <span class="game-card-title">${item.title}</span>
                            <span class="game-card-desc">${item.meta}</span>
                            <span class="game-card-btn"><i class="ri-play-fill"></i> Играть</span>
                        </button>
                    </li>
                `).join('');
            } else {
                windowList.innerHTML = folder.items.map(item => `
                    <li>
                        <a href="${item.href}" class="window-item">
                            <span class="wi-icon" style="--tile:${item.tile}">
                                <i class="${item.icon}"></i>
                            </span>
                            <span class="wi-body">
                                <span class="wi-title">${item.title}</span>
                                <span class="wi-meta">${item.meta}</span>
                            </span>
                        </a>
                    </li>
                `).join('');
            }

            windowEl.classList.add('is-open');
            windowEl.setAttribute('aria-hidden', 'false');
            windowBackdrop.classList.add('is-open');
        };

        const closeFolder = () => {
            windowEl.classList.remove('is-open');
            windowEl.setAttribute('aria-hidden', 'true');
            windowBackdrop.classList.remove('is-open');
        };

        document.querySelectorAll('.desktop-icon[data-folder]').forEach(btn => {
            btn.addEventListener('click', () => openFolder(btn.dataset.folder));
        });

        if (windowClose) windowClose.addEventListener('click', closeFolder);
        windowBackdrop.addEventListener('click', closeFolder);

        windowList.addEventListener('click', (e) => {
            const gameCard = e.target.closest('[data-game]');
            if (gameCard) {
                e.preventDefault();
                const game = gameCard.dataset.game;
                closeFolder();
                document.dispatchEvent(new CustomEvent('game:open', {
                    detail: { game }
                }));
                return;
            }

            const link = e.target.closest('a.window-item');
            if (link) closeFolder();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeFolder();
        });
    }

    /* ---------- Меню «Пуск» ---------- */
    const startBtn   = document.getElementById('startBtn');
    const startMenu  = document.getElementById('startMenu');
    const searchBtn  = document.getElementById('searchBtn');
    const startInput = document.getElementById('startSearch');
    const startEmpty = document.getElementById('startEmpty');
    const startGrid  = document.getElementById('startSections');

    const closeStart = () => {
        if (!startMenu) return;
        startMenu.classList.remove('is-open');
        startMenu.setAttribute('aria-hidden', 'true');
        if (startBtn) {
            startBtn.classList.remove('is-active');
            startBtn.setAttribute('aria-expanded', 'false');
        }
    };

    if (startBtn && startMenu && startGrid) {
        const startSectionsList = [...FOLDERS.sem1.items, ...FOLDERS.sem2.items]
            .filter(item => item.icon !== 'ri-award-line');

        startGrid.innerHTML = startSectionsList.map(item => `
            <a href="${item.href}" class="start-item">
                <span class="si-tile" style="--tile:${item.tile}">
                    <i class="${item.icon}"></i>
                </span>
                <span class="si-body">
                    <span class="si-title">${item.title}</span>
                    <span class="si-meta">${item.meta}</span>
                </span>
            </a>
        `).join('');

        const startItems = Array.from(startMenu.querySelectorAll('.start-item'));

        const openStart = () => {
            startMenu.classList.add('is-open');
            startMenu.setAttribute('aria-hidden', 'false');
            startBtn.classList.add('is-active');
            startBtn.setAttribute('aria-expanded', 'true');
            setTimeout(() => startInput && startInput.focus(), 60);
        };

        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.contains('is-open') ? closeStart() : openStart();
        });
        if (searchBtn) searchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openStart();
        });

        document.addEventListener('click', (e) => {
            if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) closeStart();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeStart();
        });

        if (startInput) {
            startInput.addEventListener('input', () => {
                const q = startInput.value.trim().toLowerCase();
                let visible = 0;
                startItems.forEach(item => {
                    const match = !q || item.textContent.toLowerCase().includes(q);
                    item.style.display = match ? '' : 'none';
                    if (match) visible++;
                });
                if (startEmpty) startEmpty.hidden = visible !== 0;
                startMenu.querySelectorAll('.start-section').forEach(section => {
                    const items = section.querySelectorAll('.start-item');
                    const anyVisible = Array.from(items).some(i => i.style.display !== 'none');
                    section.style.display = anyVisible ? '' : 'none';
                });
            });
        }

        startMenu.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', closeStart);
        });
    }

    /* ---------- Кнопки запуска игр в меню «Пуск» ---------- */
    document.querySelectorAll('[data-open-game]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const game = el.dataset.openGame;
            closeStart();
            document.dispatchEvent(new CustomEvent('game:open', {
                detail: { game }
            }));
        });
    });
});