/* =====================================================
   Пожарный вертолёт — игровая логика
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('flappyModal');
    if (!modal) return;

    const closeBtn      = document.getElementById('flappyClose');
    const startOverlay  = document.getElementById('flappyStart');
    const endOverlay    = document.getElementById('flappyEnd');
    const startBtn      = document.getElementById('flappyStartBtn');
    const restartBtn    = document.getElementById('flappyRestartBtn');
    const finalScoreEl  = document.getElementById('flappyFinalScore');
    const bestNoteEl    = document.getElementById('flappyBestNote');
    const canvas        = document.getElementById('flappyCanvas');
    const ctx           = canvas.getContext('2d');

    const W = canvas.width;
    const H = canvas.height;
    const GROUND_Y = H - 80;

    const PIPE_W       = 70;
    const PIPE_GAP     = 180;
    const PIPE_SPEED   = 200;
    const SPAWN_EVERY  = 1.5;
    const GRAVITY      = 1500;
    const JUMP         = -450;
    const HELI_X       = 120;
    const HELI_R       = 20;

    const state = {
        running: false,
        dead: false,
        score: 0,
        heliY: H / 2,
        heliVY: 0,
        heliRot: 0,
        pipes: [],
        spawnTimer: 0,
        best: parseInt(localStorage.getItem('flappy_best') || '0', 10),
        rafId: null,
        lastTime: 0,
        propAngle: 0
    };

    function reset() {
        state.running = true;
        state.dead = false;
        state.score = 0;
        state.heliY = H / 2;
        state.heliVY = 0;
        state.heliRot = 0;
        state.pipes = [];
        state.spawnTimer = 0;
        state.lastTime = performance.now();
        startOverlay.classList.add('is-hidden');
        endOverlay.classList.add('is-hidden');
        spawnPipe(0);
        startLoop();
    }

    function spawnPipe(offset) {
        const minGapY = 100;
        const maxGapY = GROUND_Y - PIPE_GAP - 100;
        const gapY = minGapY + Math.random() * (maxGapY - minGapY);
        state.pipes.push({ x: W + offset, gapY, scored: false });
    }

    function collision(p) {
        const l = HELI_X - HELI_R;
        const r = HELI_X + HELI_R;
        const t = state.heliY - HELI_R;
        const b = state.heliY + HELI_R;

        if (r < p.x || l > p.x + PIPE_W) return false;
        if (t < p.gapY) return true;
        if (b > p.gapY + PIPE_GAP) return true;
        return false;
    }

    function update(dt) {
        if (!state.running || state.dead) return;

        state.heliVY += GRAVITY * dt;
        state.heliY  += state.heliVY * dt;
        state.heliRot = Math.max(-0.5, Math.min(1.2, state.heliVY / 600));

        if (state.heliY - HELI_R < 0) {
            state.heliY = HELI_R;
            state.heliVY = 0;
        }

        if (state.heliY + HELI_R >= GROUND_Y) { die(); return; }

        state.spawnTimer += dt;
        if (state.spawnTimer >= SPAWN_EVERY) {
            state.spawnTimer -= SPAWN_EVERY;
            spawnPipe(0);
        }

        for (let i = state.pipes.length - 1; i >= 0; i--) {
            const p = state.pipes[i];
            p.x -= PIPE_SPEED * dt;

            if (!p.scored && p.x + PIPE_W < HELI_X - HELI_R) {
                p.scored = true;
                state.score++;
            }
            if (p.x + PIPE_W < -50) {
                state.pipes.splice(i, 1);
                continue;
            }
            if (collision(p)) { die(); return; }
        }

        state.propAngle += dt * 20;
    }

    function die() {
        state.dead = true;
        state.running = false;

        if (state.score > state.best) {
            state.best = state.score;
            localStorage.setItem('flappy_best', state.best);
            bestNoteEl.textContent = '🎉 Новый рекорд!';
        } else {
            bestNoteEl.textContent = `Рекорд: ${state.best}`;
        }
        finalScoreEl.textContent = state.score;
        endOverlay.classList.remove('is-hidden');
    }

    function draw() {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, '#e8c88a');
        skyGrad.addColorStop(0.6, '#d4a86a');
        skyGrad.addColorStop(1, '#a87a4a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(90, 70, 60, 0.15)';
        ctx.beginPath();
        ctx.arc(80, 100, 40, 0, Math.PI * 2);
        ctx.arc(140, 80, 30, 0, Math.PI * 2);
        ctx.arc(400, 200, 50, 0, Math.PI * 2);
        ctx.fill();

        state.pipes.forEach(p => {
            ctx.fillStyle = '#6a5a4a';
            ctx.fillRect(p.x, 0, PIPE_W, p.gapY);
            ctx.fillStyle = '#8a7a6a';
            ctx.fillRect(p.x + 5, 0, 8, p.gapY);

            const lowerTop = p.gapY + PIPE_GAP;
            const lowerH   = GROUND_Y - lowerTop;
            ctx.fillStyle = '#6a5a4a';
            ctx.fillRect(p.x, lowerTop, PIPE_W, lowerH);
            ctx.fillStyle = '#8a7a6a';
            ctx.fillRect(p.x + 5, lowerTop, 8, lowerH);

            ctx.fillStyle = 'rgba(120, 100, 90, 0.4)';
            ctx.beginPath();
            ctx.arc(p.x + PIPE_W / 2, p.gapY - 5, 25, 0, Math.PI * 2);
            ctx.arc(p.x + PIPE_W / 2, lowerTop + 5, 25, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.fillStyle = '#4a3a2a';
        ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
        ctx.fillStyle = '#6a8a3a';
        ctx.fillRect(0, GROUND_Y, W, 8);

        // Вертолёт
        ctx.save();
        ctx.translate(HELI_X, state.heliY);
        ctx.rotate(state.heliRot);

        ctx.fillStyle = '#b86e20';
        ctx.fillRect(HELI_R - 4, -6, 24, 12);

        ctx.fillStyle = '#e2a04e';
        ctx.beginPath();
        ctx.arc(0, 0, HELI_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8a5418';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(5, -3, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#5a3818';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -HELI_R);
        ctx.lineTo(0, -HELI_R - 4);
        ctx.stroke();

        ctx.strokeStyle = '#3a2818';
        ctx.lineWidth = 3;
        const propW = Math.abs(Math.cos(state.propAngle)) * 28 + 4;
        ctx.beginPath();
        ctx.moveTo(-propW / 2, -HELI_R - 4);
        ctx.lineTo(propW / 2, -HELI_R - 4);
        ctx.stroke();

        ctx.restore();

        // Счёт
        ctx.fillStyle = '#2a2520';
        ctx.font = 'bold 42px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(state.score.toString(), W / 2, 20);
    }

    function loop(now) {
        if (!modal.classList.contains('is-open')) {
            state.rafId = null;
            return;
        }
        const dt = Math.min((now - state.lastTime) / 1000, 0.05);
        state.lastTime = now;
        if (state.running) update(dt);
        draw();
        state.rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
        if (state.rafId) return;
        state.lastTime = performance.now();
        state.rafId = requestAnimationFrame(loop);
    }

    function stopLoop() {
        if (state.rafId) {
            cancelAnimationFrame(state.rafId);
            state.rafId = null;
        }
    }

    function jump() {
        if (!state.running || state.dead) return;
        state.heliVY = JUMP;
    }

    /* ---------- Управление ---------- */
    canvas.addEventListener('click', jump);
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        jump();
    }, { passive: false });

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('is-open')) return;
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            e.preventDefault();
            jump();
        }
    });

    /* ---------- Открытие / закрытие ---------- */
    function openFlappy() {
        const other = document.getElementById('gameModal');
        if (other && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            other.setAttribute('aria-hidden', 'true');
        }

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        state.running = false;
        state.dead = false;
        state.score = 0;
        state.heliY = H / 2;
        state.heliVY = 0;
        state.heliRot = 0;
        state.pipes = [];
        state.spawnTimer = 0;
        startOverlay.classList.remove('is-hidden');
        endOverlay.classList.add('is-hidden');

        startLoop();
        draw();
    }

    function closeFlappy() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        state.running = false;
        state.dead = false;
        stopLoop();
    }

    document.addEventListener('game:open', (e) => {
        if (e.detail && e.detail.game === 'flappy') openFlappy();
    });

    if (closeBtn)   closeBtn.addEventListener('click', closeFlappy);
    if (startBtn)   startBtn.addEventListener('click', reset);
    if (restartBtn) restartBtn.addEventListener('click', reset);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeFlappy();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) closeFlappy();
    });
});