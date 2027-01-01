/* "Download PDF" menu. Lists the booklets of pdf/booklets.json (written by
   public_documentation's build-pdf-booklets.py), grouped by product, and
   highlights the one holding the current page. Without that file (local and
   non-develop builds) the button stays hidden. */
(function () {
    'use strict';

    function currentPage() {
        var root = new URL(path_to_root, location.href).pathname;
        var page = location.pathname.slice(root.length);
        if (page === '' || page.endsWith('/')) page += 'index.html';
        return decodeURI(page);
    }

    function render(menu, booklets) {
        var page = currentPage();
        var section = null;
        booklets.forEach(function (b) {
            if (b.section !== section) {
                section = b.section;
                var header = document.createElement('li');
                header.setAttribute('role', 'presentation');
                header.className = 'pdf-booklets-section';
                header.textContent = section;
                menu.appendChild(header);
            }
            var li = document.createElement('li');
            li.setAttribute('role', 'none');
            var a = document.createElement('a');
            a.setAttribute('role', 'menuitem');
            a.href = path_to_root + b.file;
            a.setAttribute('download', '');
            var title = document.createElement(b.chapters.indexOf(page) !== -1 ? 'strong' : 'span');
            title.textContent = b.title;
            if (title.tagName === 'STRONG') a.setAttribute('aria-current', 'true');
            var meta = document.createElement('small');
            meta.textContent = b.pages + ' pages · ' + (b.bytes / 1048576).toFixed(1) + ' MB';
            a.append(title, meta);
            li.appendChild(a);
            menu.appendChild(li);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        var toggle = document.getElementById('pdf-booklets-toggle');
        var menu = document.getElementById('pdf-booklets-menu');
        if (!toggle || !menu) return;

        fetch(path_to_root + 'pdf/booklets.json').then(function (r) {
            return r.ok ? r.json() : null;
        }).then(function (data) {
            if (!data) return;
            render(menu, data.booklets);
            toggle.hidden = false;

            function setOpen(open) {
                menu.hidden = !open;
                toggle.setAttribute('aria-expanded', String(open));
            }
            toggle.addEventListener('click', function () { setOpen(menu.hidden); });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
            });
            document.addEventListener('click', function (e) {
                if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
            });
        }).catch(function () { /* offline or no PDFs: keep the button hidden */ });
    });
}());
