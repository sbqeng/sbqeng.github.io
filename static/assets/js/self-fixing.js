/**
 * The picture on the "AI Mobile Automation" poster, drawn on a canvas. A button in a phone app is
 * renamed, the test cannot find it, AI fixes the line of code, and the test passes.
 */
(function () {
	var canvas = document.querySelector('.proj-self-fixing');
	if (!canvas) return;

	var brush = canvas.getContext('2d');
	var WIDTH = canvas.width, HEIGHT = canvas.height;
	var LOOP_SECONDS = 12; // as long as a poster stays in front (see projects.js)
	var STILL_SECOND = 6.3; // the moment shown when nothing moves: the fixed line and the found button
	var INK = '#14071f', WHITE = '#e8edf7', RED = '#ff5468', YELLOW = '#ffd23f', GREEN = '#3dff9a';
	var MONO = '"Courier New", monospace', PLAIN = '"Arial Black", Arial, sans-serif';

	/** How far `time` is between `from` and `to`, from 0 to 1. */
	function progress(time, from, to) { return Math.max(0, Math.min(1, (time - from) / (to - from))); }
	/** A number from 0 to 1 that looks random but is the same every time. */
	function scatter(seed) { var value = Math.sin(seed * 91.7) * 43758.5; return value - Math.floor(value); }
	function box(x, y, width, height, corner, fill) {
		brush.beginPath();
		brush.roundRect(x, y, width, height, corner);
		brush.fillStyle = fill;
		brush.fill();
	}
	function edge(width, colour) {
		brush.lineWidth = width;
		brush.strokeStyle = colour;
		brush.stroke();
	}
	function circle(x, y, radius, colour) {
		brush.beginPath();
		brush.arc(x, y, radius, 0, 7);
		brush.fillStyle = colour;
		brush.fill();
	}
	function write(text, x, y, size, colour) {
		brush.font = '900 ' + size + 'px ' + PLAIN;
		brush.textAlign = 'center';
		brush.textBaseline = 'middle';
		brush.fillStyle = colour;
		brush.fillText(text, x, y);
	}
	/** A line in the terminal, glowing a little. */
	function code(text, x, y, size, colour) {
		brush.save();
		brush.font = '900 ' + size + 'px ' + MONO;
		brush.textAlign = 'left';
		brush.textBaseline = 'middle';
		brush.fillStyle = brush.shadowColor = colour;
		brush.shadowBlur = 8;
		brush.fillText(text, x, y);
		brush.restore();
	}

	/** What the terminal says at this moment, and in which colour. */
	function status(time) {
		var spinner = '|/-\\'[Math.floor(time * 10) % 4] + ' ';
		if (time < 2) return ['$ wdio run', WHITE];
		if (time < 3) return ['✗ pay button not found', RED];
		if (time < 4.6) return [spinner + 'AI is looking...', YELLOW];
		if (time < 6.4) return ['AI found it: Checkout', YELLOW];
		if (time < 7.4) return [spinner + 'rerun', WHITE];
		return ['✓ 1 passing', GREEN];
	}

	function drawTerminal(time) {
		box(30, 28, 540, 210, 16, '#0d0814');
		edge(3, '#b06bd8');
		['#ff5f56', '#ffbd2e', '#27c93f'].forEach(function (colour, index) { circle(54 + index * 24, 50, 8, colour); });
		code('run + repair', 130, 51, 19, '#8b96b3');
		var line = status(time);
		code(line[0], 55, 102, 26, line[1]);
		if (time > 4.6) {
			box(45, 130, 510, 40, 8, 'rgba(255,84,104,.28)');
			code("- $('~pay').click()", 59, 151, 23, RED);
		}
		if (time > 5.2) {
			var added = "+ $('~checkout').click()";
			box(45, 178, 510, 40, 8, 'rgba(61,255,154,.25)');
			code(added.slice(0, Math.round(added.length * progress(time, 5.2, 6.2))), 59, 199, 23, GREEN);
		}
	}

	/** A tick in a circle, growing as `grown` goes from 0 to 1. */
	function drawTick(x, y, grown) {
		brush.save();
		brush.translate(x, y);
		brush.scale(3 * grown, 3 * grown);
		circle(0, 0, 22, '#2fd17a');
		brush.beginPath();
		brush.moveTo(-10, 0);
		brush.lineTo(-3, 8);
		brush.lineTo(11, -8);
		brush.lineCap = brush.lineJoin = 'round';
		edge(6, '#fff');
		brush.restore();
	}

	/** The shop in the phone, drawn around the middle of its screen. The button "Pay" becomes "Checkout". */
	function drawApp(time) {
		if (time > 7.4) {
			box(-110, -200, 220, 400, 0, '#d7f6e3');
			drawTick(0, -30, progress(time, 7.4, 7.8));
			write('Paid!', 0, 80, 40, INK);
			return;
		}
		write('Your cart', 0, -150, 28, INK);
		[['Coffee', '3.50'], ['Cake', '4.00']].forEach(function (item, index) {
			box(-90, -115 + index * 62, 180, 50, 12, '#e8ecf6');
			write(item[0], -40, -89 + index * 62, 20, INK);
			write(item[1], 52, -89 + index * 62, 20, INK);
		});
		var renamed = time > 2, y = renamed ? 130 : 60;
		box(-85, y - 30, 170, 60, 30, renamed ? '#8a4fd8' : '#2b62d9');
		write(renamed ? 'Checkout' : 'Pay', 0, y + 2, 28, '#fff');
	}

	/** Where the test looks: at the old place, then searching, then on the new button. */
	function drawFinder(time) {
		if (time < 1 || time > 7.4) return;
		var found = time > 4.6, searching = time > 3 && !found;
		var x = searching ? Math.sin(time * 9) * 40 : 0;
		var y = found ? 130 : searching ? 40 + Math.cos(time * 7) * 100 : 60;
		brush.save();
		brush.setLineDash([14, 9]);
		brush.lineDashOffset = -time * 40;
		brush.beginPath();
		brush.rect(x - 100, y - 42, 200, 84);
		edge(7, found ? '#2fd17a' : time > 2 && !searching ? RED : YELLOW);
		brush.restore();
		if (time > 2 && time < 3) write('✗', 100, y - 45, 54, RED);
	}

	function drawPhone(time) {
		box(202, 250, 196, 345, 32, '#0d1220');
		edge(5, '#dfe6f5');
		box(212, 266, 176, 313, 18, '#fff');
		box(276, 255, 48, 6, 3, '#3a4357');
		brush.save();
		brush.translate(300, 422);
		brush.scale(0.8, 0.8);
		drawApp(time);
		drawFinder(time);
		brush.restore();
	}

	function drawConfetti(time) {
		if (time <= 8) return;
		for (var piece = 0; piece < 80; piece++) {
			var fallen = (time - 8) * (300 + scatter(piece) * 300);
			brush.save();
			brush.translate(scatter(piece + 1) * 620 - 10 + Math.sin(time * 3 + piece) * 14, -30 + fallen - scatter(piece + 2) * 260);
			brush.rotate(time * 6 + piece);
			box(-5, -9, 10, 18, 3, ['#ffd27a', '#8fdcff', '#ff8fd0', '#a5f7b8', '#fff'][piece % 5]);
			brush.restore();
		}
	}

	function draw(time) {
		var sky = brush.createLinearGradient(0, 0, 0, HEIGHT);
		sky.addColorStop(0, '#1b0b22');
		sky.addColorStop(1, '#31144a');
		box(0, 0, WIDTH, HEIGHT, 0, sky);
		drawTerminal(time);
		drawPhone(time);
		drawConfetti(time);
		var dark = Math.max(progress(time, LOOP_SECONDS - 0.25, LOOP_SECONDS), 1 - progress(time, 0, 0.2)); // hides the jump back to the start
		if (dark > 0) box(0, 0, WIDTH, HEIGHT, 0, 'rgba(20,6,30,' + dark + ')');
	}

	playPosterStory(canvas, { seconds: LOOP_SECONDS, still: STILL_SECOND, draw: draw });
})();
