/* Clean section URLs: /mission, /things, /accomplishments, /resume, /recommendations.
   GitHub Pages has no server routing, so 404.html sends a direct visit to "/?s=<name>" and this script
   scrolls to that section and shows the clean URL again. */
(function () {
	var R = window.SiteRoutes;

	function go(id) {
		var link = document.querySelector('#nav a[href="#' + id + '"]');
		if (!link) return;
		window.__routeInstant = true;
		link.click();
		window.setTimeout(function () { window.__routeInstant = false; }, 100);
	}

	function route() {
		var id = R.sectionFromLocation(location.search, location.hash);
		if (!id) return;
		if (id === 'mission' && !location.search && !location.hash) return;
		go(id);
	}

	// Old-style links such as /#resume keep working and get the clean URL.
	window.addEventListener('hashchange', function () {
		var id = R.sectionFromLocation('', location.hash);
		if (id) history.replaceState(null, '', R.pathFor(id));
	});

	if (document.readyState === 'complete') route();
	else window.addEventListener('load', function () { window.setTimeout(route, 50); });
})();
