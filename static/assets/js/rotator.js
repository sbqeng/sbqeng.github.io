/**
 * Auto-rotating carousels (hero banner, Mission phrases, Projects, Recommendations) share this one helper.
 *
 * It owns the boring parts: wrapping the index, the timer, and pausing when the user hovers or
 * focuses, when the tab is hidden, when the carousel is off-screen, or when the visitor prefers
 * reduced motion. Each carousel only says how to draw one item.
 */
(function (root, factory) {
	var api = factory();
	if (typeof module === 'object' && module.exports) module.exports = api;
	else root.SiteRotator = api;
})(typeof self !== 'undefined' ? self : this, function () {
	/** Keeps an index inside 0..count-1, so "next after the last" is the first and "before the first" is the last. */
	function wrapIndex(index, count) {
		if (!count || count < 1) return 0;
		return ((index % count) + count) % count;
	}

	/**
	 * How far item `index` stands from the current one when all items form a circle: -1 is just before it, 1 just after.
	 * Of the two ways around, it takes the shorter one.
	 */
	function placeAround(index, current, count) {
		var steps = wrapIndex(index - current, count);
		return steps > count / 2 ? steps - count : steps;
	}

	/** 7 -> "07", 12 -> "12". */
	function padTwo(number) {
		return (number < 10 ? '0' : '') + number;
	}

	/**
	 * Starts a rotator.
	 *
	 * options.count      number of items
	 * options.delay      milliseconds each item stays visible
	 * options.area       element that pauses the rotation on hover and keyboard focus
	 * options.watch      element that must be on screen for the rotation to run
 * options.threshold  share of `watch` that must be visible (0 to 1, default 0 = any part)
	 * options.show(i)    draws item i
	 * options.onPlayState(isPlaying)  optional, called whenever the rotation pauses or resumes
	 *
	 * Returns { show(i), next(), previous(), current() }.
	 */
	function create(options) {
		var current = 0;
		var timer = null;
		var hovering = false;
		var focused = false;
		var onScreen = true;
		var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

		function canPlay() {
			return !reducedMotion && !hovering && !focused && onScreen && !document.hidden;
		}

		function schedule() {
			window.clearTimeout(timer);
			var playing = canPlay();
			if (options.onPlayState) options.onPlayState(playing);
			if (playing) timer = window.setTimeout(function () { show(current + 1); }, options.delay);
		}

		function show(index) {
			current = wrapIndex(index, options.count);
			options.show(current);
			schedule();
		}

		options.area.addEventListener('mouseenter', function () { hovering = true; schedule(); });
		options.area.addEventListener('mouseleave', function () { hovering = false; schedule(); });
		options.area.addEventListener('focusin', function (event) {
			focused = !!(event.target.matches && event.target.matches(':focus-visible'));
			schedule();
		});
		options.area.addEventListener('focusout', function () { focused = false; schedule(); });
		document.addEventListener('visibilitychange', schedule);
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (entries) {
				onScreen = entries[0].isIntersecting;
				schedule();
			}, { threshold: options.threshold || 0 }).observe(options.watch);
		}

		show(0);
		return {
			show: show,
			next: function () { show(current + 1); },
			previous: function () { show(current - 1); },
			current: function () { return current; }
		};
	}

	/** The left and right arrow keys and a swipe inside `area` move the carousel. */
	function connectControls(area, rotator) {
		var SWIPE_MIN_PX = 50;
		var swipeStart = null;

		area.addEventListener('keydown', function (event) {
			// Alt + arrow is the browser's own "back" and "forward".
			if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			if (event.key === 'ArrowLeft') { rotator.previous(); event.preventDefault(); }
			if (event.key === 'ArrowRight') { rotator.next(); event.preventDefault(); }
		});
		area.addEventListener('touchstart', function (event) { swipeStart = event.touches[0]; }, { passive: true });
		area.addEventListener('touchend', function (event) {
			if (!swipeStart) return;
			var sideways = event.changedTouches[0].clientX - swipeStart.clientX;
			var upOrDown = event.changedTouches[0].clientY - swipeStart.clientY;
			swipeStart = null;
			// A slanted scroll of the page is not a swipe.
			if (Math.abs(sideways) <= SWIPE_MIN_PX || Math.abs(sideways) <= Math.abs(upOrDown)) return;
			if (sideways < 0) rotator.next();
			else rotator.previous();
		});
	}

	return { wrapIndex: wrapIndex, placeAround: placeAround, connectControls: connectControls, padTwo: padTwo, create: create };
});
