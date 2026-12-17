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
		return SECTIONS.indexOf(name) === -1 ? null : name;
	}

	// "?s=resume" (set by 404.html) wins over "#resume". Anything unknown -> null.
	function sectionFromLocation(search, hash) {
		var m = /(?:^|[?&])s=([^&]*)/.exec(String(search || ''));
		var id = m ? decodeURIComponent(m[1]) : String(hash || '').replace(/^#/, '');
		return SECTIONS.indexOf(id) === -1 ? null : id;
	}

	function pathFor(id) { return '/' + id; }

	return { SECTIONS: SECTIONS, sectionFromPath: sectionFromPath, sectionFromLocation: sectionFromLocation, pathFor: pathFor };
});
