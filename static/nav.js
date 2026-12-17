// Site navigation helpers: the Topics menu and the back-to-top button.
(function () {
    'use strict';
    var menu = document.querySelector('.sitenav-topics');
    if (menu) {
        // close on a click outside, on Escape, and after choosing a link
        document.addEventListener('click', function (e) {
            if (menu.open && !menu.contains(e.target)) menu.open = false;
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menu.open) {
                menu.open = false;
                menu.querySelector('summary').focus();
            }
        });
        menu.querySelector('.topics-menu').addEventListener('click', function (e) {
            if (e.target.closest('a')) menu.open = false;
        });
        // show the current topic when the menu opens on a small screen
        menu.addEventListener('toggle', function () {
            var here = menu.querySelector('li.here');
            if (menu.open && here) here.scrollIntoView({ block: 'nearest' });
        });
    }

    var top = document.createElement('button');
    top.type = 'button';
    top.className = 'to-top';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(top);
    top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    function update() {
        top.classList.toggle('show', window.scrollY > 700);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
})();
