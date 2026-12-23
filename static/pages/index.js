(function () {
    document.querySelectorAll('.dates li[data-ends]').forEach(function (li) {
        if (Date.now() > Date.parse(li.getAttribute('data-ends'))) {
            li.classList.add('past');
            li.querySelector('b').textContent += ' (now past)';
        }
    });
    var saved = null;
    try { saved = localStorage.getItem('sky'); } catch (e) {}
    var h = new Date().getHours();
    var day = saved ? saved === 'day' : (h >= 7 && h < 19);
    document.body.classList.toggle('day', day);
    document.getElementById('skyToggle').addEventListener('click', function () {
        var isDay = document.body.classList.toggle('day');
        try { localStorage.setItem('sky', isDay ? 'day' : 'night'); } catch (e) {}
    });
})();
