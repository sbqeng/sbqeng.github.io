/**
 * The picture on the "AI Quality Engineering Hub" poster: nine puzzle pieces drawn on a canvas.
 * They fly in from everywhere and click together into one picture.
 */
(function () {
	var canvas = document.querySelector('.proj-puzzle');
	if (!canvas) return;

	var brush = canvas.getContext('2d');
	var WIDTH = canvas.width, HEIGHT = canvas.height;
	var LOOP_SECONDS = 12; // as long as a poster stays in front (see projects.js)
	var STILL_SECOND = 7; // the moment shown when nothing moves: the finished puzzle
	var INK = '#14071f';
	var SIZE = 125;
	var PIECES = [
		['Evals', '#ff8f3a'], ['Tests', '#ffd23f'], ['Agents', '#2fd17a'],
		['Data', '#ff5fb0'], ['AI', '#8a7bff'], ['Safety', '#59e0ff'],
		['Prompts', '#ff4d5e'], ['CI', '#a5f7b8'], ['Docs', '#b9a7ff']
	];

	/** How far `time` is between `from` and `to`, from 0 to 1. */
	function progress(time, from, to) { return Math.max(0, Math.min(1, (time - from) / (to - from))); }
	/** A number from 0 to 1 that looks random but is the same every time. */
	function scatter(seed) { var value = Math.sin(seed * 91.7) * 43758.5; return value - Math.floor(value); }
	function between(from, to, value) { return from + (to - from) * value; }
	function paint(colour) {
		brush.fillStyle = colour;
		brush.fill();
		brush.lineWidth = 6;
		brush.strokeStyle = INK;
		brush.stroke();
	}
	function circle(x, y, radius, colour) {
		brush.beginPath();
		brush.arc(x, y, radius, 0, 7);
		paint(colour);
	}

	function drawSky(time) {
		var sky = brush.createLinearGradient(0, 0, 0, HEIGHT);
		sky.addColorStop(0, '#0d2f6e');
		sky.addColorStop(1, '#2f86d6');
		brush.fillStyle = sky;
		brush.fillRect(0, 0, WIDTH, HEIGHT);
		brush.fillStyle = '#fff';
		for (var star = 0; star < 30; star++) {
			brush.beginPath();
			brush.arc(scatter(star) * WIDTH, scatter(star + 3) * HEIGHT, (1 + scatter(star + 7) * 2) * (0.6 + 0.4 * Math.sin(time * 3 + star)), 0, 7);
			brush.fill();
		}
	}

	/** One piece on its way from a random place to its own one, turning as it comes. */
	function drawPiece(piece, index, time) {
		var moved = progress(time, 0.5 + index * 0.5, 1.7 + index * 0.5);
		moved = moved * moved * (3 - 2 * moved);
		var column = index % 3, row = Math.floor(index / 3), half = SIZE / 2;
		brush.save();
		brush.translate(
			between(scatter(index) * 700 - 50, 300 + (column - 1) * SIZE, moved),
			between(row === 0 ? -150 : HEIGHT, 265 + row * SIZE, moved));
		brush.rotate((1 - moved) * (scatter(index + 5) * 6 - 3));
		brush.beginPath();
		brush.roundRect(-half, -half, SIZE, SIZE, 12);
		paint(piece[1]);
		if (column < 2) circle(half, 0, 17, piece[1]); // the knobs that hold on to the next piece
		if (row < 2) circle(0, half, 17, piece[1]);
		brush.font = '900 24px "Arial Black", Arial, sans-serif';
		brush.textAlign = 'center';
		brush.textBaseline = 'middle';
		brush.fillStyle = INK;
		brush.fillText(piece[0], 0, 0);
		brush.restore();
	}

	function draw(time) {
		drawSky(time);
		// the last piece first, so that each knob lies on top of its neighbour
		for (var index = PIECES.length - 1; index >= 0; index--) drawPiece(PIECES[index], index, time);
		var dark = Math.max(progress(time, LOOP_SECONDS - 0.25, LOOP_SECONDS), 1 - progress(time, 0, 0.2)); // hides the jump back to the start
		if (dark > 0) {
			brush.fillStyle = 'rgba(20,6,30,' + dark + ')';
			brush.fillRect(0, 0, WIDTH, HEIGHT);
		}
	}

	playPosterStory(canvas, { seconds: LOOP_SECONDS, still: STILL_SECOND, draw: draw });
})();
