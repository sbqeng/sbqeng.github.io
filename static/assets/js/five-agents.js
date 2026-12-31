/**
 * The picture on the "Five Agents" poster: a ten-second story drawn on a canvas.
 * A giant bug appears; four agents plan, write, debug and check it away, and the boss (the orchestrator,
 * ordinary code) points at whoever has the turn. It moves only while its poster is in front.
 */
(function () {
	var canvas = document.querySelector('.proj-agents');
	if (!canvas) return;

	var brush = canvas.getContext('2d');
	var WIDTH = canvas.width, HEIGHT = canvas.height;
	var LOOP_SECONDS = 12; // as long as a poster stays in front (see projects.js)
	var STILL_SECOND = 3; // the moment shown when nothing moves: the bug and the whole team
	var INK = '#1b0b26';
	var TURNS = [3.3, 4.45, 5.6, 6.75]; // the second at which each agent starts
	var BUG_GONE = 7.95;
	var BUG_HEIGHT = 235;
	var AGENTS = [
		{ name: 'PLAN', title: '1. PLAN IT', x: 68, y: 505, size: 0.86, light: '#ffd27a', dark: '#d9731d', tool: drawMap },
		{ name: 'WRITE', title: '2. WRITE IT', x: 180, y: 532, size: 0.94, light: '#8fdcff', dark: '#1673c9', tool: drawPencil },
		{ name: 'DEBUG', title: '3. DEBUG IT', x: 420, y: 532, size: 0.94, light: '#ffa6e6', dark: '#c02697', tool: drawMagnifier },
		{ name: 'CHECK', title: '4. CHECK IT', x: 532, y: 505, size: 0.86, light: '#a5f7b8', dark: '#168f4c', tool: drawShield }
	];

	/* ---------- small helpers ---------- */

	/** How far `time` is between `from` and `to`, from 0 to 1. */
	function progress(time, from, to) { return Math.max(0, Math.min(1, (time - from) / (to - from))); }
	function smooth(value) { return value * value * (3 - 2 * value); }
	/** Goes a little past 1 and comes back, so that things pop in. */
	function overshoot(value) { return 1 + 2.7 * Math.pow(value - 1, 3) + 1.7 * Math.pow(value - 1, 2); }
	function between(from, to, value) { return from + (to - from) * value; }
	/** A number from 0 to 1 that looks random but is the same every time. */
	function scatter(seed) { var value = Math.sin(seed * 91.7) * 43758.5; return value - Math.floor(value); }

	function vertical(top, bottom, colours) {
		var fill = brush.createLinearGradient(0, top, 0, bottom);
		colours.forEach(function (colour, index) { fill.addColorStop(index / (colours.length - 1), colour); });
		return fill;
	}
	function glow(x, y, radius, inside, outside) {
		var fill = brush.createRadialGradient(x, y, 0, x, y, radius);
		fill.addColorStop(0, inside);
		fill.addColorStop(1, outside);
		return fill;
	}
	function circle(x, y, radius, fill) {
		brush.beginPath();
		brush.arc(x, y, Math.max(0, radius), 0, 7);
		brush.fillStyle = fill;
		brush.fill();
	}
	/** Draws the dark edge around the shape that was drawn last. */
	function outline(width) {
		brush.lineWidth = width;
		brush.strokeStyle = INK;
		brush.stroke();
	}
	function box(x, y, width, height, corner, fill, edge) {
		brush.beginPath();
		brush.roundRect(x, y, width, height, corner);
		brush.fillStyle = fill;
		brush.fill();
		if (edge) outline(edge);
	}
	function line(points, colour, width) {
		brush.beginPath();
		points.forEach(function (point, index) {
			if (index) brush.lineTo(point[0], point[1]);
			else brush.moveTo(point[0], point[1]);
		});
		brush.strokeStyle = colour;
		brush.lineWidth = width;
		brush.lineCap = brush.lineJoin = 'round';
		brush.stroke();
	}
	/** A line with a dark edge, for arms and legs. */
	function limb(points, colour, width) {
		line(points, INK, width + 10);
		line(points, colour, width);
	}
	function write(text, x, y, size, colour) {
		brush.font = '900 ' + size + 'px "Arial Black", Arial, sans-serif';
		brush.textAlign = 'center';
		brush.textBaseline = 'middle';
		brush.fillStyle = colour;
		brush.fillText(text, x, y);
	}
	/** Big letters with a thick edge, for what happens now. */
	function shout(text, x, y, size, colour, scale, tilt) {
		brush.save();
		brush.translate(x, y);
		brush.rotate(tilt || 0);
		brush.scale(scale, scale);
		brush.font = '900 ' + size + 'px "Arial Black", Arial, sans-serif';
		brush.lineJoin = 'round';
		brush.lineWidth = size * 0.24;
		brush.strokeStyle = INK;
		brush.textAlign = 'center';
		brush.textBaseline = 'middle';
		brush.strokeText(text, 0, 0);
		write(text, 0, 0, size, colour);
		brush.restore();
	}
	function nameTag(text, y, fill) {
		box(-52, y - 17, 104, 34, 17, fill, 4);
		write(text, 0, y + 1, 19, INK);
	}

	/* ---------- the sunset ---------- */

	function drawSky(time) {
		var calm = time > 7.6;
		brush.fillStyle = vertical(0, 520, calm ? ['#3a1b6b', '#c0458a', '#ffb45e'] : ['#1c0a33', '#7a1f55', '#ff7a3d']);
		brush.fillRect(-20, -20, WIDTH + 40, HEIGHT + 40);
		circle(300, 330, 290, glow(300, 330, 290, 'rgba(255,200,90,.75)', 'rgba(255,120,60,0)'));
		brush.save();
		brush.translate(300, 330);
		brush.rotate(time * 0.08);
		for (var ray = 0; ray < 16; ray++) {
			brush.rotate(Math.PI / 8);
			brush.beginPath();
			brush.moveTo(0, 0);
			brush.lineTo(620, -38);
			brush.lineTo(620, 38);
			brush.fillStyle = 'rgba(255,220,140,.08)';
			brush.fill();
		}
		brush.restore();
		circle(300, 330, 168, vertical(160, 500, ['#fff3b0', '#ffb13d']));
	}

	function drawDunes() {
		[[470, '#b9542b', '#7c2a25'], [530, '#8a3424', '#4c1726'], [610, '#4f1a2a', '#22091c']].forEach(function (dune, index) {
			var top = dune[0];
			brush.beginPath();
			brush.moveTo(-20, top + 20);
			brush.bezierCurveTo(150, top - 45 + index * 14, 300, top + 40, 620, top - 20);
			brush.lineTo(620, 800);
			brush.lineTo(-20, 800);
			brush.fillStyle = vertical(top - 30, top + 160, [dune[1], dune[2]]);
			brush.fill();
		});
	}

	/* ---------- the bug ---------- */

	function drawBugLegs(time) {
		[-1, 1].forEach(function (side) {
			for (var leg = 0; leg < 3; leg++) {
				var wave = Math.sin(time * 7 + leg * 2 + side) * 12;
				var knee = [side * (180 + leg * 8), -55 + leg * 55 + wave];
				limb([[side * 90, -20 + leg * 34], knee, [side * (225 - leg * 10), 10 + leg * 62 - wave]], '#a80f3a', 18);
			}
			var tip = side * (112 + Math.sin(time * 5) * 9);
			line([[side * 40, -100], [side * 72, -165], [tip, -178]], INK, 13);
			circle(tip, -178, 17, '#ff3d55');
		});
	}

	function drawBugEyes(dizzy) {
		[-1, 1].forEach(function (side) {
			circle(side * 52, -28, 39, '#fff');
			outline(7);
			if (dizzy) {
				line([[side * 52 - 17, -45], [side * 52 + 17, -11]], INK, 9);
				line([[side * 52 - 17, -11], [side * 52 + 17, -45]], INK, 9);
				return;
			}
			circle(side * 46, -24, 16, INK);
			circle(side * 40, -32, 5, '#fff');
			line([[side * 100, -92], [side * 18, -52]], INK, 17);
		});
	}

	function drawBugMouth(dizzy) {
		brush.beginPath();
		brush.moveTo(-72, 40);
		brush.quadraticCurveTo(0, dizzy ? 90 : 128, 72, 40);
		brush.quadraticCurveTo(0, 56, -72, 40);
		brush.fillStyle = INK;
		brush.fill();
		for (var tooth = -2; tooth <= 2; tooth++) {
			brush.beginPath();
			brush.moveTo(tooth * 24 - 10, 47);
			brush.lineTo(tooth * 24, 68);
			brush.lineTo(tooth * 24 + 10, 47);
			brush.fillStyle = '#fff';
			brush.fill();
		}
	}

	function drawBug(x, y, size, time, dizzy) {
		brush.save();
		brush.translate(x, y);
		brush.scale(size, size);
		drawBugLegs(time);
		brush.beginPath();
		brush.ellipse(0, 0, 150, 125, 0, 0, 7);
		brush.fillStyle = glow(-45, -55, 240, '#ff6b6b', '#7d0630');
		brush.fill();
		outline(10);
		[[-105, 30, 18], [100, 45, 22], [-70, -80, 12], [88, -68, 15]].forEach(function (spot) {
			circle(spot[0], spot[1], spot[2], 'rgba(60,0,30,.45)');
		});
		drawBugEyes(dizzy);
		drawBugMouth(dizzy);
		brush.restore();
	}

	/* ---------- the agents and the boss ---------- */

	function drawMap() {
		box(-28, -20, 56, 42, 5, '#fff6dc', 5);
		line([[-17, 10], [-5, -6], [6, 6], [17, -10]], '#e0334a', 5);
	}
	function drawPencil() {
		brush.save();
		brush.rotate(0.75);
		box(-10, -44, 20, 68, 4, '#ffd23f', 5);
		brush.beginPath();
		brush.moveTo(-10, 24);
		brush.lineTo(0, 46);
		brush.lineTo(10, 24);
		brush.fillStyle = '#fff1d0';
		brush.fill();
		brush.stroke();
		circle(0, 42, 4, INK);
		brush.restore();
	}
	function drawMagnifier() {
		limb([[10, 10], [34, 38]], '#c58b4a', 8);
		circle(-4, -6, 27, 'rgba(200,245,255,.85)');
		outline(8);
		circle(-4, -6, 8, '#e0334a');
		line([[-18, -16], [10, 4]], '#e0334a', 3);
		line([[-18, 4], [10, -16]], '#e0334a', 3);
	}
	function drawShield() {
		brush.beginPath();
		brush.moveTo(-30, -26);
		brush.lineTo(0, -36);
		brush.lineTo(30, -26);
		brush.quadraticCurveTo(28, 24, 0, 38);
		brush.quadraticCurveTo(-28, 24, -30, -26);
		brush.fillStyle = vertical(-36, 38, ['#6ff09a', '#168f4c']);
		brush.fill();
		outline(6);
		line([[-13, 0], [-3, 11], [15, -12]], '#fff', 9);
	}

	function drawShadow(width) {
		brush.beginPath();
		brush.ellipse(0, 74, width, 13, 0, 0, 7);
		brush.fillStyle = 'rgba(20,0,20,.45)';
		brush.fill();
	}

	function drawAgentBody(agent, index, time) {
		[-1, 1].forEach(function (side) {
			var step = time < 1.8 ? Math.sin(time * 8 + index + (side > 0 ? 3.14 : 0)) * 9 : 0; // they walk in
			box(side * 20 - 12, 34 + step * 0.4, 24, 36 - step * 0.4, 10, agent.dark, 5);
			box(side * 22 - 17, 62, 34, 15, 8, INK);
		});
		brush.beginPath(); // the cape
		brush.moveTo(-18, -24);
		brush.quadraticCurveTo(-72 - Math.sin(time * 6 + index) * 8, 14, -52 - Math.sin(time * 5) * 12, 58);
		brush.lineTo(22, 40);
		brush.fillStyle = INK;
		brush.fill();
		var shade = vertical(-90, 70, [agent.light, agent.dark]);
		box(-38, -26, 76, 68, 22, shade, 6);
		circle(0, 8, 12, '#fff');
		circle(0, 8, 6, agent.dark);
		box(-46, -108, 92, 78, 30, shade, 6);
		line([[0, -108], [0, -128]], INK, 7);
		circle(0, -134, 10, Math.sin(time * 9 + index) > 0 ? '#fff' : agent.light);
		outline(4);
	}

	/** `mood` is 'happy', 'scared' or 'brave'. */
	function drawAgentFace(index, time, mood) {
		box(-35, -94, 70, 46, 19, INK);
		[-1, 1].forEach(function (side) {
			if (mood === 'happy') {
				brush.beginPath();
				brush.arc(side * 15, -68, 9, Math.PI, 0);
				brush.lineWidth = 6;
				brush.strokeStyle = '#fff';
				brush.stroke();
				return;
			}
			var blinking = Math.sin(time * 2.1 + index) > 0.96;
			circle(side * 15, -71, mood === 'scared' ? 11 : blinking ? 2 : 8, '#fff');
			if (mood === 'brave') line([[side * 27, -88], [side * 7, -81]], '#fff', 4);
		});
		box(-22, -98, 26, 7, 4, 'rgba(255,255,255,.55)');
	}

	function moodAt(time) {
		if (time > 8.2) return 'happy';
		return time > 2 && time < 3.2 ? 'scared' : 'brave';
	}

	/** One agent: it walks in, does its job (`effort` goes from 0 to 1 and back), and cheers at the end. */
	function drawAgent(agent, index, time) {
		var entered = smooth(progress(time, index * 0.08, 1.6 + index * 0.08));
		var effort = Math.sin(progress(time, TURNS[index], TURNS[index] + 1) * Math.PI);
		var mood = moodAt(time);
		var x = between(300 + (agent.x - 300) * 0.35, agent.x, entered);
		var y = between(500, agent.y, entered);
		var size = agent.size * between(0.35, 1, entered);
		var bob = time < 1.8 ? Math.abs(Math.sin(time * 8 + index)) * -10 : Math.sin(time * 3 + index * 1.7) * 3;
		var jump = mood === 'happy' ? Math.abs(Math.sin(time * 7 + index)) * -34 : -effort * 46;
		var shiver = mood === 'scared' ? Math.sin(time * 45 + index) * 3 : 0;
		var wave = mood === 'happy' ? -62 : -effort * 40;

		brush.save();
		brush.translate(x, y);
		brush.scale(size, size);
		drawShadow(56);
		brush.translate(shiver, bob + jump);
		drawAgentBody(agent, index, time);
		drawAgentFace(index, time, mood);
		limb([[-36, -8], [-58, 14 + wave]], agent.dark, 12);
		limb([[36, -8], [50, 18 - effort * 40]], agent.dark, 12);
		brush.translate(52, 14 - effort * 46);
		brush.scale(1 + effort * 0.45, 1 + effort * 0.45);
		brush.rotate(-effort * 0.3);
		agent.tool();
		brush.restore();

		brush.save();
		brush.translate(x, y);
		nameTag(agent.name, 96 * size, effort > 0.05 ? agent.light : '#fff');
		brush.restore();
	}

	/** The boss's baton and both arms. It points at the agent whose turn it is. */
	function drawBaton(time, y) {
		var turn = TURNS.findIndex(function (start) { return time > start && time < start + 1.15; });
		var aim = turn < 0 ? -0.9 + Math.sin(time * 5) * 0.35 : Math.atan2(AGENTS[turn].y - 80 - y, AGENTS[turn].x - 300);
		var hand = [Math.cos(aim) * 62, -4 + Math.sin(aim) * 46];
		var tip = [hand[0] + Math.cos(aim) * 48, hand[1] + Math.sin(aim) * 48];
		var side = Math.sign(hand[0]);
		limb([[side * 36, -10], hand], '#a9a3c4', 12);
		line([hand, tip], INK, 11);
		line([hand, tip], '#fff', 5);
		circle(tip[0], tip[1], 7, turn < 0 ? '#fff' : AGENTS[turn].light);
		limb([[-side * 36, -10], [-side * 58, 20]], '#a9a3c4', 12);
	}

	/** The orchestrator: the fifth one, in the middle. */
	function drawBoss(time) {
		var entered = smooth(progress(time, 0.1, 1.7));
		var cheering = time > 8.2;
		var y = between(470, 540, entered) + (cheering ? Math.abs(Math.sin(time * 7)) * -30 : Math.sin(time * 3) * 3);
		var size = between(0.35, 1.04, entered);
		brush.save();
		brush.translate(300, y);
		brush.scale(size, size);
		drawShadow(60);
		var shade = vertical(-90, 70, ['#ffffff', '#a9a3c4']);
		[-1, 1].forEach(function (side) {
			box(side * 20 - 12, 34, 24, 36, 10, '#6d678c', 5);
			box(side * 22 - 17, 62, 34, 15, 8, INK);
		});
		box(-40, -28, 80, 72, 20, shade, 6);
		line([[-14, -26], [0, -6], [14, -26]], INK, 5);
		box(-9, -10, 18, 9, 4, '#e0334a', 3);
		box(-46, -108, 92, 78, 16, shade, 6);
		box(-35, -92, 70, 42, 10, INK);
		write(cheering ? '^_^' : '{ }', 0, -70, 30, '#7dffa3');
		box(-34, -128, 68, 22, 6, '#ffd23f', 5); // the cap
		line([[-46, -106], [46, -106]], INK, 9);
		drawBaton(time, y);
		brush.restore();

		brush.save();
		brush.translate(300, y);
		nameTag('BOSS', 108, '#ffd23f');
		brush.restore();
	}

	/* ---------- what each agent does to the bug ---------- */

	/** PLAN: a target locks on. */
	function drawTarget(time, x) {
		var closing = progress(time, TURNS[0] + 0.15, TURNS[0] + 0.6);
		if (!closing || time >= BUG_GONE) return;
		var radius = between(330, 95, overshoot(closing));
		brush.save();
		brush.translate(x, BUG_HEIGHT);
		brush.rotate(time * 1.5);
		brush.strokeStyle = AGENTS[0].light;
		brush.lineWidth = 9;
		brush.setLineDash([42, 22]);
		brush.beginPath();
		brush.arc(0, 0, radius, 0, 7);
		brush.stroke();
		brush.setLineDash([]);
		for (var mark = 0; mark < 4; mark++) {
			brush.rotate(Math.PI / 2);
			line([[radius - 24, 0], [radius + 30, 0]], AGENTS[0].light, 9);
		}
		brush.restore();
	}
	/** WRITE: lines of test code fly into it. */
	function drawCode(time, x) {
		['test()', 'click()', 'expect()', '{ }', 'await'].forEach(function (word, index) {
			var flight = progress(time, TURNS[1] + index * 0.09, TURNS[1] + 0.55 + index * 0.09);
			if (flight <= 0 || flight >= 1) return;
			var toX = x + (scatter(index) - 0.5) * 130, toY = BUG_HEIGHT + (scatter(index + 9) - 0.5) * 110;
			shout(word, between(180, toX, flight), between(470, toY, flight) - Math.sin(flight * 3.14) * 60,
				30, AGENTS[1].light, 0.8 + flight * 0.4, scatter(index + 3) - 0.5);
		});
	}
	/** DEBUG: a net drops over it. */
	function drawNet(time, x, bugSize) {
		var thrown = progress(time, TURNS[2] + 0.1, TURNS[2] + 0.6);
		if (!thrown || time >= BUG_GONE) return;
		var scale = between(0.15, 1.05, smooth(thrown)) * (bugSize + 0.05);
		brush.save();
		brush.translate(between(420, x, smooth(thrown)), between(500, BUG_HEIGHT, smooth(thrown)) - Math.sin(thrown * 3.14) * 90);
		brush.scale(scale, scale);
		brush.beginPath();
		brush.ellipse(0, 0, 185, 158, 0, 0, 7);
		brush.clip();
		for (var strand = -360; strand <= 360; strand += 58) {
			line([[strand - 200, -200], [strand + 200, 200]], AGENTS[2].light, 6);
			line([[strand + 200, -200], [strand - 200, 200]], AGENTS[2].light, 6);
		}
		brush.restore();
	}
	/** CHECK: a giant tick slams down. */
	function drawTick(time, x) {
		var fall = progress(time, TURNS[3] + 0.2, TURNS[3] + 0.55);
		if (!fall || time >= BUG_GONE) return;
		brush.save();
		brush.translate(x, between(-200, BUG_HEIGHT, fall * fall));
		brush.scale(1.5 - fall * 0.4, 1.5 - fall * 0.4);
		brush.globalAlpha = 1 - progress(time, 7.75, BUG_GONE);
		limb([[-95, 0], [-28, 68], [108, -80]], '#55e883', 44);
		brush.restore();
	}
	/** A flash where something hits the bug. `age` goes from 0 to 1. */
	function drawFlash(x, age, colour) {
		if (age <= 0 || age >= 1) return;
		brush.save();
		brush.globalAlpha = 1 - age;
		var near = 20 + age * 120;
		for (var ray = 0; ray < 12; ray++) {
			var angle = ray * Math.PI / 6;
			line([[x + Math.cos(angle) * near, BUG_HEIGHT + Math.sin(angle) * near],
				[x + Math.cos(angle) * (near + 34), BUG_HEIGHT + Math.sin(angle) * (near + 34)]], ray % 2 ? '#fff' : colour, 11);
		}
		circle(x, BUG_HEIGHT, 50 * (1 - age), '#fff');
		brush.restore();
	}
	/** The bug bursts into pieces and nothing is left of it. */
	function drawPop(time, x) {
		var age = progress(time, BUG_GONE, BUG_GONE + 0.9);
		if (age <= 0 || age >= 1) return;
		brush.save();
		brush.globalAlpha = 1 - age;
		for (var piece = 0; piece < 46; piece++) {
			var angle = scatter(piece) * 6.28, reach = 30 + smooth(age) * (160 + scatter(piece + 5) * 260);
			circle(x + Math.cos(angle) * reach, BUG_HEIGHT + Math.sin(angle) * reach + age * age * 120,
				6 + scatter(piece + 7) * 20 * (1 - age), ['#ff3d55', '#a80f3a', '#ffd27a', '#fff'][piece % 4]);
		}
		brush.restore();
		drawFlash(x, age, '#ffd27a');
		shout('POOF!', 300, BUG_HEIGHT, 84, '#fff3b0', overshoot(progress(time, BUG_GONE, BUG_GONE + 0.3)), -0.12);
	}

	/* ---------- the words and the end ---------- */

	function drawCaption(time) {
		if (time < 1.8) shout('YOU GIVE THE GOAL', 300, 90, 40, '#fff', overshoot(progress(time, 0.15, 0.65)));
		if (time > 2.1 && time < 3.25) shout('A BUG!', 300, 72, 66, '#ff5a6e', overshoot(progress(time, 2.1, 2.5)), Math.sin(time * 30) * 0.04);
		AGENTS.forEach(function (agent, index) {
			var start = TURNS[index];
			if (time > start && time < start + 1.15) shout(agent.title, 300, 72, 52, agent.light, overshoot(progress(time, start, start + 0.35)));
		});
		if (time > 8.75) shout('TEST PASSED!', 300, 210, 62, '#7dffa3', overshoot(progress(time, 8.75, 9.15)), -0.05);
	}

	function drawConfetti(time) {
		if (time <= 8.15) return;
		for (var piece = 0; piece < 90; piece++) {
			var fallen = (time - 8.15) * (0.55 + scatter(piece) * 0.6) * 500;
			brush.save();
			brush.translate(scatter(piece + 1) * 620 - 10 + Math.sin(time * 3 + piece) * 14, -30 + fallen - scatter(piece + 2) * 260);
			brush.rotate(time * 6 + piece);
			box(-5, -9, 10, 18, 3, ['#ffd27a', '#8fdcff', '#ffa6e6', '#a5f7b8', '#fff'][piece % 5]);
			brush.restore();
		}
	}

	/* ---------- one moment of the story ---------- */

	/** How hard the picture shakes: when the bug arrives and at every hit. */
	function shakeAt(time) {
		var hit = TURNS.reduce(function (strongest, start) {
			return time > start + 0.55 && time < start + 0.95 ? 1 - progress(time, start + 0.55, start + 0.95) : strongest;
		}, 0);
		var arrival = time > 1.8 && time < 2.9 ? 1 - progress(time, 1.8, 2.9) : 0;
		return { hit: hit, strength: (hit + arrival) * 11 };
	}

	function draw(time) {
		var shake = shakeAt(time);
		var swelling = smooth(progress(time, 7.55, BUG_GONE));
		var hits = TURNS.filter(function (start) { return time > start + 0.55; }).length;
		var bugSize = (0.98 - hits * 0.05) * (1 + swelling * 0.35);
		var bugX = 300 + (shake.hit + swelling) * Math.sin(time * 60) * 18;

		brush.save();
		brush.translate(Math.sin(time * 90) * shake.strength, Math.cos(time * 77) * shake.strength);
		drawSky(time);
		if (time > 1.8 && time < BUG_GONE) {
			var risen = between(700, BUG_HEIGHT, overshoot(progress(time, 1.8, 2.9)));
			drawBug(bugX, risen, bugSize * (1 + shake.hit * 0.08), time, hits > 0);
		}
		drawDunes();
		drawTarget(time, bugX);
		drawCode(time, bugX);
		drawNet(time, bugX, bugSize);
		drawTick(time, bugX);
		TURNS.forEach(function (start, index) { drawFlash(bugX, progress(time, start + 0.55, start + 1.05), AGENTS[index].light); });
		drawBoss(time);
		drawPop(time, bugX);
		AGENTS.forEach(function (agent, index) { drawAgent(agent, index, time); });
		drawCaption(time);
		drawConfetti(time);
		brush.restore();

		var dark = Math.max(progress(time, LOOP_SECONDS - 0.25, LOOP_SECONDS), 1 - progress(time, 0, 0.2)); // hides the jump back to the start
		if (dark > 0) box(0, 0, WIDTH, HEIGHT, 0, 'rgba(20,6,30,' + dark + ')');
	}

	/* ---------- when it moves ---------- */

	var poster = canvas.closest('.proj-poster');
	var lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	var onScreen = false;
	var nextFrame = null; // null while the picture stands still
	var startedAt = null;

	function frame(now) {
		if (startedAt === null) startedAt = now;
		draw(((now - startedAt) / 1000) % LOOP_SECONDS);
		nextFrame = window.requestAnimationFrame(frame);
	}

	/** Plays the story from its start while the poster is in front; otherwise shows one still moment. */
	function playOrRest() {
		var shouldPlay = onScreen && poster.classList.contains('is-front') && !lessMotion.matches;
		if (shouldPlay === (nextFrame !== null)) return;
		if (shouldPlay) {
			startedAt = null;
			nextFrame = window.requestAnimationFrame(frame);
		} else {
			window.cancelAnimationFrame(nextFrame);
			nextFrame = null;
			draw(STILL_SECOND);
		}
	}

	draw(STILL_SECOND);
	new IntersectionObserver(function (entries) {
		onScreen = entries[0].isIntersecting;
		playOrRest();
	}).observe(canvas);
	new MutationObserver(playOrRest).observe(poster, { attributes: true, attributeFilter: ['class'] });
	lessMotion.addEventListener('change', playOrRest);
})();
