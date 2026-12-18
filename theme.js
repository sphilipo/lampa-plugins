(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_modern_amoled_ready) return;
        window.plugin_modern_amoled_ready = true;

        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'other',
                version: '1.1.0',
                name: 'Modern AMOLED (Light)',
                description: 'Чистый чёрный фон, скругления в настройках, аккуратный ободок фокуса по форме элементов.',
                component: 'modern_amoled_theme'
            });
        }

        var css = `
            /* =========================================================
               1. Базовый AMOLED-фон
               ========================================================= */
            body,
            .activity__body,
            .background,
            .background__one,
            .background__two {
                background-color: #000000 !important;
            }

            .background__dim {
                background: rgba(0, 0, 0, 0.86) !important;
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
                background: #000000 !important;
            }

            .menu {
                border-right: 1px solid #16161a !important;
            }

            /* =========================================================
               4. Окна настроек и выпадающие списки (здесь всё оставляем как понравилось)
               ========================================================= */
            .settings__content,
            .selectbox__content,
            .modal__content {
                background-color: #050507 !important;
                border: 1px solid #1f1f24 !important;
                border-radius: 18px !important;
            }

            .settings-param,
            .selectbox-item {
                border-radius: 999px !important;
            }

            .settings-param.focus,
            .selectbox-item.focus {
                background-color: #ffffff !important;
                color: #000000 !important;
                border-color: #ffffff !important;
                border-radius: 999px !important;
            }

            /* =========================================================
               5. Фокус в остальных фреймах: ТОЛЬКО ободок по форме элемента
               ========================================================= */
            .menu__item.focus,
            .head__action.focus,
            .full-start__button.focus {
                background-color: transparent !important;
                color: #ffffff !important;
                outline: 2px solid #ffffff !important;
                outline-offset: 2px !important;
            }

            /* Кнопки в карточке фильма в покое */
            .full-start__button {
                background-color: #141418 !important;
                color: #f4f4f5 !important;
                border: 1px solid #26262c !important;
                transition: transform 0.14s ease !important;
            }

            .full-start__button.focus {
                transform: scale(1.03);
            }

            /* Постеры: аккуратное скругление и только ободок в фокусе */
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
                border: 3px solid #ffffff !important;
                border-radius: 14px !important;
                background: transparent !important;
                box-shadow: none !important;
            }

            /* Минималистичные плашки рейтинга и качества */
            .card__vote,
            .card__quality {
                background-color: rgba(0, 0, 0, 0.85) !important;
                color: #ffffff !important;
                border: 1px solid rgba(255, 255, 255, 0.18) !important;
                border-radius: 6px !important;
            }

            /* =========================================================
               6. Типографика и скролл
               ========================================================= */
            .items-line__title {
                color: #f4f4f5 !important;
                font-weight: 600 !important;
            }

            .card__title {
                color: #a1a1aa !important;
            }

            .card.focus .card__title {
                color: #ffffff !important;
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
