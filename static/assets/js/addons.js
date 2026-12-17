/* Clean section URLs: /mission, /things, /accomplishments, /resume, /recommendations.
   GitHub Pages has no server routing, so 404.html sends a direct visit to "/?s=<name>" and this script
   scrolls to that section and shows the clean URL again. */
(function () {
	var SECTIONS = ['mission', 'things', 'accomplishments', 'resume', 'recommendations'];

	function go(id) {
		var link = document.querySelector('#nav a[href="#' + id + '"]');
		if (!link) return;
		window.__routeInstant = true;
		link.click();
		window.setTimeout(function () { window.__routeInstant = false; }, 100);
	}

	function route() {
		var q = new URLSearchParams(location.search).get('s');
		var id = q || location.hash.slice(1);
		if (SECTIONS.indexOf(id) === -1) return;
		if (id === 'mission' && !q && !location.hash) return;
		go(id);
	}

	// Old-style links such as /#resume keep working and get the clean URL.
	window.addEventListener('hashchange', function () {
		var id = location.hash.slice(1);
		if (SECTIONS.indexOf(id) !== -1) history.replaceState(null, '', '/' + id);
	});

	if (document.readyState === 'complete') route();
	else window.addEventListener('load', function () { window.setTimeout(route, 50); });
})();
