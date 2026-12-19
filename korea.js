(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_korea_catalog_ready) return;
        window.plugin_korea_catalog_ready = true;

        var pluginName = 'korea_catalog';
        var storagePrefix = 'korea_';

        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'video',
                version: '1.0.0',
                name: 'Корейское кино и сериалы',
                description: 'Каталог корейских триллеров, детективов, фантастики, дорам и полнометражных фильмов с настройками',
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

        function getExcludedGenres() {
            // 10749 = Romance, 35 = Comedy
            return getSetting('hide_romcom', false) ? '10749,35' : '';
        }

        function baseTvParams(minVotes, extra) {
            var p = {
                with_origin_country: 'KR',
                'first_air_date.gte': getMinYearDate(),
                'vote_count.gte': minVotes,
                sort_by: 'popularity.desc'
            };
            var excluded = getExcludedGenres();
            if (excluded) p.without_genres = excluded;
            return Object.assign(p, extra || {});
        }

        function baseMovieParams(minVotes, extra) {
            var p = {
                with_origin_country: 'KR',
                'primary_release_date.gte': getMinYearDate(),
                'vote_count.gte': minVotes,
                sort_by: 'popularity.desc'
            };
            var excluded = getExcludedGenres();
            if (excluded) p.without_genres = excluded;
            return Object.assign(p, extra || {});
        }

        function getRowsConfig() {
            var minVotes = parseInt(getSetting('min_votes', '40'), 10);
            if (isNaN(minVotes)) minVotes = 40;
            var minYear = getSetting('min_year', '2000');

            var allRows = [
                {
                    id: 'kr_thriller_tv',
                    title: 'Триллеры, криминал и детективы (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_kr_thriller_tv', true),
                    params: baseTvParams(Math.max(minVotes, 20), {
                        // 80 = Crime, 9648 = Mystery
                        with_genres: '80|9648',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'kr_completed_tv',
                    title: 'Завершённые сериалы (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_kr_completed_tv', true),
                    params: baseTvParams(Math.max(minVotes, 30), {
                        // TMDB status: 3 = Ended, 4 = Canceled
                        with_status: '3|4',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'kr_scifi_tv',
                    title: 'Фантастика и мистика (' + minYear + '+)',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_kr_scifi_tv', true),
                    params: baseTvParams(Math.min(minVotes, 30), {
                        // 10765 = Sci-Fi & Fantasy
                        with_genres: '10765',
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'kr_popular_tv',
                    title: 'Популярные корейские сериалы',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_kr_popular_tv', true),
                    params: baseTvParams(minVotes, {
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'kr_top_movies',
                    title: 'Лучшие корейские фильмы (' + minYear + '+)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_kr_top_movies', true),
                    params: baseMovieParams(Math.max(minVotes, 80), {
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'kr_thriller_movies',
                    title: 'Корейские триллеры и боевики (фильмы)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_kr_thriller_movies', true),
                    params: baseMovieParams(Math.max(minVotes, 50), {
                        // 53 = Thriller, 80 = Crime, 28 = Action
                        with_genres: '53|80|28',
                        sort_by: 'vote_average.desc'
                    })
                },
                {
                    id: 'kr_scifi_movies',
                    title: 'Фантастика и хоррор (фильмы)',
                    endpoint: 'discover/movie',
                    enabled: getSetting('row_kr_scifi_movies', true),
                    params: baseMovieParams(Math.min(minVotes, 40), {
                        // 878 = Science Fiction, 27 = Horror
                        with_genres: '878|27',
                        sort_by: 'popularity.desc'
                    })
                },
                {
                    id: 'kr_new_2020s',
                    title: 'Новинки 2020–2026',
                    endpoint: 'discover/tv',
                    enabled: getSetting('row_kr_new_2020s', true),
                    params: {
                        with_origin_country: 'KR',
                        'first_air_date.gte': '2020-01-01',
                        'vote_count.gte': Math.min(minVotes, 30),
                        sort_by: 'popularity.desc'
                    }
                }
            ];

            // Добавляем фильтр without_genres в kr_new_2020s, если включён
            var excluded = getExcludedGenres();
            if (excluded) {
                allRows.forEach(function (r) {
                    if (r.id === 'kr_new_2020s') r.params.without_genres = excluded;
                });
            }

            return allRows.filter(function (r) {
                return r.enabled !== false;
            });
        }

        // Отслеживание последнего открытого корейского фильма/сериала
        function setupHistoryTracker() {
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'complite' && e.data && e.data.movie) {
                    var m = e.data.movie;
                    var isKR = false;

                    if (m.origin_country && m.origin_country.indexOf('KR') !== -1) isKR = true;
                    if (m.production_countries && m.production_countries.some(function (c) { return c.iso_3166_1 === 'KR'; })) isKR = true;

                    if (isKR && m.id) {
                        var isTv = !!m.number_of_seasons || m.media_type === 'tv' || !m.title;
                        var last = Lampa.Storage.get(storagePrefix + 'last_item', null);
                        if (!last || last.id !== m.id) {
                            Lampa.Storage.set(storagePrefix + 'last_item', {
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
                name: 'Корея (Кино и Дорамы)',
                icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="24" height="24">' +
                    '<circle cx="12" cy="12" r="9"></circle>' +
                    '<path d="M12 3a4.5 4.5 0 0 0 0 9 4.5 4.5 0 0 1 0 9"></path>' +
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
                        '25': '25',
                        '40': '40 (по умолчанию)',
                        '80': '80',
                        '150': '150'
                    },
                    default: '40'
                },
                field: {
                    name: 'Минимум голосов TMDB',
                    description: 'Отсекает малоизвестные тайтлы'
                }
            });

            Lampa.SettingsApi.addParam({
                component: pluginName + '_settings',
                param: {
                    name: storagePrefix + 'hide_romcom',
                    type: 'trigger',
                    default: false
                },
                field: {
                    name: 'Скрывать романтику и комедии',
                    description: 'Исключает жанры Romance и Comedy из выдачи'
                }
            });

            var toggles = [
                { key: 'row_recommendations', name: 'Ряд «Похожее на просмотренное»' },
                { key: 'row_kr_thriller_tv', name: 'Триллеры, криминал и детективы' },
                { key: 'row_kr_completed_tv', name: 'Завершённые сериалы' },
                { key: 'row_kr_scifi_tv', name: 'Фантастика и мистика' },
                { key: 'row_kr_popular_tv', name: 'Популярные сериалы' },
                { key: 'row_kr_top_movies', name: 'Лучшие фильмы' },
                { key: 'row_kr_thriller_movies', name: 'Фильмы: триллеры и боевики' },
                { key: 'row_kr_scifi_movies', name: 'Фильмы: фантастика и хоррор' },
                { key: 'row_kr_new_2020s', name: 'Новинки 2020–2026' }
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

                if (getSetting('row_recommendations', true)) {
                    var lastItem = Lampa.Storage.get(storagePrefix + 'last_item', null);
                    if (lastItem && lastItem.id) {
                        var recType = lastItem.type === 'movie' ? 'movie' : 'tv';
                        rowsConfig.unshift({
                            id: 'recommendations',
                            title: 'Похожее на «' + lastItem.title + '»',
                            endpoint: recType + '/' + lastItem.id + '/recommendations',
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
                        '<path d="M12 3a4.5 4.5 0 0 0 0 9 4.5 4.5 0 0 1 0 9"></path>' +
                    '</svg>' +
                '</div>' +
                '<div class="menu__text">Корея</div>' +
            '</li>');

            menu_item.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: 'Корейское кино и сериалы',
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
