/* The round "Back to top" button on the home page. It appears once the visitor is more than one screen down. */
(function (root, factory) {
	var api = factory();
	if (typeof module === 'object' && module.exports) module.exports = api;
	else api.start(root);
})(typeof self !== 'undefined' ? self : this, function () {
	// The first screen does not need the button: the top is still in sight.
	function shouldShow(scrolledDown, windowHeight) {
		return windowHeight > 0 && scrolledDown > windowHeight;
	}

	function start(window) {
		var button = window.document.getElementById('top-button');
		if (!button) return;

		function update() {
			button.classList.toggle('top-button-on', shouldShow(window.pageYOffset, window.innerHeight));
		}

		function goToTop() {
			var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			window.jQuery('html, body').stop().animate({ scrollTop: 0 }, calm ? 0 : 900, 'swing');
			// Without this the address would still say /resume, and a reload would jump back down.
			window.history.replaceState(null, '', '/');
		}

		button.addEventListener('click', goToTop);
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		update();
	}

	return { shouldShow: shouldShow, start: start };
});
