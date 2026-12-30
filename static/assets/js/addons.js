/* Clean section URLs: /mission, /blog, /projects, /resume, /recommendations.
   GitHub Pages has no server routing, so 404.html sends a direct visit to "/?s=<name>" and this script
   scrolls to that section and shows the clean URL again. */
(function () {
	var routes = window.SiteRoutes;

	function go(id) {
		var link = document.querySelector('#nav a[href="#' + id + '"]');
		if (!link) return;
		window.__routeInstant = true;
		link.click();
		window.setTimeout(function () { window.__routeInstant = false; }, 100);
	}

	function route() {
		var id = routes.sectionFromLocation(location.search, location.hash);
		if (!id) return;
		go(id);
	}

	// Old-style links such as /#resume keep working and get the clean URL.
	window.addEventListener('hashchange', function () {
		var hashName = location.hash.slice(1);
		var id = routes.sectionFromLocation('', location.hash);
		if (!id) return;
		history.replaceState(null, '', routes.pathFor(id));
		// The browser scrolls by itself only when the hash is the exact name, not for an old name or capital letters.
		if (!document.getElementById(hashName)) go(id);
	});

	if (document.readyState === 'complete') route();
	else window.addEventListener('load', function () { window.setTimeout(route, 50); });
})();
