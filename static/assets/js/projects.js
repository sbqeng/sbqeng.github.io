/**
 * Projects: film posters in a half circle. The front one is alive, and its text and button are shown below.
 * Works with any number of posters; the timing, keyboard and swipe rules live in rotator.js.
 */
(function () {
	var show = document.querySelector('.proj-show');
	if (!show) return;

	var DELAY_MS = 12000; // long enough for the ten-second story on the Five Agents poster
	var posters = show.querySelectorAll('.proj-poster');
	var texts = show.querySelectorAll('.proj-text');
	var dots = show.querySelectorAll('.proj-dots button');

	/** Turns the half circle until poster `current` is in front. */
	function turnTo(current) {
		// The button under the old front poster is about to hide. Keep the keyboard here: move it to the dot of the new one.
		if (document.activeElement && document.activeElement.closest('.proj-text')) dots[current].focus({ preventScroll: true });
		for (var i = 0; i < posters.length; i++) {
			var isFront = i === current;
			var place = SiteRotator.placeAround(i, current, posters.length); // 0 = front, -1 = left of it, 1 = right of it
			posters[i].style.setProperty('--place', place);
			posters[i].style.setProperty('--depth', Math.abs(place));
			posters[i].classList.toggle('is-front', isFront);
			posters[i].classList.toggle('is-away', Math.abs(place) > 2);
			texts[i].classList.toggle('is-front', isFront);
			dots[i].setAttribute('aria-current', isFront ? 'true' : 'false');
		}
	}

	var rotator = SiteRotator.create({
		count: posters.length, delay: DELAY_MS, area: show, watch: show, threshold: 0.25, show: turnTo
	});
	SiteRotator.connectControls(show, rotator);

	show.querySelector('.proj-arrow.prev').addEventListener('click', rotator.previous);
	show.querySelector('.proj-arrow.next').addEventListener('click', rotator.next);
	posters.forEach(function (poster, index) {
		dots[index].addEventListener('click', function () { rotator.show(index); });
		// The front poster opens its project. A click on another one only brings it to the front.
		poster.addEventListener('click', function (event) {
			if (index === rotator.current()) return;
			event.preventDefault();
			rotator.show(index);
		});
	});
})();
