(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_india_ready) return;
        window.plugin_india_ready = true;

        var pluginName = 'india_catalog';
        var storagePrefix = 'india_catalog_';

        // Регистрация метаданных плагина
        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'video',
                version: '2.0.0',
                name: 'Индийское кино и сериалы',
                description: 'Расширенный каталог Индии: языки, жанры, настройки, сортировка и рекомендации',
                component: pluginName
            });
        }

        function getSetting(key, def) {
            return Lampa.Storage.get(storagePrefix + key, def);
        }

        function buildQueryUrl(endpoint, params) {
            var pairs = [];
            for (var key in params) {
                if (params.hasOwnProperty(key) && params[key] !== undefined && params[key] !== '') {
                    pairs.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
                }
            }
            return endpoint + (pairs.length ? '?' + pairs.join('&') : '');
        }

        function getTodayStr() {
            var d = new Date();
            var m = ('0' + (d.getMonth() + 1)).slice(-2);
            var day = ('0' + d.getDate()).slice(-2);
            return d.getFullYear() + '-' + m + '-' + day;
        }

        function getRowsConfig() {
            var currentYear = new Date().getFullYear();
            var today = getTodayStr();
            var minVotes = parseInt(getSetting('min_votes', '30'), 10);
            if (isNaN(minVotes)) minVotes = 30;

            var allRows = [
                {
                    id: 'popular_movies',
                    title: 'Популярные индийские фильмы',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_popular_movies', true),
                    params: {
                        with_origin_country: 'IN',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': minVotes
                    }
                },
                {
                    id: 'new_movies',
                    title: 'Новинки индийского кино',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_new_movies', true),
                    params: {
                        with_origin_country: 'IN',
                        'primary_release_date.gte': (currentYear - 1) + '-01-01',
                        'primary_release_date.lte': today,
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 10)
                    }
                },
                {
                    id: 'upcoming_movies',
                    title: 'Скоро выйдет',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_upcoming_movies', true),
                    params: {
                        with_origin_country: 'IN',
                        'primary_release_date.gte': today,
                        sort_by: 'popularity.desc'
                    }
                },
                {
                    id: 'top_movies',
                    title: 'Лучшие индийские фильмы по рейтингу',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_top_movies', true),
                    params: {
                        with_origin_country: 'IN',
                        sort_by: 'vote_average.desc',
                        'vote_count.gte': Math.max(minVotes, 100)
                    }
                },
                {
                    id: 'popular_tv',
                    title: 'Популярные индийские сериалы',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_popular_tv', true),
                    params: {
                        with_origin_country: 'IN',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 15)
                    }
                },
                {
                    id: 'top_tv',
                    title: 'Лучшие индийские сериалы по рейтингу',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_top_tv', true),
                    params: {
                        with_origin_country: 'IN',
                        sort_by: 'vote_average.desc',
                        'vote_count.gte': Math.max(minVotes, 30)
                    }
                },
                {
                    id: 'lang_hi',
                    title: 'Болливуд (Хинди)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_lang_hi', true),
                    params: {
                        with_origin_country: 'IN',
                        with_original_language: 'hi',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': minVotes
                    }
                },
                {
                    id: 'lang_te',
                    title: 'Толливуд (Телугу)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_lang_te', true),
                    params: {
                        with_origin_country: 'IN',
                        with_original_language: 'te',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 20)
                    }
                },
                {
                    id: 'lang_ta',
                    title: 'Колливуд (Тамильский)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_lang_ta', true),
                    params: {
                        with_origin_country: 'IN',
                        with_original_language: 'ta',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 20)
                    }
                },
                {
                    id: 'lang_ml',
                    title: 'Молливуд (Малаялам)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_lang_ml', true),
                    params: {
                        with_origin_country: 'IN',
                        with_original_language: 'ml',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 15)
                    }
                },
                {
                    id: 'lang_kn',
                    title: 'Сандалвуд (Каннада)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_lang_kn', true),
                    params: {
                        with_origin_country: 'IN',
                        with_original_language: 'kn',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 15)
                    }
                },
                {
                    id: 'genre_action',
                    title: 'Боевики и триллеры Индии',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_genre_action', true),
                    params: {
                        with_origin_country: 'IN',
                        with_genres: '28|53',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': minVotes
                    }
                },
                {
                    id: 'genre_crime',
                    title: 'Детективы и криминал',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_genre_crime', true),
                    params: {
                        with_origin_country: 'IN',
                        with_genres: '80|9648',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 20)
                    }
                },
                {
                    id: 'genre_fantasy',
                    title: 'Фэнтези и мифология',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_genre_fantasy', true),
                    params: {
                        with_origin_country: 'IN',
                        with_genres: '14|28',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': Math.min(minVotes, 20)
                    }
                },
                {
                    id: 'genre_comedy',
                    title: 'Индийские комедии',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_genre_comedy', true),
                    params: {
                        with_origin_country: 'IN',
                        with_genres: '35',
                        sort_by: 'popularity.desc',
                        'vote_count.gte': minVotes
                    }
                },
                {
                    id: 'classic_movies',
                    title: 'Классика и хиты до 2015 года',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_classic_movies', true),
                    params: {
                        with_origin_country: 'IN',
                        'primary_release_date.lte': '2014-12-31',
                        sort_by: 'vote_average.desc',
                        'vote_count.gte': Math.max(minVotes, 150)
                    }
                }
            ];

            return allRows.filter(function (r) {
                return r.enabled !== false;
            });
        }

        // Отслеживание просмотренных индийских карточек для ряда рекомендаций
        function setupHistoryTracker() {
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'complite' && e.data && e.data.movie) {
                    var m = e.data.movie;
                    var isIndia = false;
                    if (m.origin_country && m.origin_country.indexOf('IN') !== -1) isIndia = true;
                    if (m.production_countries && m.production_countries.some(function (c) { return c.iso_3166_1 === 'IN'; })) isIndia = true;

                    if (isIndia && m.id && !m.number_of_seasons) {
                        var last = Lampa.Storage.get(storagePrefix + 'last_movie', null);
                        if (!last || last.id !== m.id) {
                            Lampa.Storage.set(storagePrefix + 'last_movie', {
                                id: m.id,
                                title: m.title || m.name || ''
                            });
                        }
                    }
                }
            });
        }

        // Регистрация настроек в меню Lampa
        function setupSettings() {
            if (!Lampa.SettingsApi) return;

            Lampa.SettingsApi.addComponent({
                component: pluginName + '_settings',
                name: 'Индия (Каталог)',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24">' +
                    '<circle cx="12" cy="12" r="9"></circle>' +
                    '<circle cx="12" cy="12" r="2"></circle>' +
                    '<line x1="12" y1="3" x2="12" y2="10"></line>' +
                    '<line x1="12" y1="14" x2="12" y2="21"></line>' +
                    '<line x1="3" y1="12" x2="10" y2="12"></line>' +
                    '<line x1="14" y1="12" x2="21" y2="12"></line>' +
                    '<line x1="5.6" y1="5.6" x2="10.6" y2="10.6"></line>' +
                    '<line x1="13.4" y1="13.4" x2="18.4" y2="18.4"></line>' +
                    '<line x1="18.4" y1="5.6" x2="13.4" y2="10.6"></line>' +
                    '<line x1="10.6" y1="13.4" x2="5.6" y2="18.4"></line>' +
                '</svg>'
            });

            Lampa.SettingsApi.addParam({
                component: pluginName + '_settings',
                param: {
                    name: storagePrefix + 'min_votes',
                    type: 'select',
                    values: {
                        '0': '0 (показывать всё)',
                        '10': '10',
                        '30': '30 (по умолчанию)',
                        '50': '50',
                        '100': '100',
                        '200': '200'
                    },
                    default: '30'
                },
                field: {
                    name: 'Минимум голосов TMDB',
                    description: 'Фильтрует малоизвестные фильмы и сериалы'
                }
            });

            var toggles = [
                { key: 'row_recommendations', name: 'Ряд «Похожее на просмотренное»' },
                { key: 'row_popular_movies', name: 'Популярные индийские фильмы' },
                { key: 'row_new_movies', name: 'Новинки индийского кино' },
                { key: 'row_upcoming_movies', name: 'Скоро выйдет' },
                { key: 'row_top_movies', name: 'Лучшие фильмы по рейтингу' },
                { key: 'row_popular_tv', name: 'Популярные сериалы' },
                { key: 'row_top_tv', name: 'Лучшие сериалы по рейтингу' },
                { key: 'row_lang_hi', name: 'Болливуд (Хинди)' },
                { key: 'row_lang_te', name: 'Толливуд (Телугу)' },
                { key: 'row_lang_ta', name: 'Колливуд (Тамильский)' },
                { key: 'row_lang_ml', name: 'Молливуд (Малаялам)' },
                { key: 'row_lang_kn', name: 'Сандалвуд (Каннада)' },
                { key: 'row_genre_action', name: 'Боевики и триллеры' },
                { key: 'row_genre_crime', name: 'Детективы и криминал' },
                { key: 'row_genre_fantasy', name: 'Фэнтези и мифология' },
                { key: 'row_genre_comedy', name: 'Комедии' },
                { key: 'row_classic_movies', name: 'Классика до 2015 года' }
            ];

            toggles.forEach(function (t) {
                Lampa.SettingsApi.addParam({
                    component: pluginName + '_settings',
                    param: {
                        name: storagePrefix + t.key,
                        type: 'trigger',
                        default: true
                    },
                    field: {
                        name: t.name
                    }
                });
            });
        }

        // Главный экран с горизонтальными рядами
        Lampa.Component.add(pluginName, function (object) {
            var comp = new Lampa.InteractionMain(object);

            function makeRow(cfg, call) {
                var fullUrl = buildQueryUrl(cfg.endpoint, cfg.params);

                Lampa.Api.sources.tmdb.get(fullUrl, {}, function (data) {
                    if (data && data.results && data.results.length) {
                        data.title = cfg.title;
                        data.source = 'tmdb';
                        data.url = fullUrl;
                        data.params = cfg.params;
                        data.endpoint = cfg.endpoint;
                        call(data);
                    } else {
                        call({ results: [] });
                    }
                }, function () {
                    call({ results: [] });
                });
            }

            comp.create = function () {
                var _this = this;
                this.activity.loader(true);

                var rowsConfig = getRowsConfig();

                // Добавляем персональный ряд рекомендаций в самое начало, если есть история
                if (getSetting('row_recommendations', true)) {
                    var lastMovie = Lampa.Storage.get(storagePrefix + 'last_movie', null);
                    if (lastMovie && lastMovie.id) {
                        rowsConfig.unshift({
                            id: 'recommendations',
                            title: 'Похожее на «' + lastMovie.title + '»',
                            endpoint: 'movie/' + lastMovie.id + '/recommendations',
                            params: {}
                        });
                    }
                }

                if (!rowsConfig.length) {
                    _this.activity.loader(false);
                    _this.empty();
                    return;
                }

                var results = new Array(rowsConfig.length);
                var completed = 0;

                rowsConfig.forEach(function (cfg, index) {
                    makeRow(cfg, function (row) {
                        results[index] = row;
                        completed++;

                        if (completed === rowsConfig.length) {
                            _this.activity.loader(false);

                            var nonEmpty = results.filter(function (item) {
                                return item && item.results && item.results.length;
                            });

                            if (nonEmpty.length) {
                                _this.build(nonEmpty);
                            } else {
                                _this.empty();
                            }
                        }
                    });
                });
            };

            comp.onMore = function (data) {
                Lampa.Activity.push({
                    url: data.url,
                    title: data.title,
                    component: pluginName + '_category',
                    endpoint: data.endpoint,
                    params: data.params,
                    source: 'tmdb',
                    page: 1
                });
            };

            return comp;
        });

        // Сетка с пагинацией и кнопкой сортировки для "Ещё"
        Lampa.Component.add(pluginName + '_category', function (object) {
            var comp = new Lampa.InteractionCategory(object);
            var currentSort = (object.params && object.params.sort_by) || 'popularity.desc';
            var isDiscover = (object.endpoint || '').indexOf('discover/') === 0;

            function fetchPage(page, onSuccess, onError) {
                var reqParams = Object.assign({}, object.params || {}, { page: page });
                if (isDiscover) reqParams.sort_by = currentSort;
                var fullUrl = buildQueryUrl(object.endpoint || 'discover/movie', reqParams);
                Lampa.Api.sources.tmdb.get(fullUrl, {}, onSuccess, onError);
            }

            comp.create = function () {
                var _this = this;
                this.activity.loader(true);

                // Кнопка сортировки в шапке категории
                if (isDiscover && this.head && this.head.append) {
                    var sortBtn = $('<div class="full-start__button selector" style="margin-left: 1em;"><span>Сортировка</span></div>');
                    sortBtn.on('hover:enter', function () {
                        var isTv = object.endpoint === 'discover/tv';
                        var dateKey = isTv ? 'first_air_date.desc' : 'primary_release_date.desc';

                        Lampa.Select.show({
                            title: 'Сортировка',
                            items: [
                                { title: 'По популярности', value: 'popularity.desc', selected: currentSort === 'popularity.desc' },
                                { title: 'По рейтингу', value: 'vote_average.desc', selected: currentSort === 'vote_average.desc' },
                                { title: 'По дате выхода (новые)', value: dateKey, selected: currentSort === dateKey }
                            ],
                            onSelect: function (item) {
                                currentSort = item.value;
                                var newParams = Object.assign({}, object.params || {}, { sort_by: currentSort });
                                Lampa.Activity.replace({
                                    url: buildQueryUrl(object.endpoint, newParams),
                                    title: object.title,
                                    component: pluginName + '_category',
                                    endpoint: object.endpoint,
                                    params: newParams,
                                    source: 'tmdb',
                                    page: 1
                                });
                            },
                            onBack: function () {
                                Lampa.Controller.toggle('content');
                            }
                        });
                    });
                    this.head.append(sortBtn);
                }

                fetchPage(object.page || 1, function (data) {
                    _this.activity.loader(false);
                    if (data && data.results && data.results.length) {
                        data.title = object.title;
                        _this.build(data);
                    } else {
                        _this.empty();
                    }
                }, function () {
                    _this.activity.loader(false);
                    _this.empty();
                });
            };

            comp.nextPageReuest = function (params, resolve, reject) {
                fetchPage(params.page || 2, resolve, reject);
            };

            return comp;
        });

        function addMenu() {
            if ($('.menu__item[data-action="' + pluginName + '"]').length) return;

            var menu_item = $('<li class="menu__item selector" data-action="' + pluginName + '">' +
                '<div class="menu__ico">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24">' +
                        '<circle cx="12" cy="12" r="9"></circle>' +
                        '<circle cx="12" cy="12" r="2"></circle>' +
                        '<line x1="12" y1="3" x2="12" y2="10"></line>' +
                        '<line x1="12" y1="14" x2="12" y2="21"></line>' +
                        '<line x1="3" y1="12" x2="10" y2="12"></line>' +
                        '<line x1="14" y1="12" x2="21" y2="12"></line>' +
                        '<line x1="5.6" y1="5.6" x2="10.6" y2="10.6"></line>' +
                        '<line x1="13.4" y1="13.4" x2="18.4" y2="18.4"></line>' +
                        '<line x1="18.4" y1="5.6" x2="13.4" y2="10.6"></line>' +
                        '<line x1="10.6" y1="13.4" x2="5.6" y2="18.4"></line>' +
                    '</svg>' +
                '</div>' +
                '<div class="menu__text">Индия</div>' +
            '</li>');

            menu_item.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: 'Индийское кино и сериалы',
                    component: pluginName,
                    source: 'tmdb',
                    page: 1
                });
            });

            $('.menu .menu__list').eq(0).append(menu_item);
        }

        function init() {
            setupSettings();
            setupHistoryTracker();
            addMenu();
        }

        if (window.appready) {
            init();
        } else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') init();
            });
        }
    }

    startPlugin();
})();
