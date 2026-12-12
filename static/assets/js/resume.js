// Online Resume: one panel open at a time (hover, click, tap or keyboard),
// and a short "test run" typed into the open panel's terminal.
(function () {
	var root = document.getElementById('resume');
	if (!root) return;
	var panels = root.querySelectorAll('.res-panel');
	if (!panels.length) return;
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
	var timers = [];

	function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

	function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
	function lineHtml(raw) {
		var text = esc(raw);
		var cls = raw.charAt(0) === '✓' ? 'ok' : '';
		if (raw.indexOf('==') === 0) return '<span class="sum">' + text + '</span>';
		return cls ? '<span class="' + cls + '">' + text + '</span>' : text;
	}

	function run(panel) {
		clearTimers();
		var term = panel.querySelector('.res-term');
		var lines = JSON.parse(term.getAttribute('data-lines'));
		var box = term.querySelector('.res-out');
		if (reduce) { box.innerHTML = lines.map(function (l) { return '<div class="ln">' + lineHtml(l) + '</div>'; }).join(''); return; }
		box.innerHTML = '';
		var i = 0;
		function nextLine() {
			if (i >= lines.length) { var c = document.createElement('div'); c.className = 'ln'; c.innerHTML = '<span class="caret"></span>'; box.appendChild(c); return; }
			var text = lines[i++], row = document.createElement('div'), pos = 0;
			row.className = 'ln';
			box.appendChild(row);
			var isCmd = text.charAt(0) === '$';
			(function type() {
				pos += isCmd ? 1 : 3;
				if (pos >= text.length) { row.innerHTML = lineHtml(text); timers.push(setTimeout(nextLine, isCmd ? 260 : 170)); return; }
				row.textContent = text.slice(0, pos);
				timers.push(setTimeout(type, isCmd ? 28 : 14));
			})();
		}
		timers.push(setTimeout(nextLine, 250));
	}

	function activate(panel) {
		if (panel.classList.contains('is-active')) return;
		for (var i = 0; i < panels.length; i++) {
			var on = panels[i] === panel;
			panels[i].classList.toggle('is-active', on);
			panels[i].setAttribute('aria-expanded', on ? 'true' : 'false');
		}
		run(panel);
	}

	for (var i = 0; i < panels.length; i++) {
		(function (p) {
			if (canHover) p.addEventListener('mouseenter', function () { activate(p); });
			p.addEventListener('click', function () { activate(p); });
			p.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' || e.key === ' ') { activate(p); e.preventDefault(); }
			});
		})(panels[i]);
	}

	// Run the first terminal when the section scrolls into view
	var first = root.querySelector('.res-panel.is-active') || panels[0];
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (entries) {
			if (entries[0].isIntersecting) { run(root.querySelector('.res-panel.is-active') || first); io.disconnect(); }
		}, { threshold: 0.35 });
		io.observe(root.querySelector('.res-panels'));
	} else {
		run(first);
	}
})();
