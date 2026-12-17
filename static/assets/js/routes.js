/* Section routes shared by the site (addons.js), the 404 page and the unit tests. */
(function (root, factory) {
	var api = factory();
	if (typeof module === 'object' && module.exports) module.exports = api;
	else root.SiteRoutes = api;
})(typeof self !== 'undefined' ? self : this, function () {
	var SECTIONS = ['mission', 'things', 'accomplishments', 'resume', 'recommendations'];

	// "/resume", "/resume/", "/Resume" -> "resume". Anything else -> null.
	function sectionFromPath(pathname) {
		var name = String(pathname || '').replace(/^\/+|\/+$/g, '').toLowerCase();
		return knownSection(name);
	}

	// Percent codes such as "%72esume" mean "resume". Broken codes such as "%" give null instead of an error.
	function decode(text) {
		try { return decodeURIComponent(text); } catch (error) { return ''; }
	}

	function knownSection(id) {
		return SECTIONS.indexOf(id) === -1 ? null : id;
	}

	// "?s=resume" (set by 404.html) wins over "#resume". Anything unknown -> null.
	function sectionFromLocation(search, hash) {
		var match = /(?:^|[?&])s=([^&]*)/.exec(String(search || ''));
		var id = match ? decode(match[1]) : String(hash || '').replace(/^#/, '');
		return knownSection(id);
	}

	// "resume" -> "/resume". Names that are not sections -> null.
	function pathFor(id) {
		return knownSection(id) ? '/' + id : null;
	}

	return { SECTIONS: SECTIONS, sectionFromPath: sectionFromPath, sectionFromLocation: sectionFromLocation, pathFor: pathFor };
});
