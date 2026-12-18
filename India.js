(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_india_ready) return;
        window.plugin_india_ready = true;

        var pluginName = 'india_catalog';

        // Регистрация метаданных плагина
        if (Lampa.Manifest && Lampa.Manifest.plugins) {
            Lampa.Manifest.plugins.push({
                type: 'video',
                version: '1.3.0',
                name: 'Индийское кино и сериалы',
                description: 'Каталог фильмов и сериалов Индии (Хинди, Телугу, Тамильский, Малаялам)',
                component: pluginName
            });
        }

        function buildQueryUrl(endpoint, params) {
            var pairs = [];
            for (var key in params) {
                if (params.hasOwnProperty(key)) {
                    pairs.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
                }
            }
            return endpoint + (pairs.length ? '?' + pairs.join('&') : '');
        }

        // Конфигурация рядов
        var currentYear = new Date().getFullYear();
        var rowsConfig = [
            {
                title: 'Популярные индийские фильмы',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 30
                }
            },
            {
                title: 'Новинки индийского кино',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    'primary_release_date.gte': (currentYear - 1) + '-01-01',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 10
                }
            },
            {
                title: 'Лучшие индийские фильмы по рейтингу',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    sort_by: 'vote_average.desc',
                    'vote_count.gte': 100
                }
            },
            {
                title: 'Популярные индийские сериалы',
                endpoint: 'discover/tv',
                params: {
                    with_origin_country: 'IN',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 15
                }
            },
            {
                title: 'Лучшие индийские сериалы по рейтингу',
                endpoint: 'discover/tv',
                params: {
                    with_origin_country: 'IN',
                    sort_by: 'vote_average.desc',
                    'vote_count.gte': 30
                }
            },
            {
                title: 'Болливуд (Хинди)',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    with_original_language: 'hi',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 30
                }
            },
            {
                title: 'Толливуд (Телугу)',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    with_original_language: 'te',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 20
                }
            },
            {
                title: 'Колливуд (Тамильский)',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    with_original_language: 'ta',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 20
                }
            },
            {
                title: 'Молливуд (Малаялам)',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    with_original_language: 'ml',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 15
                }
            },
            {
                title: 'Боевики и триллеры Индии',
                endpoint: 'discover/movie',
                params: {
                    with_origin_country: 'IN',
                    with_genres: '28|53',
                    sort_by: 'popularity.desc',
                    'vote_count.gte': 30
                }
            }
        ];

        // Главный экран с горизонтальными рядами
        Lampa.Component.add(pluginName, function (object) {
            var comp = new Lampa.InteractionMain(object);

            function makeRow(cfg, call) {
                var fullUrl = buildQueryUrl(cfg.endpoint, cfg.params);

                // Передаём параметры прямо в строке URL, чтобы TMDB гарантированно фильтровал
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

        // Сетка с пагинацией для кнопки "Ещё"
        Lampa.Component.add(pluginName + '_category', function (object) {
            var comp = new Lampa.InteractionCategory(object);

            function fetchPage(page, onSuccess, onError) {
                var reqParams = Object.assign({}, object.params || {}, { page: page });
                var fullUrl = buildQueryUrl(object.endpoint || 'discover/movie', reqParams);
                Lampa.Api.sources.tmdb.get(fullUrl, {}, onSuccess, onError);
            }

            comp.create = function () {
                var _this = this;
                this.activity.loader(true);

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
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">' +
                        '<circle cx="12" cy="12" r="9"></circle>' +
                        '<circle cx="12" cy="12" r="2"></circle>' +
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

        if (window.appready) {
            addMenu();
        } else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') addMenu();
            });
        }
    }

    startPlugin();
})();
