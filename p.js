(function () {
    'use strict';

    var list = [
        { name: 'Maxvol JacRed', url: 'https://jr.maxvol.pro', key: '' },
        { name: 'Maxvol Jackett', url: 'https://jac.maxvol.pro', key: '1' },
        { name: 'JacRed.su', url: 'https://jacred.su', key: '' },
        { name: 'Jac-red.ru', url: 'https://jac-red.ru', key: '' },
        { name: 'Viewbox', url: 'https://jacred.viewbox.dev', key: 'viewbox' }
    ];

    function ping(u, cb) {
        var r = new XMLHttpRequest();
        r.open('GET', u, true);
        r.timeout = 4000;
        r.onload = function () { cb(r.status >= 200 && r.status < 500); };
        r.onerror = r.ontimeout = function () { cb(false); };
        r.send();
    }

    function showList(fromTorrents) {
        var rows = [], done = 0;
        list.forEach(function (srv, i) {
            ping(srv.url, function (ok) {
                rows[i] = { title: (ok ? '🟢 ' : '🔴 ') + srv.name, subtitle: srv.url, srv: srv };
                if (++done === list.length) {
                    origSelect({
                        title: 'Мои парсеры',
                        items: rows,
                        onSelect: function (sel) {
                            Lampa.Storage.set('jackett_url', sel.srv.url);
                            Lampa.Storage.set('jackett_key', sel.srv.key);
                            Lampa.Storage.set('parser_torrent_type', 'jackett');
                            Lampa.Storage.set('jackett_name', sel.srv.name);

                            Lampa.Noty.show('Выбран: ' + sel.srv.name);
                            if (fromTorrents) Lampa.Activity.replace();
                        },
                        onBack: function () {
                            Lampa.Controller.toggle(fromTorrents ? 'content' : 'settings_component');
                        }
                    });
                }
            });
        });
    }

    var origSelect = Lampa.Select.show;
    Lampa.Select.show = function (params) {
        if (params && params.title && params.title.indexOf('Меню смены парсера') !== -1) {
            showList(true);
            return;
        }
        return origSelect.apply(this, arguments);
    };

    Lampa.SettingsApi.addParam({
        component: 'parser',
        param: { name: 'dm_parsers_btn', type: 'button' },
        field: { name: 'Мои парсеры', description: 'Личный список серверов' },
        onChange: function () { showList(false); }
    });

        setInterval(function () {
        var cur = Lampa.Storage.get('jackett_url', '');
        var found = list.filter(function (s) { return s.url === cur; })[0];
        if (found) {
            $('.torrent-filter .selector, .explorer__files-head .selector').each(function () {
                var el = $(this);
                if (el.text().indexOf('Jackett') !== -1 || el.text().indexOf('JacRed') !== -1 || el.text().indexOf('ByLampa') !== -1) {
                    el.text(found.name);
                }
            });
        }
    }, 800);
    
    })(); 
