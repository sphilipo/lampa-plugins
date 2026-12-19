(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_anime_seinen_ready) return;
        window.plugin_anime_seinen_ready = true;

        var pluginName = 'anime_seinen_catalog';
        var storagePrefix = 'anime_seinen_';

        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'video',
                version: '1.1.0',
                name: 'Аниме: Seinen / 18+ (2000+)',
                description: 'Каталог взрослого аниме (Seinen, R+, завершённые, фильтр года и рекомендации)',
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

        function getMinYearDate() {
            var year = getSetting('min_year', '2000');
            return year + '-01-01';
        }

        // Базовые параметры для японского аниме с выбранного года
        function baseTvParams(minVotes, extra) {
            var p = {
                with_genres: '16',
                with_origin_country: 'JP',
                'first_air_date.gte': getMinYearDate(),
                'vote_count.gte': minVotes,
                sort_by: 'popularity.desc'
            };
            return Object.assign(p, extra || {});
        }

        function baseMovieParams(minVotes, extra) {
            var p = {
                with_genres: '16',
                with_origin_country: 'JP',
                'primary_release_date.gte': getMinYearDate(),
                'vote_count.gte': minVotes,
                sort_by: 'popularity.desc'
            };
            return Object.assign(p, extra || {});
        }

        function getRowsConfig() {
            var minVotes = parseInt(getSetting('min_votes', '50'), 10);
            if (isNaN(minVotes)) minVotes = 50;
            var minYear = getSetting('min_year', '2000');

            var allRows = [
                {
                    id: 'seinen_r_plus',
                    title: 'Seinen / Рейтинг 18+ (R+) — ' + minYear + '+',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_seinen_r_plus', true),
                    params: baseTvParams(Math.max(minVotes, 30), {
                        without_genres: '10762,10751',
                        with_genres: '16,9648|80|18|10765',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'completed_tv',
                    title: 'Завершённые сериалы (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_completed_tv', true),
                    params: baseTvParams(Math.max(minVotes, 40), {
                        without_genres: '10762,10751',
                        // TMDB status: 3 = Ended, 4 = Canceled
                        with_status: '3|4',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'seinen_keywords',
                    title: 'Seinen по тегам TMDB (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_seinen_keywords', true),
                    params: baseTvParams(20, {
                        without_genres: '10762,10751',
                        // TMDB keywords: seinen, gore, psychological, violence
                        with_keywords: '210024|194127|12565|9715',
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'top_tv',
                    title: 'Лучшие аниме-сериалы (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_top_tv_2000', true),
                    params: baseTvParams(Math.max(minVotes, 100), {
                        without_genres: '10762,10751',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'popular_tv',
                    title: 'Популярные аниме-сериалы (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_popular_tv_2000', true),
                    params: baseTvParams(minVotes, {
                        without_genres: '10762,10751',
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'dark_mystery',
                    title: 'Триллеры, детективы и мистика (18+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_dark_mystery', true),
                    params: baseTvParams(Math.min(minVotes, 40), {
                        with_genres: '16,9648|80',
                        without_genres: '10762,10751',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'scifi_cyberpunk',
                    title: 'Фантастика и киберпанк (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_scifi_cyberpunk', true),
                    params: baseTvParams(Math.min(minVotes, 40), {
                        with_genres: '16,10765',
                        without_genres: '10762,10751',
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'seinen_movies',
                    title: 'Полнометражное аниме 18+ / Драма (' + minYear + '+)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_seinen_movies', true),
                    params: baseMovieParams(Math.max(minVotes, 50), {
                        without_genres: '10751',
                        with_genres: '16,53|80|9648|18|878',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'decade_2000s',
                    title: 'Золотая эпоха 2000–2009',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_decade_2000s', true),
                    params: {
                        with_genres: '16',
                        with_origin_country: 'JP',
                        'first_air_date.gte': '2000-01-01',
                        'first_air_date.lte': '2009-12-31',
                        'vote_count.gte': Math.max(minVotes, 50),
                        without_genres: '10762,10751',
                        sort_by: 'vote_average.desc'
                    }
                },
                {
                    id: 'decade_2010s',
                    title: 'Хиты 2010–2019',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_decade_2010s', true),
                    params: {
                        with_genres: '16',
                        with_origin_country: 'JP',
                        'first_air_date.gte': '2010-01-01',
                        'first_air_date.lte': '2019-12-31',
                        'vote_count.gte': Math.max(minVotes, 80),
                        without_genres: '10762,10751',
                        sort_by: 'vote_average.desc'
                    }
                },
                {
                    id: 'decade_2020s',
                    title: 'Новинки 2020–2026',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_decade_2020s', true),
                    params: {
                        with_genres: '16',
                        with_origin_country: 'JP',
                        'first_air_date.gte': '2020-01-01',
                        'vote_count.gte': Math.min(minVotes, 40),
                        without_genres: '10762,10751',
                        sort_by: 'popularity.desc'
                    }
                }
            ];

            return allRows.filter(function (r) {
                return r.enabled !== false;
            });
        }

        // Отслеживание последнего открытого японского аниме для рекомендаций
        function setupHistoryTracker() {
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'complite' && e.data && e.data.movie) {
                    var m = e.data.movie;
                    var isJP = false;
                    var isAnime = false;

                    if (m.origin_country && m.origin_country.indexOf('JP') !== -1) isJP = true;
                    if (m.production_countries && m.production_countries.some(function (c) { return c.iso_3166_1 === 'JP'; })) isJP = true;
                    if (m.genres && m.genres.some(function (g) { return g.id === 16; })) isAnime = true;

                    if (isJP && isAnime && m.id) {
                        var isTv = !!m.number_of_seasons || m.media_type === 'tv' || !m.title;
                        var last = Lampa.Storage.get(storagePrefix + 'last_anime', null);
                        if (!last || last.id !== m.id) {
                            Lampa.Storage.set(storagePrefix + 'last_anime', {
                                id: m.id,
                                title: m.name || m.title || '',
                                type: isTv ? 'tv' : 'movie'
                            });
                        }
                    }
                }
            });
        }

        function setupSettings() {
            if (!Lampa.SettingsApi) return;

            Lampa.SettingsApi.addComponent({
                component: pluginName + '_settings',
                name: 'Аниме (Seinen 18+)',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24">' +
                    '<circle cx="12" cy="12" r="9"></circle>' +
                    '<path d="M9 9h6l-3 6z"></path>' +
                '</svg>'
            });

            Lampa.SettingsApi.addParam({
                component: pluginName + '_settings',
                param: {
                    name: storagePrefix + 'min_year',
                    type: 'select',
                    values: {
                        '2000': '2000+ (по умолчанию)',
                        '2010': '2010+',
                        '2015': '2015+',
                        '2020': '2020+'
                    },
                    default: '2000'
                },
                field: {
                    name: 'Минимальный год выпуска',
                    description: 'Применяется к основным рядам каталога'
                }
            });

            Lampa.SettingsApi.addParam({
                component: pluginName + '_settings',
                param: {
                    name: storagePrefix + 'min_votes',
                    type: 'select',
                    values: {
                        '10': '10',
                        '30': '30',
                        '50': '50 (по умолчанию)',
                        '100': '100',
                        '200': '200'
                    },
                    default: '50'
                },
                field: {
                    name: 'Минимум голосов TMDB',
                    description: 'Отсекает малоизвестные тайтлы'
                }
            });

            var toggles = [
                { key: 'row_recommendations', name: 'Ряд «Похожее на просмотренное»' },
                { key: 'row_seinen_r_plus', name: 'Seinen / Рейтинг 18+ (R+)' },
                { key: 'row_completed_tv', name: 'Завершённые сериалы' },
                { key: 'row_seinen_keywords', name: 'Seinen по тегам TMDB' },
                { key: 'row_top_tv_2000', name: 'Лучшие аниме-сериалы' },
                { key: 'row_popular_tv_2000', name: 'Популярные аниме-сериалы' },
                { key: 'row_dark_mystery', name: 'Триллеры, детективы и мистика' },
                { key: 'row_scifi_cyberpunk', name: 'Фантастика и киберпанк' },
                { key: 'row_seinen_movies', name: 'Полнометражное аниме 18+' },
                { key: 'row_decade_2000s', name: '2000–2009' },
                { key: 'row_decade_2010s', name: '2010–2019' },
                { key: 'row_decade_2020s', name: '2020–2026' }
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

        // Главный экран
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

                // Добавляем ряд рекомендаций в самое начало, если есть история
                if (getSetting('row_recommendations', true)) {
                    var lastAnime = Lampa.Storage.get(storagePrefix + 'last_anime', null);
                    if (lastAnime && lastAnime.id) {
                        var recType = lastAnime.type === 'movie' ? 'movie' : 'tv';
                        rowsConfig.unshift({
                            id: 'recommendations',
                            title: 'Похожее на «' + lastAnime.title + '»',
                            endpoint: recType + '/' + lastAnime.id + '/recommendations',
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

        // Сетка для кнопки "Ещё" с сортировкой
        Lampa.Component.add(pluginName + '_category', function (object) {
            var comp = new Lampa.InteractionCategory(object);
            var currentSort = (object.params && object.params.sort_by) || 'popularity.desc';
            var isDiscover = (object.endpoint || '').indexOf('discover/') === 0;

            function fetchPage(page, onSuccess, onError) {
                var reqParams = Object.assign({}, object.params || {}, { page: page });
                if (isDiscover) reqParams.sort_by = currentSort;
                var fullUrl = buildQueryUrl(object.endpoint || 'discover/tv', reqParams);
                Lampa.Api.sources.tmdb.get(fullUrl, {}, onSuccess, onError);
            }

            comp.create = function () {
                var _this = this;
                this.activity.loader(true);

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
                        '<path d="M9 9h6l-3 6z"></path>' +
                    '</svg>' +
                '</div>' +
                '<div class="menu__text">Аниме 18+</div>' +
            '</li>');

            menu_item.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: 'Аниме: Seinen / 18+ (2000+)',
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
