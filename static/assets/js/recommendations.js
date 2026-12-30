/**
 * Recommendations spotlight: one quote at a time, with arrows, dots, keyboard and swipe.
 * The auto-advance, its pause rules, the keyboard and the swipe live in rotator.js.
 */
(function () {
	var section = document.getElementById('recommendations');
	if (!section) return;

	var DELAY_MS = 8000;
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

	SiteRotator.connectControls(card, rotator);
})();
