(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_modern_amoled_ready) return;
        window.plugin_modern_amoled_ready = true;

        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'other',
                version: '1.2.0',
                name: 'Modern Soft Dark (LED)',
                description: 'Мягкий тёмно-графитовый фон, сниженный контраст для LED TV, чёткий ободок фокуса.',
                component: 'modern_amoled_theme'
            });
        }

        var css = `
            /* =========================================================
               1. Мягкий графитовый фон под LED-матрицу
               ========================================================= */
            body,
            .activity__body,
            .background,
            .background__one,
            .background__two {
                background-color: #0f1014 !important;
            }

            .background__dim {
                background: rgba(15, 16, 20, 0.82) !important;
            }

            /* =========================================================
               2. Отключение тяжёлых эффектов для плавности на Mecool
               ========================================================= */
            .menu,
            .menu__ico,
            .head,
            .head__action,
            .card__view,
            .card__img,
            .settings__content,
            .selectbox__content,
            .modal__content,
            .full-start__button,
            .selector {
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
                box-shadow: none !important;
            }

            /* =========================================================
               3. Левое меню и верхняя шапка
               ========================================================= */
            .menu,
            .head {
                background: #0f1014 !important;
            }

            .menu {
                border-right: 1px solid #22242c !important;
            }

            /* =========================================================
               4. Окна настроек и списки (приглушённый контраст)
               ========================================================= */
            .settings__content,
            .selectbox__content,
            .modal__content {
                background-color: #16181f !important;
                border: 1px solid #272a35 !important;
                border-radius: 18px !important;
            }

            .settings-param,
            .selectbox-item {
                border-radius: 14px !important;
            }

            .settings-param.focus,
            .selectbox-item.focus {
                background-color: #d4d4d8 !important;
                color: #111217 !important;
                border-color: #d4d4d8 !important;
                border-radius: 14px !important;
            }

            /* =========================================================
               5. Фокус в остальных фреймах: мягкий ободок по форме элемента
               ========================================================= */
            .menu__item.focus,
            .head__action.focus,
            .full-start__button.focus {
                background-color: transparent !important;
                color: #e4e4e7 !important;
                outline: 2px solid #d4d4d8 !important;
                outline-offset: 2px !important;
            }

            .full-start__button {
                background-color: #1c1e26 !important;
                color: #e5e7eb !important;
                border: 1px solid #2d303c !important;
                transition: transform 0.14s ease !important;
            }

            .full-start__button.focus {
                transform: scale(1.03);
            }

            /* Постеры: аккуратное скругление и мягкая рамка */
            .card__view,
            .card__img {
                border-radius: 14px !important;
            }

            .card {
                transition: transform 0.14s ease !important;
            }

            .card.focus {
                transform: scale(1.04);
            }

            .card.focus .card__view::after {
                border: 3px solid #d4d4d8 !important;
                border-radius: 14px !important;
                background: transparent !important;
                box-shadow: none !important;
            }

            /* Плашки рейтинга и качества */
            .card__vote,
            .card__quality {
                background-color: rgba(15, 16, 20, 0.85) !important;
                color: #e5e7eb !important;
                border: 1px solid rgba(255, 255, 255, 0.14) !important;
                border-radius: 6px !important;
            }

            /* =========================================================
               6. Типографика и скролл
               ========================================================= */
            .items-line__title {
                color: #e5e7eb !important;
                font-weight: 600 !important;
            }

            .card__title {
                color: #9ca3af !important;
            }

            .card.focus .card__title {
                color: #f4f4f5 !important;
            }

            ::-webkit-scrollbar {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
            }
        `;

        Lampa.Template.add('modern_amoled_theme_css', '<style>' + css + '</style>');
        $('body').append(Lampa.Template.get('modern_amoled_theme_css', {}, true));
    }

    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
