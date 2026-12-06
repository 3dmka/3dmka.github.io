(function () {
    'use strict';

    var parsers = [
        {
            name: 'Maxvol JacRed',
            url: 'https://jr.maxvol.pro',
            key: ''
        },
        {
            name: 'Maxvol Jackett',
            url: 'https://jac.maxvol.pro',
            key: '1'
        },
        {
            name: 'JacRed.su',
            url: 'https://jacred.su',
            key: ''
        },
        {
            name: 'Jac-red.ru',
            url: 'https://jac-red.ru',
            key: ''
        },
        {
            name: 'Viewbox',
            url: 'https://jacred.viewbox.dev',
            key: 'viewbox'
        }
    ];

    function checkStatus(url, callback) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.timeout = 4000;
        xhr.onload = function () {
            callback(xhr.status >= 200 && xhr.status < 500);
        };
        xhr.onerror = xhr.ontimeout = function () {
            callback(false);
        };
        xhr.send();
    }

    function openMenu() {
        var items = [];
        var checked = 0;

        parsers.forEach(function (p, index) {
            checkStatus(p.url, function (ok) {
                var dot = ok ? '🟢 ' : '🔴 ';
                items[index] = {
                    title: dot + p.name,
                    subtitle: p.url,
                    parser: p
                };
                checked++;
                if (checked === parsers.length) {
                    Lampa.Select.show({
                        title: 'Мои парсеры',
                        items: items,
                        onSelect: function (item) {
                            Lampa.Storage.set('jackett_url', item.parser.url);
                            Lampa.Storage.set('jackett_key', item.parser.key);
                            Lampa.Storage.set('parser_torrent_type', 'jackett');
                            Lampa.Noty.show('Выбран: ' + item.parser.name);
                        },
                        onBack: function () {
                            Lampa.Controller.toggle('settings_component');
                        }
                    });
                }
            });
        });
    }

    Lampa.SettingsApi.addParam({
        component: 'parser',
        param: {
            name: 'my_custom_parsers',
            type: 'button'
        },
        field: {
            name: 'Мои парсеры',
            description: 'Личный список проверенных серверов'
        },
        onChange: openMenu
    });
})();
