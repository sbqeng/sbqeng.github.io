/* Section routes shared by the site (addons.js), the 404 page and the unit tests. */
(function (root, factory) {
	var api = factory();
	if (typeof module === 'object' && module.exports) module.exports = api;
	else root.SiteRoutes = api;
})(typeof self !== 'undefined' ? self : this, function () {
	var SECTIONS = ['mission', 'blog', 'accomplishments', 'resume', 'recommendations'];

	// Percent codes such as "%72esume" mean "resume". Broken codes such as "%" give "" instead of an error.
	function decode(text) {
		try { return decodeURIComponent(text); } catch (error) { return ''; }
	}

	// One shared step for every input: decode percent codes, ignore letter case.
	function knownSection(name) {
		var id = decode(String(name)).toLowerCase();
		if (id === 'things') id = 'blog'; // the section's old name: links shared earlier keep working
		return SECTIONS.indexOf(id) === -1 ? null : id;
	}

	// "/resume", "/resume/", "/Resume" -> "resume". Anything else -> null.
	function sectionFromPath(pathname) {
		return knownSection(String(pathname || '').replace(/^\/+|\/+$/g, ''));
	}

	// "?s=resume" (set by 404.html) wins over "#resume". Anything unknown -> null.
	function sectionFromLocation(search, hash) {
		var match = /(?:^|[?&])s=([^&]*)/.exec(String(search || ''));
		return knownSection(match ? match[1] : String(hash || '').replace(/^#/, ''));
	}

	// "resume" -> "/resume". Names that are not sections -> null.
	function pathFor(id) {
		var section = knownSection(id);
		return section ? '/' + section : null;
	}

	return { SECTIONS: SECTIONS, sectionFromPath: sectionFromPath, sectionFromLocation: sectionFromLocation, pathFor: pathFor };
});
