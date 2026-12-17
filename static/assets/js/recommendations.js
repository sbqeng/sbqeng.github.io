/**
 * Recommendations spotlight: one quote at a time, with arrows, dots, keyboard and swipe.
 * The auto-advance and its pause rules live in rotator.js.
 */
(function () {
	var section = document.getElementById('recommendations');
	if (!section) return;

	var DELAY_MS = 8000;
	var SWIPE_MIN_PX = 50;
	var slides = section.querySelectorAll('.rec-slide');
	var dotsBox = section.querySelector('.rec-dots');
	var counter = section.querySelector('.rec-count');
	var card = section.querySelector('.rec-card');
	var total = slides.length;
	if (!total) return;

	var rotator;
	var dots = createDots();

	function createDots() {
		for (var i = 0; i < total; i++) {
			var dot = document.createElement('button');
			dot.type = 'button';
			dot.setAttribute('aria-label', 'Show recommendation ' + (i + 1) + ' of ' + total);
			dot.addEventListener('click', (function (index) { return function () { rotator.show(index); }; })(i));
			dotsBox.appendChild(dot);
		}
		return dotsBox.querySelectorAll('button');
	}

	/** Draws slide `current` as the visible one. */
	function showSlide(current) {
		for (var i = 0; i < total; i++) {
			var active = i === current;
			slides[i].classList.toggle('is-active', active);
			slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
			dots[i].classList.toggle('is-active', active);
			dots[i].classList.remove('is-timing');
			dots[i].setAttribute('aria-current', active ? 'true' : 'false');
		}
		counter.textContent = SiteRotator.padTwo(current + 1) + ' / ' + SiteRotator.padTwo(total);
	}

	/** Restarts the progress bar on the active dot while playing, freezes it while paused. */
	function showPlayState(isPlaying) {
		var activeDot = dots[rotator ? rotator.current() : 0];
		card.classList.toggle('is-paused', !isPlaying);
		activeDot.classList.remove('is-timing');
		if (isPlaying) {
			void activeDot.offsetWidth; // lets the animation start again
			activeDot.classList.add('is-timing');
		}
	}

	rotator = SiteRotator.create({
		count: total, delay: DELAY_MS, area: card, watch: section, threshold: 0.25,
		show: showSlide, onPlayState: showPlayState
	});

	section.querySelector('.rec-btn.prev').addEventListener('click', rotator.previous);
	section.querySelector('.rec-btn.next').addEventListener('click', rotator.next);

	card.addEventListener('keydown', function (event) {
		if (event.key === 'ArrowLeft') { rotator.previous(); event.preventDefault(); }
		if (event.key === 'ArrowRight') { rotator.next(); event.preventDefault(); }
	});

	var swipeStartX = null;
	card.addEventListener('touchstart', function (event) { swipeStartX = event.touches[0].clientX; }, { passive: true });
	card.addEventListener('touchend', function (event) {
		if (swipeStartX === null) return;
		var distance = event.changedTouches[0].clientX - swipeStartX;
		if (Math.abs(distance) > SWIPE_MIN_PX) distance < 0 ? rotator.next() : rotator.previous();
		swipeStartX = null;
	});
})();
