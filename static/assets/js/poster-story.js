/**
 * Plays a picture drawn on a canvas on a project poster: a short story that moves only while its poster
 * is in front and on screen. Otherwise, and for people who ask for less motion, it shows one still moment.
 */
function playPosterStory(canvas, story) {
	var poster = canvas.closest('.proj-poster');
	var lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	var onScreen = false;
	var nextFrame = null; // null while the picture stands still
	var startedAt = null;

	function frame(now) {
		if (startedAt === null) startedAt = now;
		story.draw(((now - startedAt) / 1000) % story.seconds);
		nextFrame = window.requestAnimationFrame(frame);
	}

	/** Starts the story from its beginning, or brings it to rest. */
	function playOrRest() {
		var shouldPlay = onScreen && poster.classList.contains('is-front') && !lessMotion.matches;
		if (shouldPlay === (nextFrame !== null)) return;
		if (shouldPlay) {
			startedAt = null;
			nextFrame = window.requestAnimationFrame(frame);
		} else {
			window.cancelAnimationFrame(nextFrame);
			nextFrame = null;
			story.draw(story.still);
		}
	}

	story.draw(story.still);
	new IntersectionObserver(function (entries) {
		onScreen = entries[0].isIntersecting;
		playOrRest();
	}).observe(canvas);
	new MutationObserver(playOrRest).observe(poster, { attributes: true, attributeFilter: ['class'] });
	lessMotion.addEventListener('change', playOrRest);
}
