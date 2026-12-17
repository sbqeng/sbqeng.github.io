/* Hero banner carousel and Mission headline rotator. Pause on hover/focus/hidden/off-screen; off for reduced motion. */
(function () {
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function rotator(root, count, delay, go, hoverEl) {
		var cur = 0, timer = null, hover = false, focus = false, vis = true;
		function can() { return !reduce && !hover && !focus && vis && !document.hidden; }
		function sched() {
			window.clearTimeout(timer);
			root.classList.toggle('paused', !can());
			if (can()) timer = window.setTimeout(function () { show(cur + 1); }, delay);
		}
		function show(n) { cur = (n + count) % count; go(cur); sched(); }
		hoverEl.addEventListener('mouseenter', function () { hover = true; sched(); });
		hoverEl.addEventListener('mouseleave', function () { hover = false; sched(); });
		hoverEl.addEventListener('focusin', function (e) { focus = !!(e.target.matches && e.target.matches(':focus-visible')); sched(); });
		hoverEl.addEventListener('focusout', function () { focus = false; sched(); });
		document.addEventListener('visibilitychange', sched);
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) { vis = en[0].isIntersecting; sched(); }).observe(root);
		}
		go(0); sched();
		return show;
	}

	var hero = document.getElementById('hero');
	if (hero) {
		var heads = hero.querySelectorAll('.hero-heads h1'), cards = hero.querySelectorAll('.hero-card'), dots = hero.querySelectorAll('.hero-dots button'), N = cards.length;
		var DELAY = 10000;
		hero.style.setProperty('--hero-delay', DELAY + 'ms');
		var showHero = rotator(hero, N, DELAY, function (c) {
			for (var i = 0; i < N; i++) {
				heads[i].classList.toggle('on', i === c);
				heads[i].setAttribute('aria-hidden', i === c ? 'false' : 'true');
				cards[i].setAttribute('data-pos', (i - c + N) % N);
				dots[i].classList.remove('on'); dots[i].setAttribute('aria-current', 'false');
			}
			void dots[c].offsetWidth; // restart progress animation
			dots[c].classList.add('on'); dots[c].setAttribute('aria-current', 'true');
		}, hero);
		for (var d = 0; d < N; d++) dots[d].addEventListener('click', (function (n) { return function () { showHero(n); }; })(d));
		for (var k = 0; k < N; k++) cards[k].addEventListener('click', (function (n) { return function () { showHero(n); }; })(k));
	}

	var m = document.getElementById('mission-rot');
	if (m) {
		var pills = m.querySelectorAll('.mission-opts button'), panels = m.querySelectorAll('.mission-ach > div'), word = m.querySelector('.mission-line em'), M = pills.length;
		var showM = rotator(m, M, 8000, function (c) {
			for (var i = 0; i < M; i++) {
				pills[i].setAttribute('aria-selected', i === c ? 'true' : 'false');
				panels[i].classList.toggle('on', i === c);
				panels[i].setAttribute('aria-hidden', i === c ? 'false' : 'true');
			}
			word.textContent = pills[c].textContent + '.';
		}, m);
		for (var j = 0; j < M; j++) pills[j].addEventListener('click', (function (n) { return function () { showM(n); }; })(j));
	}
})();
