/* Theme switch: light by default; the choice is saved in the browser. */
(function () {
	var root = document.documentElement;
	var btn = document.getElementById('theme-toggle');
	if (!btn) return;

	function isDark() { return root.getAttribute('data-theme') === 'dark'; }
	function paint() {
		var dark = isDark();
		btn.classList.toggle('fa-moon', !dark);
		btn.classList.toggle('fa-sun', dark);
		btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
		btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
		btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
		var label = btn.querySelector('.label');
		if (label) label.textContent = dark ? 'Light theme' : 'Dark theme';
	}
	paint();

	btn.addEventListener('click', function (e) {
		e.preventDefault();
		root.classList.add('theme-fade');
		if (isDark()) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
		try { localStorage.setItem('theme', isDark() ? 'dark' : 'light'); } catch (err) {}
		paint();
		window.setTimeout(function () { root.classList.remove('theme-fade'); }, 400);
	});
})();
