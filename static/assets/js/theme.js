/* Theme switch: light by default; the choice is saved in the browser.
   Desktop: Light | Dark pill in the sidebar corner. Tablet/phone: sun/moon button in the top bar. */
(function () {
	var root = document.documentElement;
	var pillBtns = document.querySelectorAll('.theme-switch [data-theme-set]');
	var icon = null;

	function isDark() { return root.getAttribute('data-theme') === 'dark'; }

	function paint() {
		var dark = isDark();
		for (var i = 0; i < pillBtns.length; i++) {
			var on = (pillBtns[i].getAttribute('data-theme-set') === 'dark') === dark;
			pillBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
		}
		if (icon) {
			icon.innerHTML = dark ? SUN : MOON;
			icon.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
			icon.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
		}
	}

	function set(dark) {
		root.classList.add('theme-fade');
		if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
		try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (err) {}
		paint();
		window.setTimeout(function () { root.classList.remove('theme-fade'); }, 400);
	}

	var SUN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
	var MOON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

	for (var i = 0; i < pillBtns.length; i++) {
		pillBtns[i].addEventListener('click', function (e) { set(e.currentTarget.getAttribute('data-theme-set') === 'dark'); });
	}

	// Top bar button for tablets and phones (the sidebar is a slide-in panel there)
	var bar = document.getElementById('titleBar');
	if (bar) {
		icon = document.createElement('button');
		icon.type = 'button';
		icon.className = 'theme-icon';
		icon.addEventListener('click', function () { set(!isDark()); });
		bar.appendChild(icon);
	}
	paint();
})();
