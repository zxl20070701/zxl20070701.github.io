import template from './index.html';
import "./index.scss";

var lessons = [
    {
        title: 'A Walk in the Morning',
        target: 'The morning air was cool and quiet. Maya walked along the river, watching the sunlight move across the water. A few birds rested on the old bridge, and cyclists passed by on the path. She took a deep breath, smiled, and continued toward the busy streets. The city was waking up, but for a little while the riverside still felt calm.'
    },
    {
        title: 'A Small Garden',
        target: 'At the back of the library, a small garden grows between the brick walls. Volunteers plant tomatoes, mint, and bright yellow flowers in wooden boxes. Neighbors stop to water the plants or share a few ripe vegetables. The garden is not large, but it gives people a peaceful place to meet, learn, and enjoy the changing seasons.'
    },
    {
        title: 'The Old Bookshop',
        target: 'On a narrow street near the station, there is an old bookshop with a green door. Inside, shelves reach almost to the ceiling, and every corner holds something unexpected. The owner knows the stories behind many of the books and is always happy to make a recommendation. Visitors often come in looking for one title and leave with a new favorite.'
    }
];

export default function (obj) {
    var interval, removeInputListeners, currentLesson, startTime, targetCharacters = [];
    var typedCharacters = [], rightCount = 0, restartPractice;

    return {
        name: 'type-practice',
        render: template,
        data: {
            flag: 'ready',
            time: obj.ref('00:00:00'),
            speed: obj.ref('0 字/分'),
            process: obj.ref('0%'),
            rate: obj.ref('100%')
        },
        beforeDestory: function () {
            clearInterval(interval);
            if (removeInputListeners) removeInputListeners();
        },
        methods: {
            reopen: function () {
                restartPractice();
            }
        },
        mounted: function () {
            var _this = this;
            var guideEl = this._refs.guide.value;
            var promptEl = this._refs.prompt.value;
            var inputEl = this._refs.entry.value;
            promptEl.classList.add('english-prompt');

            function normalize(character) {
                return character.toLowerCase();
            }

            function updatePrompt() {
                promptEl.innerHTML = '';
                targetCharacters = [];
                Array.from(currentLesson.target).forEach(function (character) {
                    var span = document.createElement('span');
                    span.className = 'character';
                    span.textContent = character;
                    promptEl.appendChild(span);
                    targetCharacters.push(span);
                });
                updateProgress();
            }

            function updateStats() {
                var elapsedSeconds = Math.max((Date.now() - startTime) / 1000, 1);
                var hours = Math.floor(elapsedSeconds / 3600);
                var minutes = Math.floor(elapsedSeconds % 3600 / 60);
                var seconds = Math.floor(elapsedSeconds % 60);
                var pad = function (value) { return value < 10 ? '0' + value : value; };
                _this.time = pad(hours) + ':' + pad(minutes) + ':' + pad(seconds);
                _this.speed = Math.round(rightCount / elapsedSeconds * 60) + ' 字/分';
                _this.process = Math.round(Math.min(typedCharacters.length, targetCharacters.length) / targetCharacters.length * 100) + '%';
                _this.rate = (typedCharacters.length ? Math.round(rightCount / typedCharacters.length * 100) : 100) + '%';
            }

            function updateProgress() {
                rightCount = 0;
                targetCharacters.forEach(function (span, index) {
                    span.classList.remove('typed', 'current', 'wrong');
                    if (index < typedCharacters.length) {
                        if (normalize(typedCharacters[index]) === normalize(currentLesson.target[index])) {
                            span.classList.add('typed');
                            rightCount += 1;
                        } else {
                            span.classList.add('wrong');
                        }
                    } else if (index === typedCharacters.length) {
                        span.classList.add('current');
                    }
                });

                if (startTime) updateStats();

                if (typedCharacters.length === targetCharacters.length && typedCharacters.every(function (character, index) {
                    return normalize(character) === normalize(currentLesson.target[index]);
                })) {
                    clearInterval(interval);
                    updateStats();
                    _this.flag = 'end';
                    inputEl.readOnly = true;
                } else if (startTime) {
                    _this.flag = 'running';
                }
            }

            function handleInput(event) {
                if (event && event.isComposing) return;
                if (inputEl.value && !startTime) {
                    startTime = Date.now();
                    interval = setInterval(updateStats, 1000);
                    _this.flag = 'running';
                }
                typedCharacters = Array.from(inputEl.value);
                updateProgress();
            }

            function reset() {
                clearInterval(interval);
                interval = null;
                startTime = null;
                typedCharacters = [];
                rightCount = 0;
                currentLesson = lessons[Math.floor(Math.random() * lessons.length)];
                _this.flag = 'ready';
                _this.time = '00:00:00';
                _this.speed = '0 字/分';
                _this.process = '0%';
                _this.rate = '100%';
                guideEl.textContent = currentLesson.title;
                inputEl.readOnly = false;
                inputEl.value = '';
                updatePrompt();
                inputEl.focus();
            }

            inputEl.addEventListener('input', handleInput);
            inputEl.addEventListener('compositionend', handleInput);
            removeInputListeners = function () {
                inputEl.removeEventListener('input', handleInput);
                inputEl.removeEventListener('compositionend', handleInput);
            };

            restartPractice = reset;
            reset();
        }
    };
};