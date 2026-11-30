import template from './index.html';
import './index.scss';

import canvasRender from '../../tool/canvas/index';
import getKeyCode from '../../tool/keyCode';

export default function (obj) {
    var painter;

    return {
        name: "snake-eating",
        render: template,
        data: {

            // 提示内容
            tips: obj.ref("温馨提示：点击「开始游戏」启动运行！"),

            // 记录是否游戏中
            isRuning: obj.ref(false),

            // 食物
            foodBlock: [],

            // 记录小蛇
            blocks: [],

            // 下一步走法
            mulpD: ""

        },
        beforeFocus: function () {
            document.getElementsByTagName('title')[0].innerText = "贪吃蛇" + window.systeName;
            document.getElementById('icon-logo').setAttribute('href', './snake-eating.png');
        },
        mounted: function () {
            var canvas = this._refs.mycanvas.value;

            // 获取画笔
            painter = canvasRender(canvas, canvas.clientWidth, canvas.clientHeight, {}, true);

            this.updateView();

            // 启动键盘监听
            var _this = this;
            getKeyCode(function (keyCode) {
                switch (keyCode) {
                    case 'up': {
                        _this.mulpD = [0, -1];
                        break;
                    }
                    case 'down': {
                        _this.mulpD = [0, 1];
                        break;
                    }
                    case 'left': {
                        _this.mulpD = [-1, 0];
                        break;
                    }
                    case 'right': {
                        _this.mulpD = [1, 0];
                        break;
                    }
                }
            });
        },
        methods: {

            // 刷新视图
            updateView: function () {
                var i, context = painter.painter;

                painter.clearRect(0, 0, 500, 500);

                // 先绘制格子
                painter.config({
                    strokeStyle: "#e7eee2"
                });
                for (i = 0; i < 25; i++) {
                    painter

                        // 横线条
                        .beginPath().moveTo(0, i * 20).lineTo(500, i * 20).stroke()

                        // 纵线条
                        .beginPath().moveTo(i * 20, 0).lineTo(i * 20, 500).stroke();

                }

                // 蛇身使用圆角分段，头部根据前进方向绘制眼睛
                for (i = 0; i < this.blocks.length; i++) {
                    var x = this.blocks[i][0] * 20 + 2;
                    var y = this.blocks[i][1] * 20 + 2;
                    var size = 16;

                    context.beginPath();
                    context.moveTo(x + 6, y);
                    context.lineTo(x + size - 6, y);
                    context.quadraticCurveTo(x + size, y, x + size, y + 6);
                    context.lineTo(x + size, y + size - 6);
                    context.quadraticCurveTo(x + size, y + size, x + size - 6, y + size);
                    context.lineTo(x + 6, y + size);
                    context.quadraticCurveTo(x, y + size, x, y + size - 6);
                    context.lineTo(x, y + 6);
                    context.quadraticCurveTo(x, y, x + 6, y);
                    context.closePath();

                    var bodyGradient = context.createLinearGradient(x, y, x + size, y + size);
                    if (i === 0) {
                        bodyGradient.addColorStop(0, "#69c98d");
                        bodyGradient.addColorStop(1, "#269565");
                    } else {
                        var shade = Math.max(0, 1 - i / Math.max(this.blocks.length, 12));
                        bodyGradient.addColorStop(0, "rgba(136, 219, 157, " + (0.72 + shade * 0.28) + ")");
                        bodyGradient.addColorStop(1, "rgba(65, 174, 113, " + (0.72 + shade * 0.28) + ")");
                    }
                    context.fillStyle = bodyGradient;
                    context.shadowColor = "rgba(31, 112, 71, 0.16)";
                    context.shadowBlur = 3;
                    context.fill();
                    context.shadowBlur = 0;

                    if (i === 0) {
                        var direction = this.mulpD && this.mulpD.length ? this.mulpD : [0, -1];
                        var centerX = x + size / 2 + direction[0] * 2;
                        var centerY = y + size / 2 + direction[1] * 2;
                        var perpendicularX = -direction[1] * 4;
                        var perpendicularY = direction[0] * 4;

                        [[-1, 1], [1, -1]].forEach(function (side) {
                            var eyeX = centerX + perpendicularX * side[0];
                            var eyeY = centerY + perpendicularY * side[0];
                            context.beginPath();
                            context.arc(eyeX, eyeY, 2.5, 0, Math.PI * 2);
                            context.fillStyle = "#fff";
                            context.fill();
                            context.beginPath();
                            context.arc(eyeX + direction[0], eyeY + direction[1], 1.2, 0, Math.PI * 2);
                            context.fillStyle = "#174d3b";
                            context.fill();
                        });
                    }
                }

                // 食物绘制成带叶子的苹果
                if (this.foodBlock.length) {
                    var foodX = this.foodBlock[0] * 20 + 10;
                    var foodY = this.foodBlock[1] * 20 + 10;

                    context.save();
                    context.shadowColor = "rgba(190, 67, 58, 0.22)";
                    context.shadowBlur = 5;
                    context.beginPath();
                    context.moveTo(foodX, foodY - 5);
                    context.bezierCurveTo(foodX - 2, foodY - 9, foodX - 9, foodY - 5, foodX - 8, foodY + 1);
                    context.bezierCurveTo(foodX - 7, foodY + 9, foodX - 2, foodY + 10, foodX, foodY + 7);
                    context.bezierCurveTo(foodX + 3, foodY + 10, foodX + 8, foodY + 8, foodX + 8, foodY + 1);
                    context.bezierCurveTo(foodX + 9, foodY - 5, foodX + 2, foodY - 9, foodX, foodY - 5);
                    var foodGradient = context.createRadialGradient(foodX - 3, foodY - 3, 1, foodX, foodY, 10);
                    foodGradient.addColorStop(0, "#ff9b83");
                    foodGradient.addColorStop(1, "#e94e55");
                    context.fillStyle = foodGradient;
                    context.fill();
                    context.shadowBlur = 0;

                    context.beginPath();
                    context.moveTo(foodX, foodY - 5);
                    context.quadraticCurveTo(foodX + 1, foodY - 9, foodX + 3, foodY - 10);
                    context.strokeStyle = "#79563c";
                    context.lineWidth = 1.5;
                    context.lineCap = "round";
                    context.stroke();

                    context.beginPath();
                    context.moveTo(foodX + 1, foodY - 8);
                    context.bezierCurveTo(foodX + 5, foodY - 12, foodX + 9, foodY - 8, foodX + 6, foodY - 6);
                    context.bezierCurveTo(foodX + 4, foodY - 5, foodX + 2, foodY - 6, foodX + 1, foodY - 8);
                    context.fillStyle = "#57ae70";
                    context.fill();
                    context.restore();
                }

            },

            // 开始游戏
            beginGame: function () {

                // 初始化参数
                this.isRuning = true;
                this.mulpD = [0, -1];
                this.foodBlock = [20, 20];
                this.blocks = [
                    [10, 10],
                    [10, 11],
                    [10, 12],
                    [10, 13],
                    [11, 13],
                    [12, 13],
                    [13, 13],
                    [14, 13]
                ];

                this.updateView();

                // 轮询修改数据
                var _this = this;
                var interval = setInterval(function () {

                    var newBlock = [
                        _this.blocks[0][0] + _this.mulpD[0],
                        _this.blocks[0][1] + _this.mulpD[1]
                    ];

                    // 判断是否合法
                    if (!_this.isValidBlock(newBlock)) {

                        _this.isRuning = false;
                        clearInterval(interval);
                        _this.tips = "[分数：" + (_this.blocks.length - 8) + "]小蛇出界或者撞到自己了。";

                        return;
                    }

                    _this.blocks.unshift(newBlock);

                    // 判断是否吃到食物了
                    if (
                        newBlock[0] == _this.foodBlock[0] &&
                        newBlock[1] == _this.foodBlock[1]
                    ) {
                        _this.foodBlock = _this.newFood();
                    } else {
                        _this.blocks.pop();
                    }

                    _this.updateView();
                }, 200);

            },

            // 判断是否合法
            isValidBlock: function (block) {

                // 如果越界了
                if (block[0] < 0 || block[0] >= 25 || block[1] < 0 || block[1] >= 25) return false;

                for (var i = 0; i < this.blocks.length; i++) {

                    // 如果撞到自己了
                    if (this.blocks[i][0] == block[0] && this.blocks[i][1] == block[1]) return false;
                }

                return true;
            },

            // 产生新的事物
            newFood: function () {
                var newFood, tryNum = 1;
                do {

                    if (tryNum >= 10000) {
                        this.isRuning = false;
                        this.tips = '意外终止，系统内部错误。';
                    }

                    newFood = [
                        +(Math.random() * 24).toFixed(0),
                        +(Math.random() * 24).toFixed(0)
                    ];
                    tryNum += 1;
                } while (!this.isValidBlock(newFood));

                return newFood;
            }
        }
    };
};