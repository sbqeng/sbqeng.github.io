// Recommendations spotlight: auto-advances every few seconds (paused on hover, focus, hidden tab,
// off-screen and for reduced-motion users), plus arrows, dots, keyboard and swipe.
(function () {
	var root = document.getElementById('recommendations');
	if (!root) return;
	var slides = root.querySelectorAll('.rec-slide');
	var dotsBox = root.querySelector('.rec-dots');
	var counter = root.querySelector('.rec-count');
	var total = slides.length, current = 0;
	var DELAY = 8000, timer = null, hovering = false, focused = false, visible = true;
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (!total) return;

	for (var i = 0; i < total; i++) {
		var b = document.createElement('button');
		b.type = 'button';
		b.setAttribute('aria-label', 'Show recommendation ' + (i + 1) + ' of ' + total);
		b.addEventListener('click', (function (n) { return function () { show(n); }; })(i));
		dotsBox.appendChild(b);
	}
	var dots = dotsBox.querySelectorAll('button');
	var card = root.querySelector('.rec-card');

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
		schedule();
	}

	function canPlay() { return !reduce && !hovering && !focused && visible && !document.hidden; }
	function schedule() {
		window.clearTimeout(timer);
		dots[current].classList.remove('is-timing');
		if (!canPlay()) { card.classList.add('is-paused'); return; }
		card.classList.remove('is-paused');
		void dots[current].offsetWidth; // restart the progress animation
		dots[current].classList.add('is-timing');
		timer = window.setTimeout(function () { show(current + 1); }, DELAY);
	}

	root.querySelector('.rec-btn.prev').addEventListener('click', function () { show(current - 1); });
	root.querySelector('.rec-btn.next').addEventListener('click', function () { show(current + 1); });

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

	card.addEventListener('mouseenter', function () { hovering = true; schedule(); });
	card.addEventListener('mouseleave', function () { hovering = false; schedule(); });
	card.addEventListener('focusin', function (e) { focused = !!(e.target.matches && e.target.matches(':focus-visible')); schedule(); });
	card.addEventListener('focusout', function () { focused = false; schedule(); });
	document.addEventListener('visibilitychange', schedule);
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			visible = entries[0].isIntersecting;
			schedule();
		}, { threshold: 0.25 }).observe(root);
	}

	show(0);
})();
