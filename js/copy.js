/* =====================================================
   Копирование содержимого блоков кода
   Используется кнопка .copy-btn с атрибутом data-copy-target
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const targetId = btn.dataset.copyTarget;
            const target = document.getElementById(targetId);
            if (!target) return;

            const text = target.innerText;

            try {
                await navigator.clipboard.writeText(text);
            } catch (err) {
                // Fallback для браузеров без Clipboard API
                const textarea = document.createElement('textarea');
                textarea.value = text;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                try {
                    document.execCommand('copy');
                } catch (e) {
                    console.error('Не удалось скопировать', e);
                }
                document.body.removeChild(textarea);
            }

            // Визуальная обратная связь
            const original = btn.innerHTML;
            btn.innerHTML = '<i class="ri-check-line"></i> Скопировано';
            btn.classList.add('is-copied');
            setTimeout(() => {
                btn.innerHTML = original;
                btn.classList.remove('is-copied');
            }, 2000);
        });
    });
});
