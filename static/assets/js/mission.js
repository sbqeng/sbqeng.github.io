/**
 * Top hero banner and the Mission headline. Both rotate on their own (see rotator.js)
 * and can be clicked. Dark/light colours come from the CSS, not from here.
 */
(function () {
	var HERO_DELAY_MS = 10000;
	var MISSION_DELAY_MS = 8000;

	setUpHero(document.getElementById('hero'));
	setUpMission(document.getElementById('mission-rot'));

	/** Hero: five service cards. Front card, headline and progress dot follow the current item. */
	function setUpHero(hero) {
		if (!hero) return;
		var headlines = hero.querySelectorAll('.hero-heads h1');
		var cards = hero.querySelectorAll('.hero-card');
		var dots = hero.querySelectorAll('.hero-dots button');
		var count = cards.length;
		hero.style.setProperty('--hero-delay', HERO_DELAY_MS + 'ms');

		var rotator = SiteRotator.create({
			count: count, delay: HERO_DELAY_MS, area: hero, watch: hero,
			show: function (current) {
				for (var i = 0; i < count; i++) {
					headlines[i].classList.toggle('on', i === current);
					headlines[i].setAttribute('aria-hidden', i === current ? 'false' : 'true');
					cards[i].setAttribute('data-pos', SiteRotator.wrapIndex(i - current, count)); // 0 = front, 1 and 2 = behind
					dots[i].classList.remove('on');
					dots[i].setAttribute('aria-current', 'false');
				}
				void dots[current].offsetWidth; // lets the progress animation start again
				dots[current].classList.add('on');
				dots[current].setAttribute('aria-current', 'true');
			},
			// On resume the timer starts over, so the progress bar starts over too.
			onPlayState: function (isPlaying) {
				hero.classList.toggle('paused', !isPlaying);
				if (!isPlaying) return;
				var activeDot = hero.querySelector('.hero-dots button.on');
				if (!activeDot) return;
				activeDot.classList.remove('on');
				void activeDot.offsetWidth; // lets the progress animation start again
				activeDot.classList.add('on');
			}
		});

		onClickShow(dots, rotator);
		onClickShow(cards, rotator);
	}

	/** Mission: "I make software [phrase]." The phrase buttons switch the achievements below. */
	function setUpMission(mission) {
		if (!mission) return;
		var pills = mission.querySelectorAll('.mission-opts button');
		var panels = mission.querySelectorAll('.mission-ach > div');
		var phrase = mission.querySelector('.mission-line em');
		var count = pills.length;

		var rotator = SiteRotator.create({
			count: count, delay: MISSION_DELAY_MS, area: mission, watch: mission,
			show: function (current) {
				for (var i = 0; i < count; i++) {
					pills[i].setAttribute('aria-selected', i === current ? 'true' : 'false');
					panels[i].classList.toggle('on', i === current);
					panels[i].setAttribute('aria-hidden', i === current ? 'false' : 'true');
				}
				phrase.textContent = pills[current].textContent + '.';
			}
		});

		onClickShow(pills, rotator);
	}

	/** Clicking item i shows item i. */
	function onClickShow(elements, rotator) {
		for (var i = 0; i < elements.length; i++) {
			elements[i].addEventListener('click', (function (index) { return function () { rotator.show(index); }; })(i));
		}
	}
})();
