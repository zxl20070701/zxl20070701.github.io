import template from './index.html';
import './index.scss';

import lazyDialogs from './dialogs/lazy-load';
import lazyWins from './wins/lazy-load';

import imageToCanvas from '../../tool/imageToCanvas';
import canvasRender from '../../tool/canvas/index';
import getKeyCode from '../../tool/keyCode';
import bind from '../../tool/xhtml/bind';
import remove from '../../tool/xhtml/remove';
import isString from '../../tool/type/isString';

import { clamp } from './units/num';
import { mergeRect, pointsRect } from './units/rect';
import { pickColor, eraseSegment } from './units/bgEraser';
import drawShape from './units/geometryShape';
import drawTextBlock from './units/textBlock';
import composite from './units/composite';
import { nearestVisibleIndex, firstVisibleIndex } from './units/layerList';
import { contentOffset, resample } from './units/imageSize';
import drawToolCursor from './units/cursorShape';
import { zoomAnchor, fitView as fitViewCalc } from './units/viewport';

// 绑定事件并返回解绑方法
function listen(el, type, handler) {
    bind(el, type, handler);

    return function () {
        if (el.removeEventListener) {
            el.removeEventListener(type, handler, false);
        } else if (el.detachEvent) {
            el.detachEvent('on' + type, handler);
        }
    };
}

