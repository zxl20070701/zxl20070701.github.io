import template from './index.html';
import "./index.scss";

var lessons = [
    {
        title: '清晨散步',
        target: '清晨，微风轻轻吹过河面，阳光照亮了两岸的树木。小雨沿着河边慢慢散步，看见有人跑步，有人骑车，还有孩子在桥上观察水鸟。她停下来听了一会儿鸟鸣，觉得新的一天充满了希望。'
    },
    {
        title: '小小花园',
        target: '图书馆后面有一座安静的小花园。邻居们在这里种下薄荷、西红柿和各种颜色的鲜花。天气晴朗的时候，大家一起浇水、除草，也会分享刚刚成熟的果实。花园虽然不大，却让许多人有机会认识彼此。'
    },
    {
        title: '雨天的书店',
        target: '下雨的下午，街角的书店显得格外温暖。窗边摆着几盆绿植，木桌上放着热茶和一本打开的故事书。来这里的人可以慢慢挑选喜欢的书，也可以坐下来读一会儿。雨声轻轻落在屋檐上，让整个房间变得宁静。'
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
            promptEl.classList.add('pinyin-prompt');

            function updatePrompt() {
                promptEl.innerHTML = '';
                targetCharacters = [];
                var characters = Array.from(currentLesson.target);
                var charsPerLine = 32;
                for (var start = 0; start < characters.length; start += charsPerLine) {
                    var row = document.createElement('div');
                    row.className = 'practice-row';
                    characters.slice(start, start + charsPerLine).forEach(function (character) {
                        var span = document.createElement('span');
                        span.className = 'character';
                        span.textContent = character;
                        row.appendChild(span);
                        targetCharacters.push(span);
                    });
                    promptEl.appendChild(row);
                }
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
                        if (typedCharacters[index] === currentLesson.target[index]) {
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
                    return character === currentLesson.target[index];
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