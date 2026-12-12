// Recommendations spotlight: arrows, dots, keyboard and swipe. No auto-rotate.
(function () {
	var root = document.getElementById('recommendations');
	if (!root) return;
	var slides = root.querySelectorAll('.rec-slide');
	var dotsBox = root.querySelector('.rec-dots');
	var counter = root.querySelector('.rec-count');
	var total = slides.length, current = 0;
	if (!total) return;

	for (var i = 0; i < total; i++) {
		var b = document.createElement('button');
		b.type = 'button';
		b.setAttribute('aria-label', 'Show recommendation ' + (i + 1) + ' of ' + total);
		b.addEventListener('click', (function (n) { return function () { show(n); }; })(i));
		dotsBox.appendChild(b);
	}
	var dots = dotsBox.querySelectorAll('button');

	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function show(n) {
		current = (n + total) % total;
		for (var i = 0; i < total; i++) {
			var on = i === current;
			slides[i].classList.toggle('is-active', on);
			slides[i].setAttribute('aria-hidden', on ? 'false' : 'true');
			dots[i].classList.toggle('is-active', on);
			dots[i].setAttribute('aria-current', on ? 'true' : 'false');
		}
		counter.textContent = pad(current + 1) + ' / ' + pad(total);
	}

	root.querySelector('.rec-btn.prev').addEventListener('click', function () { show(current - 1); });
	root.querySelector('.rec-btn.next').addEventListener('click', function () { show(current + 1); });

	var card = root.querySelector('.rec-card');
	card.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowLeft') { show(current - 1); e.preventDefault(); }
		if (e.key === 'ArrowRight') { show(current + 1); e.preventDefault(); }
	});

	var startX = null;
	card.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
	card.addEventListener('touchend', function (e) {
		if (startX === null) return;
		var dx = e.changedTouches[0].clientX - startX;
		if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
		startX = null;
	});

	show(0);
})();
