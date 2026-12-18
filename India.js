(function () {
    'use strict';

    function startPlugin() {
        if (window.plugin_india_ready) return;
        window.plugin_india_ready = true;

        var pluginName = 'india_catalog';

        Lampa.Component.add(pluginName, function (object) {
            var comp = new Lampa.InteractionCategory(object);

            comp.create = function () {
                var _this = this;

                Lampa.Api.partNext([
                    function (call) {
                        Lampa.Api.sources.tmdb.get('discover/movie', {
                            with_origin_country: 'IN',
                            sort_by: 'popularity.desc',
                            'vote_count.gte': 30
                        }, function (data) {
                            data.title = 'Популярные индийские фильмы';
                            call(data);
                        }, call);
                    },
                    function (call) {
                        Lampa.Api.sources.tmdb.get('discover/movie', {
                            with_origin_country: 'IN',
                            sort_by: 'vote_average.desc',
                            'vote_count.gte': 100
                        }, function (data) {
                            data.title = 'Лучшие индийские фильмы по рейтингу';
                            call(data);
                        }, call);
                    },
                    function (call) {
                        Lampa.Api.sources.tmdb.get('discover/tv', {
                            with_origin_country: 'IN',
                            sort_by: 'popularity.desc',
                            'vote_count.gte': 15
                        }, function (data) {
                            data.title = 'Популярные индийские сериалы';
                            call(data);
                        }, call);
                    },
                    function (call) {
                        Lampa.Api.sources.tmdb.get('discover/tv', {
                            with_origin_country: 'IN',
                            sort_by: 'vote_average.desc',
                            'vote_count.gte': 30
                        }, function (data) {
                            data.title = 'Лучшие индийские сериалы по рейтингу';
                            call(data);
                        }, call);
                    }
                ], function (result) {
                    _this.build(result);
                }, function () {
                    _this.empty();
                });
            };

            return comp;
        });

        function addMenu() {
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
