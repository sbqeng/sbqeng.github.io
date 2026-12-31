/**
 * The picture on the "HypeScore" poster: a small arcade game drawn on a canvas. Announced promises
 * fall from the sky, and the FACT ship shoots them down one by one.
 */
(function () {
	var canvas = document.querySelector('.proj-arcade');
	if (!canvas) return;

	var brush = canvas.getContext('2d');
	var WIDTH = canvas.width, HEIGHT = canvas.height;
	var LOOP_SECONDS = 12; // as long as a poster stays in front (see projects.js)
	var STILL_SECOND = 2.9; // the moment shown when nothing moves: a sky full of promises
	var COLOURS = ['#ff4fc3', '#38e8ff', '#ffd23f', '#a5f7b8', '#ff8f3a'];
	var COLUMNS = [160, 440, 300];
	var FALL_SECONDS = 2;
	var PROMISES = [
		['SELF-DRIVING', 'NEXT YEAR'], ['HUMANS ON', 'MARS BY 2024'], ['AI WRITES', 'ALL THE CODE'],
		['DRONES WILL', 'BRING PARCELS'], ['A MILLION', 'ROBOTAXIS'], ['NO MORE', 'RADIOLOGISTS'],
		['A ROBOT IN', 'EVERY HOME'], ['AGI IS', 'ALMOST HERE'], ['AI WILL CURE', 'ALL DISEASES'],
		['WE WILL WORK', 'IN THE METAVERSE'], ['FLYING TAXIS', 'IN EVERY CITY'], ['CRYPTO WILL', 'REPLACE MONEY']
	].map(function (words, index) {
		var born = index * 0.55; // a new one before the last one is gone
		return { words: words, x: COLUMNS[index % 3], colour: COLOURS[index % 5], born: born, hit: born + FALL_SECONDS };
	});

	/** How far `time` is between `from` and `to`, from 0 to 1. */
	function progress(time, from, to) { return Math.max(0, Math.min(1, (time - from) / (to - from))); }
	/** A number from 0 to 1 that looks random but is the same every time. */
	function scatter(seed) { var value = Math.sin(seed * 91.7) * 43758.5; return value - Math.floor(value); }
	function square(x, y, width, height, colour) {
		brush.fillStyle = colour;
		brush.fillRect(x, y, width, height);
	}
	function glowing(colour, draw) {
		brush.save();
		brush.shadowColor = colour;
		brush.shadowBlur = 18;
		draw();
		brush.restore();
	}
	function write(text, x, y, size, colour) {
		brush.font = '900 ' + size + 'px "Courier New", monospace';
		brush.textAlign = 'center';
		brush.textBaseline = 'middle';
		brush.fillStyle = colour;
		brush.fillText(text, x, y);
	}

	function drawSpace(time) {
		var sky = brush.createLinearGradient(0, 0, 0, HEIGHT);
		sky.addColorStop(0, '#05010f');
		sky.addColorStop(0.5, '#12043a');
		sky.addColorStop(1, '#05010f');
		square(0, 0, WIDTH, HEIGHT, sky);
		for (var star = 0; star < 70; star++) {
			square(scatter(star) * WIDTH, (scatter(star + 2) * HEIGHT + time * (40 + scatter(star) * 80)) % HEIGHT, 4, 4, '#7a7ad0');
		}
	}

	/** The height of a falling promise. It starts under the ribbon of the poster. */
	function heightOf(promise, time) { return 190 + progress(time, promise.born, promise.hit) * 260; }

	function drawPromise(promise, time) {
		var x = promise.x, y = heightOf(promise, time);
		glowing(promise.colour, function () { square(x - 128, y - 36, 256, 72, promise.colour); });
		square(x - 121, y - 29, 242, 58, '#12043a');
		write(promise.words[0], x, y - 12, 24, '#fff');
		write(promise.words[1], x, y + 14, 24, promise.colour);
	}

	/** The promise bursts into pieces and leaves the verdict. */
	function drawBurst(promise, time) {
		var age = progress(time, promise.hit, promise.hit + 0.5);
		if (age >= 1) return;
		var y = heightOf(promise, promise.hit), size = 14 * (1 - age);
		for (var piece = 0; piece < 18; piece++) {
			square(promise.x + Math.cos(piece * 0.35) * age * 150, y + Math.sin(piece * 0.35) * age * 110, size, size, promise.colour);
		}
		brush.save();
		brush.globalAlpha = 1 - age;
		write('NOT YET', promise.x, y - age * 30, 30, '#ff4d6d');
		brush.restore();
	}

	/** The ship slides under each promise in turn. */
	function shipAt(time) {
		var x = 300, last = 0;
		PROMISES.forEach(function (promise) {
			var moved = progress(time, last, promise.hit - 0.3);
			x += (promise.x - x) * moved * moved * (3 - 2 * moved);
			last = promise.hit;
		});
		return x;
	}

	function drawShip(time) {
		var x = shipAt(time);
		[[-10, 0, 20, 20], [-30, 20, 60, 20], [-60, 40, 120, 30], [-60, 70, 24, 16], [36, 70, 24, 16]].forEach(function (part) {
			square(x + part[0], 540 + part[1], part[2], part[3], '#3dff9a');
		});
		write('FACT', x, 596, 22, '#14071f');
	}

	function drawShot(promise, time) {
		var flown = progress(time, promise.hit - 0.25, promise.hit);
		var y = 540 + (heightOf(promise, promise.hit) + 36 - 540) * flown;
		glowing('#fff', function () { square(promise.x - 5, y, 10, 34, '#fff'); });
	}

	function drawScore(checked) {
		write('SCORE ' + String(checked * 100).padStart(4, '0'), 140, 40, 30, '#fff');
		write('CHECKED ' + checked + '/' + PROMISES.length, 140, 78, 26, '#ff4d6d');
	}

	function drawEnd(time) {
		square(60, 220, 480, 240, '#000');
		square(70, 230, 460, 220, '#12043a');
		write('FACTS WIN', 300, 295, 64, '#ffd23f');
		write(PROMISES.length + ' PROMISES CHECKED', 300, 365, 30, '#fff');
		write('HYPE: GAME OVER', 300, 410, 30, Math.sin(time * 8) > 0 ? '#fff' : '#ff4d6d');
	}

	function draw(time) {
		var checked = 0;
		drawSpace(time);
		PROMISES.forEach(function (promise) {
			if (time >= promise.hit) {
				checked++;
				drawBurst(promise, time);
			} else if (time > promise.born) {
				drawPromise(promise, time);
				if (time > promise.hit - 0.25) drawShot(promise, time);
			}
		});
		drawShip(time);
		drawScore(checked);
		if (time > 8.3) drawEnd(time);

		var dark = Math.max(progress(time, LOOP_SECONDS - 0.25, LOOP_SECONDS), 1 - progress(time, 0, 0.2)); // hides the jump back to the start
		if (dark > 0) square(0, 0, WIDTH, HEIGHT, 'rgba(20,6,30,' + dark + ')');
	}

	playPosterStory(canvas, { seconds: LOOP_SECONDS, still: STILL_SECOND, draw: draw });
})();