export default function (obj, props) {
    var wins = {}, painter, cursorPainter, layerRootEl, stageEl;
    var layerSeq = 0;
    var layerNameSeq = 0;

    // 最后一次鼠标位置（画布坐标）
    var lastPoint = null;

    // 记录鼠标是否按下
    var mouseIsDown = false;

    // 标记当前窗口是否处于聚焦状态
    var isFocus = false;

    // 标记当前无弹框
    var noDialog = true;

    // 需要解绑的事件
    var unbinds = [];

    // 当前笔画 / 背景擦除 / 几何绘制 / 抓手拖动
    var stroke = null, bgErase = null, geo = null, pan = null;

    // 合并重绘
    var pendingRect = null, rafId = 0;

    return {
        name: "image-editor",
        render: template,
        data: {

            width: obj.ref(700), // 画布的大小
            height: obj.ref(500),

            left: obj.ref(0), // 画布的位置
            top: obj.ref(0),

            scale: obj.ref(1), // 画布缩放倍数

            activeTool: obj.ref('move'), // 当前的工具
            isMenuOpen: obj.reactive({}), // 菜单是否打开

            // 图层
            layers: [],

            // 颜色
            forecolor: obj.ref('red'), // 前景色
            backcolor: obj.ref('black'), // 背景色

            // 移动工具
            move_size: obj.ref(5), // 单次移动距离

            // 橡皮擦
            eraser_size: obj.ref(10), // 橡皮擦大小

            // 背景橡皮擦
            eraser_bg_size: obj.ref(10), // 背景橡皮擦大小
            eraser_bg_tolerance: obj.ref(24), // 容差（0-255）
            eraser_bg_sample: obj.ref('once'), // once 一次取样 / continue 连续取样

            // 抓手工具
            drap_size: obj.ref(50), // 单次移动距离

            // 画笔
            painter_size: obj.ref(10), // 画笔大小

            // 缩放工具
            resize_direction: obj.ref("amplify"), // 放大（amplify）还是缩小（reduce）
            resize_velocity: obj.ref(0.1), // 改变速度
            zoomText: obj.ref('100%'), // 缩放百分比

            // 文字
            text_size: obj.ref(16), // 文字大小
            text_align: obj.ref('left'), // 水平对齐 left / center / right
            text_valign: obj.ref('center'), // 垂直对齐 top / center / bottom

            // 几何绘制
            geo_shape: obj.ref('rect'), // rect 矩形 / ellipse 椭圆 / line 直线 / arrow 箭头
            geo_line_width: obj.ref(2), // 线宽
            geo_fill: obj.ref('no') // 是否填充
        },
        beforeFocus: function () {
            document.getElementsByTagName('title')[0].innerText = "图片编辑器" + window.systeName;
            document.getElementById('icon-logo').setAttribute('href', './image-editor.png');
        },
        mounted: function () {
            var _this = this;

            stageEl = this._refs.editorView.value;

            //  由别的软件触发打开并有初始值
            if (props.image) {
                this.width = props.image.width;
                this.height = props.image.height;
            }

            // 初始化大小和画笔
            this.resizeStage(this.width, this.height);

            Promise.all([
                this.$openWin(lazyWins.layer),
                this.$openWin(lazyWins.tool)
            ]).then(function (data) {
                for (var i = 0; i < data.length; i++) {
                    _this.initWin(data[i].instance._name, data[i]);
                }

                // 添加背景图层
                var newLayerCanvas = document.createElement('canvas');
                newLayerCanvas.width = _this.width;
                newLayerCanvas.height = _this.height;

                if (props.image) {
                    newLayerCanvas.getContext("2d").drawImage(props.image, 0, 0);
                }

                _this.appendLayer(newLayerCanvas, props.image ? props.name : '背景');
            });

            var canvasEl = this._refs.mycanvas.value;

            // 启动键盘监听
            unbinds.push(getKeyCode(function (keyCode, event) {
                if (!isFocus || !noDialog) return;

                var tag = event.target && event.target.tagName;
                if (tag == 'INPUT' || tag == 'TEXTAREA' || tag == 'SELECT') return;

                // 移动（修改图层偏移）
                if (_this.activeTool == 'move') {
                    var leftTop = {
                        "up": [0, -(+_this.move_size || 0)],
                        "down": [0, +_this.move_size || 0],
                        "left": [-(+_this.move_size || 0), 0],
                        "right": [+_this.move_size || 0, 0]
                    }[keyCode] || false;

                    if (leftTop) _this.doMove(leftTop[0], leftTop[1]);
                }

                // 抓手工具（平移视图）
                else if (_this.activeTool == 'drap') {
                    var step = +_this.drap_size || 0;

                    if (keyCode == 'up') _this.top -= step;
                    else if (keyCode == 'down') _this.top += step;
                    else if (keyCode == 'left') _this.left -= step;
                    else if (keyCode == 'right') _this.left += step;
                }
            }));

            // 鼠标按下
            unbinds.push(listen(canvasEl, 'mousedown', function (event) {
                _this.onMouseDown(event);
            }));

            // 鼠标移动
            unbinds.push(listen(document.body, 'mousemove', function (event) {
                _this.onMouseMove(event);
            }));

            // 鼠标松开
            unbinds.push(listen(document.body, 'mouseup', function () {
                _this.onMouseUp();
            }));

            // 失去焦点时复位
            unbinds.push(listen(window, 'blur', function () {
                _this.onBlur();
            }));

            // 鼠标点击（缩放）
            unbinds.push(listen(canvasEl, 'click', function (event) {
                _this.onClick(event);
            }));
        },
        beforeDestory: function () {
            var i;

            // 解绑所有事件
            for (i = 0; i < unbinds.length; i++) {
                unbinds[i]();
            }
            unbinds = [];

            // 销毁所有的win窗口
            for (var winName in wins) {
                remove(wins[winName].el);
            }
            this.isMenuOpen = {};
            wins = {};

            // 释放资源
            this.layers = [];
            painter = null;
            cursorPainter = null;
        },
        beforeUnfocus: function () {
            isFocus = false;

            // 关闭所有的win窗口
            for (var winName in wins) {
                if (this.isMenuOpen[winName]) {
                    wins[winName].el.style.display = "none";
                }
            }
        },
        focused: function () {
            isFocus = true;

            // 显示本来应该打开的窗口
            for (var winName in wins) {
                if (this.isMenuOpen[winName]) {
                    wins[winName].el.style.display = "";
                }
            }
        },
        methods: {

            /**
             * ------------------------------
             * 基础
             * ------------------------------
             */

            // 屏幕坐标 -> 画布坐标（处理缩放）
            pointFromEvent: function (event) {
                var rect = this._refs.mycanvas.value.getBoundingClientRect();

                return {
                    x: (event.clientX - rect.left) / this.scale,
                    y: (event.clientY - rect.top) / this.scale
                };
            },

            // 是否在画布范围内
            inCanvas: function (p) {
                return p.x >= 0 && p.y >= 0 && p.x <= this.width && p.y <= this.height;
            },

            // 当前活动图层
            getActiveLayer: function () {
                var i;

                for (i = 0; i < this.layers.length; i++) {
                    if (this.layers[i].rootEl.getAttribute('active') == 'yes') return this.layers[i];
                }

                // 没有选中就默认最上面的图层
                if (this.layers.length > 0) {
                    this.layers[0].rootEl.setAttribute('active', 'yes');
                    return this.layers[0];
                }

                return null;
            },

            // 重建画布（画布尺寸变化或打开新图时）
            resizeStage: function (width, height) {
                this.width = width;
                this.height = height;

                painter = canvasRender(this._refs.mycanvas.value, width, height);
                cursorPainter = canvasRender(this._refs.mycursor.value, width, height);

                pendingRect = null;
                if (rafId) {
                    window.cancelAnimationFrame(rafId);
                    rafId = 0;
                }

                this.renderAll();
            },

            // 从底到顶合成
            renderAll: function () {
                if (!painter) return;

                composite(painter.painter, this.layers, {
                    width: this.width,
                    height: this.height
                });
            },

            // 局部重绘（把矩形区域内的合成内容刷新）
            renderRegion: function (rect) {
                if (!painter || !rect) return;

                composite(painter.painter, this.layers, {
                    width: this.width,
                    height: this.height,
                    rect: rect
                });
            },

            // 合并重绘
            scheduleRender: function (rect) {
                var self = this;

                pendingRect = mergeRect(pendingRect, rect);

                if (rafId) return;

                rafId = window.requestAnimationFrame(function () {
                    rafId = 0;

                    var r = pendingRect;
                    pendingRect = null;

                    if (r) self.renderRegion(r);
                });
            },

            // 立即完成重绘
            flushRender: function () {
                if (rafId) {
                    window.cancelAnimationFrame(rafId);
                    rafId = 0;
                }

                if (pendingRect) {
                    var r = pendingRect;
                    pendingRect = null;
                    this.renderRegion(r);
                }
            },

            // 刷新图层缩略图
            refreshThumb: function (layer) {
                if (!layer || !layer.iconEl) return;
                layer.iconEl.style.backgroundImage = "url(" + layer.canvas.toDataURL() + ")";
            },

            /**
             * ------------------------------
             * 鼠标事件
             * ------------------------------
             */

            onMouseDown: function (event) {
                var _this = this;
                var p = this.pointFromEvent(event);

                mouseIsDown = true;

                // 抓手：平移视图
                if (this.activeTool == 'drap') {
                    event.preventDefault();

                    pan = {
                        x: event.clientX,
                        y: event.clientY,
                        left: this.left,
                        top: this.top
                    };

                    if (stageEl) stageEl.classList.add('panning');
                    return;
                }

                // 图形类工具只允许从画布内起笔
                if (!this.inCanvas(p)) return;

                if (this.activeTool == 'eraser' || this.activeTool == 'painter') {
                    event.preventDefault();
                    this.startStroke(p, this.activeTool == 'eraser' ? 'erase' : 'paint');
                } else if (this.activeTool == 'eraser-bg') {
                    event.preventDefault();
                    this.startBgErase(p);
                } else if (this.activeTool == 'geometry') {
                    event.preventDefault();

                    geo = {
                        layer: this.ensureDrawLayer(),
                        start: p,
                        current: p,
                        shift: event.shiftKey,
                        alt: event.altKey
                    };

                    if (!geo.layer) geo = null;
                } else if (this.activeTool == 'text') {
                    event.preventDefault();

                    // 记录落点后再打开弹窗
                    this.openText(p);
                }
            },

            onMouseMove: function (event) {
                var p = this.pointFromEvent(event);

                lastPoint = p;
                // 光标：移出画布时交还给系统光标，避免“看不见”
                var insideCanvas = this.inCanvas(p);
                if (stageEl) stageEl.classList.toggle('outside-canvas', !insideCanvas);

                // 抓手拖动
                if (mouseIsDown && pan) {
                    this.left = pan.left + (event.clientX - pan.x);
                    this.top = pan.top + (event.clientY - pan.y);
                    return;
                }

                // 笔画 / 擦除
                if (mouseIsDown && stroke) {
                    this.drawSegment(stroke.layer, stroke.last, p, stroke.radius, stroke.mode);
                    this.scheduleRender(pointsRect(stroke.last, p, stroke.radius + 3));
                    stroke.last = p;
                }

                // 背景橡皮擦
                else if (mouseIsDown && bgErase) {
                    if (bgErase.mode == 'continue') this.updateBgSample(bgErase, p);

                    this.eraseBgSegment(bgErase, bgErase.last, p);
                    bgErase.last = p;
                }

                // 几何绘制预览
                else if (mouseIsDown && geo) {
                    geo.current = p;
                    geo.shift = event.shiftKey;
                    geo.alt = event.altKey;

                    this.drawGeometryPreview(p);
                    return;
                }

                if (insideCanvas) {
                    this.drawCursor(p);
                } else if (cursorPainter) {
                    cursorPainter.clearRect(0, 0, this.width, this.height);
                }
            },

            onMouseUp: function () {

                if (stroke) {
                    this.flushRender();
                    this.refreshThumb(stroke.layer);
                    stroke = null;
                }

                if (bgErase) {
                    this.flushRender();
                    this.refreshThumb(bgErase.layer);
                    bgErase = null;
                }

                if (geo) {
                    this.commitGeometry();
                    geo = null;
                }

                if (pan) {
                    pan = null;
                    if (stageEl) stageEl.classList.remove('panning');
                }

                mouseIsDown = false;

                // 松开后重绘光标；移出画布则清空交还系统光标
                if (lastPoint && this.inCanvas(lastPoint)) {
                    this.drawCursor(lastPoint);
                } else if (cursorPainter) {
                    cursorPainter.clearRect(0, 0, this.width, this.height);
                }
            },

            onBlur: function () {
                mouseIsDown = false;

                if (stroke) {
                    this.flushRender();
                    this.refreshThumb(stroke.layer);
                    stroke = null;
                }

                if (bgErase) {
                    this.flushRender();
                    this.refreshThumb(bgErase.layer);
                    bgErase = null;
                }

                if (geo) {
                    cursorPainter.clearRect(0, 0, this.width, this.height);
                    geo = null;
                }

                if (pan) {
                    pan = null;
                    if (stageEl) stageEl.classList.remove('panning');
                }
            },

            onClick: function (event) {
                if (this.activeTool != 'resize') return;

                // 面板方向 + alt/右键反向
                var isReduce = this.resize_direction == 'reduce';

                if (event.altKey || event.button == 2) isReduce = !isReduce;

                this.zoomAt(event, this.pointFromEvent(event), isReduce);
            },

            /**
             * ------------------------------
             * 视图（抓手 / 缩放）
             * ------------------------------
             */

            // 移动内容（修改图层偏移，不修改位图）
            doMove: function (dx, dy) {
                var layer = this.ensureVisibleLayer();

                if (!layer) return;

                layer.x += dx;
                layer.y += dy;

                this.renderAll();
            },

            // 以光标为锚点缩放
            zoomAt: function (event, p, isReduce) {
                var velocity = +this.resize_velocity;

                if (!isFinite(velocity) || velocity <= 0) velocity = 0.1;

                var stageRect = stageEl.getBoundingClientRect();
                var mx = event.clientX - stageRect.left;
                var my = event.clientY - stageRect.top;

                var result = zoomAnchor({
                    scale: this.scale,
                    factor: isReduce ? 1 / (1 + velocity) : 1 + velocity,
                    x: mx,
                    y: my,
                    point: p
                });

                if (!result) return;

                this.scale = result.scale;
                this.left = result.left;
                this.top = result.top;
                this.zoomText = Math.round(result.scale * 100) + "%";
            },

            // 恢复缩放
            resetSize: function () {
                this.scale = 1;
                this.left = 0;
                this.top = 0;
                this.zoomText = "100%";
            },

            // 适应窗口
            fitView: function () {
                if (!stageEl) return;

                var result = fitViewCalc({
                    stageWidth: stageEl.clientWidth,
                    stageHeight: stageEl.clientHeight,
                    width: this.width,
                    height: this.height
                });

                if (!result) return;

                this.scale = result.scale;
                this.left = result.left;
                this.top = result.top;
                this.zoomText = Math.round(result.scale * 100) + "%";
            },

            /**
             * ------------------------------
             * 光标
             * ------------------------------
             */

            drawCursor: function (p) {
                if (!cursorPainter) return;

                cursorPainter.clearRect(0, 0, this.width, this.height);

                var tool = this.activeTool;

                cursorPainter.config({
                    fillStyle: "black",
                    strokeStyle: "black",
                    shadowColor: "white",
                    shadowBlur: 2
                });

                drawToolCursor(cursorPainter, p, {
                    tool: tool,
                    eraserSize: this.eraser_size,
                    painterSize: this.painter_size,
                    eraserBgSize: this.eraser_bg_size,
                    textSize: this.text_size,
                    textValign: this.text_valign
                });
            },

            /**
             * ------------------------------
             * 画笔 / 橡皮擦
             * ------------------------------
             */

            startStroke: function (p, mode) {
                var layer = this.ensureDrawLayer();

                if (!layer) return;

                var radius = Math.max(1, +(mode == 'erase' ? this.eraser_size : this.painter_size) || 10);

                stroke = {
                    layer: layer,
                    last: p,
                    radius: radius,
                    mode: mode
                };

                this.drawSegment(layer, p, p, radius, mode);
                this.scheduleRender(pointsRect(p, p, radius + 3));
            },

            drawSegment: function (layer, from, to, radius, mode) {
                var ctx = layer.canvas.getContext('2d');

                ctx.save();
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.lineWidth = radius * 2;

                if (mode == 'erase') {
                    ctx.globalCompositeOperation = "destination-out";
                    ctx.strokeStyle = "#000";
                } else {
                    ctx.globalCompositeOperation = "source-over";
                    ctx.strokeStyle = this.forecolor;
                }

                ctx.beginPath();
                ctx.moveTo(from.x - layer.x, from.y - layer.y);
                ctx.lineTo(to.x - layer.x, to.y - layer.y);
                ctx.stroke();

                ctx.restore();
            },

            /**
             * ------------------------------
             * 背景橡皮擦（取样 + 容差）
             * ------------------------------
             */

            startBgErase: function (p) {
                var layer = this.ensureDrawLayer();

                if (!layer) return;

                var color = pickColor(
                    layer.canvas.getContext('2d'),
                    p.x - layer.x,
                    p.y - layer.y
                );

                // 透明像素没有可擦除的颜色
                if (!color) return;

                bgErase = {
                    layer: layer,
                    sample: color,
                    last: p,
                    mode: this.eraser_bg_sample,
                    radius: clamp(+this.eraser_bg_size || 10, 1, 200)
                };

                this.eraseBgSegment(bgErase, p, p);
            },

            updateBgSample: function (state, p) {
                var layer = state.layer;
                var color = pickColor(
                    layer.canvas.getContext('2d'),
                    p.x - layer.x,
                    p.y - layer.y
                );

                if (color) state.sample = color;
            },

            eraseBgSegment: function (state, from, to) {
                var layer = state.layer;

                var box = eraseSegment(layer.canvas.getContext('2d'), {
                    from: from,
                    to: to,
                    sample: state.sample,
                    radius: state.radius,
                    tolerance: this.eraser_bg_tolerance,
                    origin: { x: layer.x, y: layer.y }
                });

                if (!box) return;

                this.scheduleRender({
                    x: box.x + layer.x,
                    y: box.y + layer.y,
                    width: box.width,
                    height: box.height
                });
            },

            /**
             * ------------------------------
             * 几何绘制
             * ------------------------------
             */

            drawGeometryPreview: function (p) {
                cursorPainter.clearRect(0, 0, this.width, this.height);

                cursorPainter.config({
                    shadowColor: "white",
                    shadowBlur: 2
                });

                this.drawGeometryShape(cursorPainter.painter, geo.start, p, {
                    shift: geo.shift,
                    alt: geo.alt,
                    preview: true
                });
            },

            commitGeometry: function () {
                if (!geo || !geo.layer) return;

                var dx = geo.current.x - geo.start.x;
                var dy = geo.current.y - geo.start.y;

                cursorPainter.clearRect(0, 0, this.width, this.height);

                if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

                var layer = geo.layer;
                var ctx = layer.canvas.getContext('2d');
                var start = { x: geo.start.x - layer.x, y: geo.start.y - layer.y };
                var end = { x: geo.current.x - layer.x, y: geo.current.y - layer.y };

                var box = this.drawGeometryShape(ctx, start, end, {
                    shift: geo.shift,
                    alt: geo.alt,
                    preview: false
                });

                this.scheduleRender({
                    x: box.x + layer.x,
                    y: box.y + layer.y,
                    width: box.width,
                    height: box.height
                });

                this.flushRender();
                this.refreshThumb(layer);
            },

            // 绘制几何图形（返回包围盒）
            drawGeometryShape: function (ctx, start, end, opts) {
                opts = opts || {};

                return drawShape(ctx, start, end, {
                    shape: this.geo_shape,
                    lineWidth: this.geo_line_width,
                    fill: this.geo_fill,
                    forecolor: this.forecolor,
                    backcolor: this.backcolor,
                    shift: opts.shift,
                    alt: opts.alt,
                    preview: opts.preview
                });
            },

            /**
             * ------------------------------
             * 文字
             * ------------------------------
             */

            openText: function (p) {
                var _this = this;

                noDialog = false;

                this.$openDialog(lazyDialogs.text, {
                    size: +this.text_size || 16,
                    color: this.forecolor
                }).then(function (data) {
                    var layer = _this.ensureDrawLayer();

                    if (!layer) return;

                    _this.drawText(layer, p, data.content, +data.size || 16, data.color, _this.text_align, _this.text_valign);
                }).catch(function () {
                    // 取消操作
                }).finally(function () {
                    noDialog = true;
                });
            },

            drawText: function (layer, p, content, size, color, align, valign) {
                var box = drawTextBlock(layer.canvas.getContext('2d'), {
                    point: { x: p.x - layer.x, y: p.y - layer.y },
                    content: content,
                    size: size,
                    color: color,
                    align: align,
                    valign: valign,
                    fallbackColor: this.forecolor
                });

                this.scheduleRender({
                    x: box.x + layer.x,
                    y: box.y + layer.y,
                    width: box.width,
                    height: box.height
                });

                this.flushRender();
                this.refreshThumb(layer);
            },

            /**
             * ------------------------------
             * 窗口 / 弹框
             * ------------------------------
             */

            triggleBtn: function (event, target) {
                this._refs[target.getAttribute('tag')].value.click();
            },

            // 下拉框选择（select 不能用 ui-model，会把选项文本吃掉）
            changeSelect: function (event, target) {
                var tag = target.getAttribute('tag');

                if (tag) this[tag] = target.value;
            },

            // 新窗口初始化处理
            initWin: function (name, data) {
                wins[name] = data;
                this.isMenuOpen[name] = true;

                // 统一的数据反馈
                var _this = this;
                data.instance.callback = function (key, value) {
                    // 图层面板命令
                    if (key == 'layerCommand') {
                        _this.layerCommand(value);
                        return;
                    }

                    _this[key] = value;

                    // 工具切换后清理当前操作状态
                    if (key == 'activeTool') _this.onToolChange();
                }

                if (name == 'layer') {
                    layerRootEl = data.instance._refs.layerList.value;
                }
            },

            onToolChange: function () {
                mouseIsDown = false;

                if (stroke) {
                    this.flushRender();
                    this.refreshThumb(stroke.layer);
                    stroke = null;
                }

                if (bgErase) {
                    this.flushRender();
                    this.refreshThumb(bgErase.layer);
                    bgErase = null;
                }

                if (geo) {
                    cursorPainter.clearRect(0, 0, this.width, this.height);
                    geo = null;
                }

                if (pan) {
                    pan = null;
                    if (stageEl) stageEl.classList.remove('panning');
                }

                cursorPainter.clearRect(0, 0, this.width, this.height);
            },

            // 窗口控制
            toggleWin: function (event, target) {
                var winName = isString(event) ? event : target.getAttribute('tag');

                // 如果已经加载，切换
                if (wins[winName]) {
                    wins[winName].el.style.display = this.isMenuOpen[winName] ? "none" : "";
                    this.isMenuOpen[winName] = !this.isMenuOpen[winName];
                }

                // 否则打开
                else {
                    var _this = this;
                    this.$openWin(lazyWins[winName]).then(function (data) {
                        _this.initWin(winName, data);
                    });
                }
            },

            /**
             * ------------------------------
             * 图像 / 画布
             * ------------------------------
             */

            // 图像 / 画布大小
            editCanvasSize: function () {
                var _this = this;
                noDialog = false;

                this.$openDialog(lazyDialogs.size, {
                    title: "画布大小",
                    width: this.width,
                    height: this.height
                }).then(function (data) {

                    // 计算内容的对齐方式
                    var offset = contentOffset(
                        data.changeType,
                        _this.width,
                        _this.height,
                        data.width,
                        data.height
                    );

                    // 只移动各层的位置，内容一个像素都不重画
                    for (var i = 0; i < _this.layers.length; i++) {
                        _this.layers[i].x += offset.left;
                        _this.layers[i].y += offset.top;
                    }

                    _this.resizeStage(data.width, data.height);

                }).catch(function () {
                    // 取消操作
                }).finally(function () {
                    noDialog = true;
                });
            },

            // 图像 / 图像大小
            editImageSize: function () {
                var _this = this;
                noDialog = false;

                this.$openDialog(lazyDialogs.size, {
                    title: "图像大小",
                    width: this.width,
                    height: this.height
                }).then(function (data) {
                    var oldWidth = _this.width;
                    var oldHeight = _this.height;
                    var scaleX = data.width / oldWidth;
                    var scaleY = data.height / oldHeight;
                    var i, layer, oldCanvas, newCanvas;

                    // 逐个图层缩放（同步，保证顺序）
                    for (i = 0; i < _this.layers.length; i++) {
                        layer = _this.layers[i];
                        oldCanvas = layer.canvas;

                        newCanvas = resample(oldCanvas, data.width, data.height);

                        layer.canvas = newCanvas;
                        layer.painter = canvasRender(newCanvas);

                        // 偏移一起缩放
                        layer.x = layer.x * scaleX;
                        layer.y = layer.y * scaleY;

                        _this.refreshThumb(layer);
                    }

                    _this.resizeStage(data.width, data.height);

                }).catch(function () {
                    // 取消操作
                }).finally(function () {
                    noDialog = true;
                });
            },

            // 追加新图层
            // 图层在数组中的位置
            layerIndex: function (layer) {
                for (var i = 0; i < this.layers.length; i++) {
                    if (this.layers[i] === layer) return i;
                }
                return -1;
            },

            // 选中图层
            activateLayer: function (layer) {
                for (var i = 0; i < this.layers.length; i++) {
                    this.layers[i].rootEl.setAttribute('active', 'no');
                }
                layer.rootEl.setAttribute('active', 'yes');
            },

            // 离指定位置最近的可见图层
            nearestVisible: function (index, skipHiddenSelf) {
                var i = nearestVisibleIndex(this.layers, index, skipHiddenSelf);

                return i < 0 ? null : this.layers[i];
            },

            // 第一个可见图层
            firstVisible: function () {
                var i = firstVisibleIndex(this.layers);

                return i < 0 ? null : this.layers[i];
            },

            // 取可见图层（隐藏层自动切到最近可见层，没有就返回 null）
            ensureVisibleLayer: function () {
                var layer = this.getActiveLayer();
                var index, target;

                if (!layer) return null;
                if (!layer.hidden) return layer;

                index = this.layerIndex(layer);
                target = this.nearestVisible(index, true) || this.firstVisible();

                if (target) {
                    this.activateLayer(target);
                    return target;
                }

                return null;
            },

            // 取绘制图层（全部隐藏时自动新建一层）
            ensureDrawLayer: function () {
                var layer = this.ensureVisibleLayer();

                if (!layer) layer = this.addLayer();

                return layer;
            },

            // 显示 / 隐藏
            toggleLayer: function (layer) {
                layer.hidden = !layer.hidden;
                layer.rootEl.setAttribute('hidden', layer.hidden ? 'yes' : 'no');

                // 隐藏当前层后切到最近可见层
                if (layer.hidden && layer.rootEl.getAttribute('active') == 'yes') {
                    var target = this.nearestVisible(this.layerIndex(layer), true);

                    if (target) this.activateLayer(target);
                }

                this.renderAll();
            },

            // 新增图层（当前层上方）
            addLayer: function () {
                var active = this.getActiveLayer();
                var index = active ? this.layerIndex(active) : 0;
                var canvas = document.createElement('canvas');

                canvas.width = this.width;
                canvas.height = this.height;

                this.appendLayer(canvas, '图层 ' + (++layerNameSeq), index);

                // 滚动到可见
                var el = this.layers[index] && this.layers[index].rootEl;
                if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });

                return this.layers[index];
            },

            // 调整顺序：dir = -1 上移 / +1 下移
            moveLayer: function (index, dir) {
                var to = index + dir;

                if (index < 0 || index >= this.layers.length) return;
                if (to < 0 || to >= this.layers.length) return;

                var tmp = this.layers[index];
                this.layers[index] = this.layers[to];
                this.layers[to] = tmp;

                // 按数组顺序重排节点（复用节点，事件不丢）
                for (var i = 0; i < this.layers.length; i++) {
                    layerRootEl.appendChild(this.layers[i].rootEl);
                }

                this.renderAll();
            },

            // 删除图层
            removeLayer: function (index) {
                if (this.layers.length <= 1) return;

                var layer = this.layers[index];

                if (!layer) return;

                var wasActive = layer.rootEl.getAttribute('active') == 'yes';

                this.layers.splice(index, 1);
                remove(layer.rootEl);

                // 删除当前层后：优先选下方，其次上方
                if (wasActive) {
                    var next = this.layers[index] || this.layers[index - 1];

                    if (next) this.activateLayer(next);
                }

                this.renderAll();
            },

            // 图层面板发来的命令
            layerCommand: function (data) {
                if (!data) return;

                if (data.action == 'add') return this.addLayer();

                var index = -1;

                for (var i = 0; i < this.layers.length; i++) {
                    if (this.layers[i].id == data.id) index = i;
                }

                if (index < 0) return;

                if (data.action == 'move-up') this.moveLayer(index, -1);
                else if (data.action == 'move-down') this.moveLayer(index, 1);
                else if (data.action == 'remove') this.removeLayer(index);
            },

            appendLayer: function (newLayerCanvas, name, insertIndex) {
                var _this = this;

                if (typeof insertIndex != 'number') insertIndex = 0;

                var layer = {
                    id: 'layer-' + (++layerSeq),
                    canvas: newLayerCanvas,
                    x: 0,
                    y: 0,
                    hidden: false
                };

                layer.painter = canvasRender(layer.canvas);
                this.layers.splice(insertIndex, 0, layer);

                // 追加图层节点：眼睛 / 缩略图 / 名称
                var layerEl = document.createElement('li');
                var eyeEl = document.createElement('span');
                var iconEl = document.createElement('i');
                var textEl = document.createElement('span');

                layerEl.setAttribute('data-id', layer.id);
                layerEl.setAttribute('hidden', 'no');

                eyeEl.className = 'eye';
                eyeEl.title = '显示/隐藏';

                iconEl.className = 'thumb';
                textEl.className = 'name';

                layerEl.appendChild(eyeEl);
                layerEl.appendChild(iconEl);
                layerEl.appendChild(textEl);

                layerRootEl.insertBefore(layerEl, layerRootEl.children[insertIndex] || null);

                textEl.innerText = name;

                layer.rootEl = layerEl;
                layer.iconEl = iconEl;
                layer.eyeEl = eyeEl;
                layer.textEl = textEl;

                // 点击行：选中（隐藏层不可选中）
                layerEl.addEventListener('click', function () {
                    if (layer.hidden) return;

                    _this.activateLayer(layer);
                });

                // 点击眼睛：只切换显示/隐藏，不改变选中
                eyeEl.addEventListener('click', function (event) {
                    event.stopPropagation();
                    _this.toggleLayer(layer);
                });

                layerEl.click();

                this.renderAll();
                this.refreshThumb(layer);
            },

            // 导入或打开图片
            openImage: function (event, target) {
                var _this = this;
                var files = target.files;

                if (!files || !files.length) return;

                var handle = function (file) {
                    var reader = new FileReader();

                    reader.onload = function () {
                        var image = new Image();

                        image.onload = function () {
                            var newLayerCanvas;

                            // 置入：在原有内容上居中新增，不改变画布大小
                            if (target.getAttribute('flag') == 'append') {
                                var left = (_this.width - image.width) * 0.5;
                                var top = (_this.height - image.height) * 0.5;
                                newLayerCanvas = imageToCanvas(image, left, top, _this.width, _this.height);
                            }

                            // 打开：重置整个文档
                            else {
                                newLayerCanvas = imageToCanvas(image);

                                layerRootEl.innerHTML = "";
                                _this.layers = [];

                                _this.scale = 1;
                                _this.left = 0;
                                _this.top = 0;
                                _this.zoomText = "100%";

                                _this.resizeStage(image.width, image.height);
                            }

                            _this.appendLayer(newLayerCanvas, file.name);
                        };

                        image.src = reader.result;
                    };

                    reader.readAsDataURL(file);
                };

                for (var i = 0; i < files.length; i++) {
                    handle(files[i]);
                }

                // 允许重复选择同一文件
                target.value = "";
            },

            // 保存图片
            saveImage: function () {
                var _this = this;
                var name = this.layers.length > 0 ? this.layers[0].textEl.innerText : "未命名";

                noDialog = false;

                this.$openDialog(lazyDialogs.save, {
                    painter: painter,
                    name: name,
                    width: this.width,
                    height: this.height
                }).then(function (data) {
                    var btn = document.createElement('a');
                    var format = data.format[0];
                    var url;

                    // jpeg 不支持透明，先铺白底
                    if (format == 'image/jpeg') {
                        var source = painter.painter.canvas;
                        var temp = document.createElement('canvas');

                        temp.width = source.width;
                        temp.height = source.height;

                        var ctx = temp.getContext('2d');
                        ctx.fillStyle = "#ffffff";
                        ctx.fillRect(0, 0, temp.width, temp.height);
                        ctx.drawImage(source, 0, 0);

                        url = temp.toDataURL("image/jpeg");
                    } else {
                        url = painter.toDataURL(format);
                    }

                    btn.href = url;
                    btn.download = data.name + "." + data.format[1];
                    btn.click();

                }).catch(function () {
                    // 取消操作
                }).finally(function () {
                    noDialog = true;
                });
            }
        }
    };
};
