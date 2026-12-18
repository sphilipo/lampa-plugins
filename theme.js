(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_modern_amoled_ready) return;
        window.plugin_modern_amoled_ready = true;

        // Регистрация метаданных плагина
        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'other',
                version: '1.0.0',
                name: 'Modern AMOLED (Light)',
                description: 'Чистый чёрный фон, кнопки-таблетки, чёткий фокус. Без блюра и теней для плавной работы на Android TV.',
                component: 'modern_amoled_theme'
            });
        }

        var css = `
            /* =========================================================
               1. Базовый AMOLED-фон (без градиентов и свечения)
               ========================================================= */
            body,
            .activity__body,
            .background,
            .background__one,
            .background__two {
                background-color: #000000 !important;
            }

            /* Плотное затемнение фонового постера в карточке фильма */
            .background__dim {
                background: rgba(0, 0, 0, 0.86) !important;
            }

            /* =========================================================
               2. Отключение тяжёлых эффектов (для плавности на Mecool)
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

            .menu__item {
                border-radius: 999px !important;
                margin: 4px 8px !important;
                transition: transform 0.14s ease !important;
            }

            .head__action {
                border-radius: 999px !important;
                background-color: #121215 !important;
                border: 1px solid #222228 !important;
            }

            /* =========================================================
               4. Окна настроек, выпадающие списки и модальные окна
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

            /* =========================================================
               5. Кнопки-таблетки (Pill UI) в карточке фильма
               ========================================================= */
            .full-start__button {
                background-color: #141418 !important;
                color: #f4f4f5 !important;
                border: 1px solid #26262c !important;
                border-radius: 999px !important;
                padding: 0.75em 1.4em !important;
                transition: transform 0.14s ease !important;
            }

            /* =========================================================
               6. Чёткий фокус с пульта (белый контраст)
               ========================================================= */
            .selector.focus,
            .menu__item.focus,
            .head__action.focus,
            .settings-param.focus,
            .selectbox-item.focus,
            .full-start__button.focus {
                background-color: #ffffff !important;
                color: #000000 !important;
                border-color: #ffffff !important;
                border-radius: 999px !important;
                transform: scale(1.04);
            }

            /* Иконки внутри сфокусированных кнопок и меню */
            .menu__item.focus .menu__ico svg,
            .head__action.focus svg,
            .full-start__button.focus svg {
                color: #000000 !important;
                stroke: #000000 !important;
            }

            /* =========================================================
               7. Постеры и плашки (рейтинг, качество)
               ========================================================= */
            .card__view,
            .card__img {
                border-radius: 14px !important;
            }

            .card {
                transition: transform 0.14s ease !important;
            }

            .card.focus {
                transform: scale(1.05);
            }

            .card.focus .card__view::after {
                border: 3px solid #ffffff !important;
                border-radius: 14px !important;
                box-shadow: none !important;
            }

            .card__vote,
            .card__quality {
                background-color: rgba(0, 0, 0, 0.85) !important;
                color: #ffffff !important;
                border: 1px solid rgba(255, 255, 255, 0.18) !important;
                border-radius: 999px !important;
                padding: 0.2em 0.6em !important;
            }

            /* =========================================================
               8. Типографика (высокая читаемость с дивана)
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

            /* Скрытие лишних полос прокрутки */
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
