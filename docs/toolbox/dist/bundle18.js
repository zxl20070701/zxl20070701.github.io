
/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/index.js
/*****************************************************************/
window.__pkg__bundleSrc__['83']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('191');
var template =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('192');


__pkg__scope_args__=window.__pkg__getBundle('193');
var lazyDialogs =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('197');
var lazyWins =__pkg__scope_args__.default;


__pkg__scope_args__=window.__pkg__getBundle('200');
var imageToCanvas =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('155');
var canvasRender =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('184');
var getKeyCode =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('22');
var bind =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('34');
var remove =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('32');
var isString =__pkg__scope_args__.default;


__pkg__scope_args__=window.__pkg__getBundle('201');
var clamp=__pkg__scope_args__.clamp;

__pkg__scope_args__=window.__pkg__getBundle('202');
var mergeRect=__pkg__scope_args__.mergeRect;
var pointsRect=__pkg__scope_args__.pointsRect;

__pkg__scope_args__=window.__pkg__getBundle('203');
var pickColor=__pkg__scope_args__.pickColor;
var eraseSegment=__pkg__scope_args__.eraseSegment;

__pkg__scope_args__=window.__pkg__getBundle('204');
var drawShape =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('205');
var drawTextBlock =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('206');
var composite =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('207');
var nearestVisibleIndex=__pkg__scope_args__.nearestVisibleIndex;
var firstVisibleIndex=__pkg__scope_args__.firstVisibleIndex;

__pkg__scope_args__=window.__pkg__getBundle('208');
var contentOffset=__pkg__scope_args__.contentOffset;
var resample=__pkg__scope_args__.resample;

__pkg__scope_args__=window.__pkg__getBundle('209');
var drawToolCursor =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('210');
var zoomAnchor=__pkg__scope_args__.zoomAnchor;
var fitView as fitViewCalc=__pkg__scope_args__.fitView as fitViewCalc;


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

__pkg__scope_bundle__.default= function (obj, props) {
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


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/index.html
/*****************************************************************/
window.__pkg__bundleSrc__['191']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= [{"type":"tag","name":"root","attrs":{},"childNodes":[1,4,46,148]},{"type":"tag","name":"div","attrs":{"class":"no-view"},"childNodes":[2,3]},{"type":"tag","name":"input","attrs":{"type":"file","ref":"imgFile1","flag":"import","ui-on:change":"openImage","accept":"image/*"},"childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"file","ref":"imgFile2","flag":"append","ui-on:change":"openImage","accept":"image/*","multiple":""},"childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"menu","ui-dragdrop:desktop":""},"childNodes":[5,7,41]},{"type":"tag","name":"h2","attrs":{},"childNodes":[6]},{"type":"text","content":"图片编辑器","childNodes":[]},{"type":"tag","name":"ul","attrs":{},"childNodes":[8,21,31]},{"type":"tag","name":"li","attrs":{},"childNodes":[9,11]},{"type":"tag","name":"label","attrs":{},"childNodes":[10]},{"type":"text","content":"文件","childNodes":[]},{"type":"tag","name":"ul","attrs":{},"childNodes":[12,15,18]},{"type":"tag","name":"li","attrs":{},"childNodes":[13]},{"type":"tag","name":"label","attrs":{"tag":"imgFile1","ui-on:click":"triggleBtn"},"childNodes":[14]},{"type":"text","content":"打开","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[16]},{"type":"tag","name":"label","attrs":{"ui-on:click":"saveImage"},"childNodes":[17]},{"type":"text","content":"保存","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[19]},{"type":"tag","name":"label","attrs":{"tag":"imgFile2","ui-on:click":"triggleBtn"},"childNodes":[20]},{"type":"text","content":"置入","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[22,24]},{"type":"tag","name":"label","attrs":{},"childNodes":[23]},{"type":"text","content":"图像","childNodes":[]},{"type":"tag","name":"ul","attrs":{},"childNodes":[25,28]},{"type":"tag","name":"li","attrs":{},"childNodes":[26]},{"type":"tag","name":"label","attrs":{"ui-on:click":"editCanvasSize"},"childNodes":[27]},{"type":"text","content":"画布大小","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[29]},{"type":"tag","name":"label","attrs":{"ui-on:click":"editImageSize"},"childNodes":[30]},{"type":"text","content":"图像大小","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[32,34]},{"type":"tag","name":"label","attrs":{},"childNodes":[33]},{"type":"text","content":"窗口","childNodes":[]},{"type":"tag","name":"ul","attrs":{},"childNodes":[35,38]},{"type":"tag","name":"li","attrs":{},"childNodes":[36]},{"type":"tag","name":"label","attrs":{"ui-on:click":"toggleWin","tag":"layer","ui-bind:active":"isMenuOpen.layer?'yes':'no'"},"childNodes":[37]},{"type":"text","content":"图层","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[39]},{"type":"tag","name":"label","attrs":{"ui-on:click":"toggleWin","tag":"tool","ui-bind:active":"isMenuOpen.tool?'yes':'no'"},"childNodes":[40]},{"type":"text","content":"工具箱","childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"win-btns"},"childNodes":[42,44]},{"type":"tag","name":"button","attrs":{"class":"min","ui-on:click.stop":"$minView"},"childNodes":[43]},{"type":"text","content":"最小化","childNodes":[]},{"type":"tag","name":"button","attrs":{"class":"close","ui-on:click.stop":"$closeView"},"childNodes":[45]},{"type":"text","content":"关闭","childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"tool-config"},"childNodes":[47,51,55,71,75,79,98,123]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='move'?'yes':'no'"},"childNodes":[48]},{"type":"tag","name":"li","attrs":{},"childNodes":[49,50]},{"type":"text","content":"移动距离：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"move_size"},"childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='eraser'?'yes':'no'"},"childNodes":[52]},{"type":"tag","name":"li","attrs":{},"childNodes":[53,54]},{"type":"text","content":"半径：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"eraser_size"},"childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='eraser-bg'?'yes':'no'"},"childNodes":[56,59,64]},{"type":"tag","name":"li","attrs":{},"childNodes":[57,58]},{"type":"text","content":"半径：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"eraser_bg_size"},"childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[60,61,62]},{"type":"text","content":"容差：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"eraser_bg_tolerance"},"childNodes":[]},{"type":"tag","name":"span","attrs":{"class":"tip"},"childNodes":[63]},{"type":"text","content":"(0-255)","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[65,66]},{"type":"text","content":"取样：","childNodes":[]},{"type":"tag","name":"select","attrs":{"tag":"eraser_bg_sample","ui-on:change":"changeSelect"},"childNodes":[67,69]},{"type":"tag","name":"option","attrs":{"value":"once","selected":""},"childNodes":[68]},{"type":"text","content":"按下时取样","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"continue"},"childNodes":[70]},{"type":"text","content":"连续取样","childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='drap'?'yes':'no'"},"childNodes":[72]},{"type":"tag","name":"li","attrs":{},"childNodes":[73,74]},{"type":"text","content":"移动距离：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"drap_size"},"childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='painter'?'yes':'no'"},"childNodes":[76]},{"type":"tag","name":"li","attrs":{},"childNodes":[77,78]},{"type":"text","content":"半径：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"painter_size"},"childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='resize'?'yes':'no'"},"childNodes":[80,86,89,92,95]},{"type":"tag","name":"li","attrs":{},"childNodes":[81,82,83,84,85]},{"type":"text","content":"方向：","childNodes":[]},{"type":"tag","name":"input","attrs":{"ui-model":"resize_direction","type":"radio","name":"resize_direction","value":"amplify"},"childNodes":[]},{"type":"text","content":"放大","childNodes":[]},{"type":"tag","name":"input","attrs":{"ui-model":"resize_direction","type":"radio","name":"resize_direction","value":"reduce"},"childNodes":[]},{"type":"text","content":"缩小","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[87,88]},{"type":"text","content":"速度：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"resize_velocity"},"childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[90,91]},{"type":"text","content":"当前：","childNodes":[]},{"type":"tag","name":"span","attrs":{"ui-bind":"zoomText","class":"zoom-text"},"childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[93]},{"type":"tag","name":"button","attrs":{"ui-on:click":"resetSize"},"childNodes":[94]},{"type":"text","content":"恢复尺寸","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[96]},{"type":"tag","name":"button","attrs":{"ui-on:click":"fitView"},"childNodes":[97]},{"type":"text","content":"适应窗口","childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='text'?'yes':'no'"},"childNodes":[99,102,111,120]},{"type":"tag","name":"li","attrs":{},"childNodes":[100,101]},{"type":"text","content":"文字大小：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"text_size"},"childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[103,104]},{"type":"text","content":"水平对齐：","childNodes":[]},{"type":"tag","name":"select","attrs":{"tag":"text_align","ui-on:change":"changeSelect"},"childNodes":[105,107,109]},{"type":"tag","name":"option","attrs":{"value":"left","selected":""},"childNodes":[106]},{"type":"text","content":"左","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"center"},"childNodes":[108]},{"type":"text","content":"居中","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"right"},"childNodes":[110]},{"type":"text","content":"右","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[112,113]},{"type":"text","content":"垂直对齐：","childNodes":[]},{"type":"tag","name":"select","attrs":{"tag":"text_valign","ui-on:change":"changeSelect"},"childNodes":[114,116,118]},{"type":"tag","name":"option","attrs":{"value":"top"},"childNodes":[115]},{"type":"text","content":"上","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"center","selected":""},"childNodes":[117]},{"type":"text","content":"居中","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"bottom"},"childNodes":[119]},{"type":"text","content":"下","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[121]},{"type":"tag","name":"span","attrs":{"class":"tip"},"childNodes":[122]},{"type":"text","content":"点击位置即对齐基准点，默认左对齐、垂直居中","childNodes":[]},{"type":"tag","name":"ul","attrs":{"ui-bind:active":"activeTool=='geometry'?'yes':'no'"},"childNodes":[124,135,138,145]},{"type":"tag","name":"li","attrs":{},"childNodes":[125,126]},{"type":"text","content":"形状：","childNodes":[]},{"type":"tag","name":"select","attrs":{"tag":"geo_shape","ui-on:change":"changeSelect"},"childNodes":[127,129,131,133]},{"type":"tag","name":"option","attrs":{"value":"rect","selected":""},"childNodes":[128]},{"type":"text","content":"矩形","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"ellipse"},"childNodes":[130]},{"type":"text","content":"椭圆","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"line"},"childNodes":[132]},{"type":"text","content":"直线","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"arrow"},"childNodes":[134]},{"type":"text","content":"箭头","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[136,137]},{"type":"text","content":"线宽：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"geo_line_width"},"childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[139,140]},{"type":"text","content":"填充：","childNodes":[]},{"type":"tag","name":"select","attrs":{"tag":"geo_fill","ui-on:change":"changeSelect"},"childNodes":[141,143]},{"type":"tag","name":"option","attrs":{"value":"no","selected":""},"childNodes":[142]},{"type":"text","content":"否","childNodes":[]},{"type":"tag","name":"option","attrs":{"value":"yes"},"childNodes":[144]},{"type":"text","content":"是","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[146]},{"type":"tag","name":"span","attrs":{"class":"tip"},"childNodes":[147]},{"type":"text","content":"描边取前景色，填充取背景色；Shift 等比，Alt 从中心","childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"image","ref":"editorView","ui-bind:data-tool":"activeTool","ui-bind:data-zoom":"resize_direction"},"childNodes":[149,150]},{"type":"tag","name":"canvas","attrs":{"ref":"mycanvas","ui-bind:style":"'transform:scale('+scale+');left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px;'"},"childNodes":[]},{"type":"tag","name":"canvas","attrs":{"ref":"mycursor","ui-bind:style":"'pointer-events:none;transform:scale('+scale+');left:'+left+'px;top:'+top+'px;width:'+width+'px;height:'+height+'px;'"},"childNodes":[]}]

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/index.scss
/*****************************************************************/
window.__pkg__bundleSrc__['192']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    var styleElement = document.createElement('style');
var head = document.head || document.getElementsByTagName('head')[0];
styleElement.innerHTML = "\n [page-view=\"image-editor\"]{\n\nwidth: calc(100vw - 160px);\n\nheight: calc(100vh - 70px);\n\nleft: 80px;\n\ntop: 20px;\n\n}\n\n [page-view=\"image-editor\"] .no-view{\n\ndisplay: none;\n\n}\n\n [page-view=\"image-editor\"][focus=\"no\"]>div.menu{\n\nbackground-color: #afbabe;\n\n}\n\n [page-view=\"image-editor\"]>div.menu{\n\nbackground-color: #cad6db;\n\nborder-bottom: 1px solid gray;\n\nposition: relative;\n\ntop: 0;\n\nleft: 0;\n\nwidth: 100%;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>h2, [page-view=\"image-editor\"]>div.menu ul{\n\nvertical-align: top;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>h2{\n\nfont-size: 12px;\n\ndisplay: inline-block;\n\nheight: 30px;\n\nline-height: 30px;\n\nbackground-image: url('./image-editor.png');\n\nbackground-size: auto 70%;\n\nbackground-repeat: no-repeat;\n\nbackground-position: 5px center;\n\npadding-left: 30px;\n\npadding-right: 10px;\n\nborder-right: 1px solid #cccccc;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul{\n\ndisplay: inline-block;\n\nline-height: 30px;\n\nfont-size: 12px;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul label{\n\ncursor: pointer;\n\npadding: 0 5px;\n\ndisplay: block;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul label>span{\n\nfloat: right;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul ul label{\n\npadding-left: 20px;\n\nbackground-repeat: no-repeat;\n\nbackground-position: left center;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul ul label[active='yes']{\n\nbackground-image: url('./right.png');\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul li:hover{\n\nbackground-color: #cfd3d5;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul li:hover>ul{\n\ndisplay: block;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul li.split-line{\n\nbackground-color: #ebedee;\n\nheight: 1px;\n\nmargin: 2px 0;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul ul{\n\ndisplay: none;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul>li{\n\ndisplay: inline-block;\n\nmargin-left: 10px;\n\nposition: relative;\n\n}\n\n [page-view=\"image-editor\"]>div.menu>ul>li>ul{\n\nposition: absolute;\n\nborder: 1px solid gray;\n\nborder-radius: 5px;\n\nwidth: 100px;\n\ntop: 25px;\n\nleft: -5px;\n\nbackground-color: white;\n\npadding: 5px 0;\n\nz-index: 1;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config{\n\nborder-bottom: 1px solid #ccc;\n\nheight: 50px;\n\nline-height: 50px;\n\nposition: relative;\n\ntop: 0;\n\nwidth: 100%;\n\nfont-size: 12px;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul{\n\ndisplay: none;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul[active='yes']{\n\ndisplay: block;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li{\n\npadding-left: 20px;\n\ndisplay: inline-block;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li>input[type=\"text\"]{\n\nwidth: 50px;\n\nborder-radius: 5px;\n\npadding:3px 5px;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li>input[type='radio']{\n\nvertical-align: sub;\n\nmargin-left: 10px;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li>select{\n\nborder-radius: 5px;\n\npadding: 2px 4px;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li>button{\n\noutline: none;\n\nborder: none;\n\nbackground-color: black;\n\ncolor: white;\n\nfont-size: 12px;\n\nborder-radius: 5px;\n\ncursor: pointer;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li .tip{\n\ncolor: #888888;\n\nfont-size: 11px;\n\n}\n\n [page-view=\"image-editor\"]>div.tool-config>ul>li .zoom-text{\n\ndisplay: inline-block;\n\nmin-width: 42px;\n\ncolor: #333333;\n\n}\n\n [page-view=\"image-editor\"]>div.image{\n\nwidth: 100%;\n\nheight: calc(100% - 80px);\n\noverflow: hidden;\n\nposition: relative;\n\ntop: 0;\n\ncursor: default;\n\n}\n\n/* // 各工具的光标（自绘光标，隐藏系统光标） */\n\n [page-view=\"image-editor\"]>div.image[data-tool='move'], [page-view=\"image-editor\"]>div.image[data-tool='painter'], [page-view=\"image-editor\"]>div.image[data-tool='eraser'], [page-view=\"image-editor\"]>div.image[data-tool='eraser-bg'], [page-view=\"image-editor\"]>div.image[data-tool='text'], [page-view=\"image-editor\"]>div.image[data-tool='geometry']{\n\ncursor: none;\n\n}\n\n [page-view=\"image-editor\"]>div.image[data-tool='drap']{\n\ncursor: grab;\n\n}\n\n [page-view=\"image-editor\"]>div.image[data-tool='resize']{\n\ncursor: zoom-in;\n\n}\n\n [page-view=\"image-editor\"]>div.image[data-tool='resize'][data-zoom='reduce']{\n\ncursor: zoom-out;\n\n}\n\n/* // 光标移出画布范围时交还系统光标 */\n\n [page-view=\"image-editor\"]>div.image.outside-canvas{\n\ncursor: default;\n\n}\n\n [page-view=\"image-editor\"]>div.image.outside-canvas[data-tool='drap']{\n\ncursor: grab;\n\n}\n\n [page-view=\"image-editor\"]>div.image.outside-canvas[data-tool='resize']{\n\ncursor: zoom-in;\n\n}\n\n [page-view=\"image-editor\"]>div.image.outside-canvas[data-tool='resize'][data-zoom='reduce']{\n\ncursor: zoom-out;\n\n}\n\n/* // 平移过程中优先保持抓手 */\n\n [page-view=\"image-editor\"]>div.image.panning{\n\ncursor: grabbing;\n\n}\n\n [page-view=\"image-editor\"]>div.image>canvas{\n\nposition: absolute;\n\noutline: 1px solid #ccc;\n\ncursor: inherit;\n\ntransform-origin: 0 0;\n\n}\n\n [page-view=\"image-editor\"]>div.image>canvas:first-child{\n\nbackground-image: url('./mosaic.png');\n\n}\n";
styleElement.setAttribute('type', 'text/css');head.appendChild(styleElement);

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/dialogs/lazy-load
/*****************************************************************/
window.__pkg__bundleSrc__['193']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= {

    // 画布或图像大小
    size: function () {
        return window.__pkg__getLazyBundle('./dist/bundle55.js','194')
    },

    // 保存
    save: function () {
        return window.__pkg__getLazyBundle('./dist/bundle56.js','195')
    },

    // 文字
    text: function () {
        return window.__pkg__getLazyBundle('./dist/bundle57.js','196')
    }

};

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/wins/lazy-load
/*****************************************************************/
window.__pkg__bundleSrc__['197']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= {

    // 工具箱
    tool: function () {
        return window.__pkg__getLazyBundle('./dist/bundle58.js','198')
    },

    // 图层
    layer: function () {
        return window.__pkg__getLazyBundle('./dist/bundle59.js','199')
    }

};

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/imageToCanvas
/*****************************************************************/
window.__pkg__bundleSrc__['200']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= function (image, left, top, width, height) {
    left = left || 0;
    top = top || 0;
    width = width || image.width;
    height = height || image.height;

    var canvas = document.createElement('canvas');

    canvas.setAttribute('width', width + "");
    canvas.setAttribute('height', height + "");

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    var painter = canvas.getContext('2d');
    painter.drawImage(image, 0, 0, image.width, image.height, left, top, image.width, image.height);

    return canvas;
};

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/canvas/index
/*****************************************************************/
window.__pkg__bundleSrc__['155']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('156');
var initText=__pkg__scope_args__.initText;
var initArc=__pkg__scope_args__.initArc;
var initCircle=__pkg__scope_args__.initCircle;
var initRect=__pkg__scope_args__.initRect;

__pkg__scope_args__=window.__pkg__getBundle('158');
var linearGradient=__pkg__scope_args__.linearGradient;
var radialGradient=__pkg__scope_args__.radialGradient;

__pkg__scope_args__=window.__pkg__getBundle('156');
var initPainterConfig=__pkg__scope_args__.initPainterConfig;


// 画笔对象

__pkg__scope_bundle__.default= function (canvas, width, height, opts, isScale) {

    // 设置宽
    if (width) {
        canvas.style.width = width + "px";
        canvas.setAttribute('width', (isScale ? 2 : 1) * width);
    }

    // 设置高
    if (height) {
        canvas.style.height = height + "px";
        canvas.setAttribute('height', (isScale ? 2 : 1) * height);
    }

    var painter = canvas.getContext("2d", opts || {});
    if (isScale) painter.scale(2, 2);

    // 默认配置canvas2D对象已经存在的属性
    painter.textBaseline = 'middle';
    painter.textAlign = 'left';

    // 用于记录配置
    // 因为部分配置的设置比较特殊，只先记录意图
    var config = {

        // 文字大小
        "fontSize": 16,

        // 字体
        "fontFamily": "sans-serif",

        // 字重
        "fontWeight": 400,

        // 字类型
        "fontStyle": "normal",

        // 圆弧开始端闭合方式（"butt"直线闭合、"round"圆帽闭合）
        "arcStartCap": 'butt',

        // 圆弧结束端闭合方式，和上一个类似
        "arcWndCap": 'butt',
    };

    // 配置生效方法
    var useConfig = function (key, value) {

        /**
         * -----------------------------
         * 特殊的设置开始
         * -----------------------------
         */

        if (key == 'lineDash') {
            if (painter.setLineDash) painter.setLineDash(value);
        }

        /**
         * -----------------------------
         * 常规的配置开始
         * -----------------------------
         */

        // 如果已经存在默认配置中，说明只需要缓存起来即可
        else if (key in config) {
            config[key] = value;
        }

        // 其它情况直接生效即可
        else if (key in initPainterConfig) {
            painter[key] = value;
        }

        // 如果属性未被定义
        else {
            throw new Error('Illegal configuration item of painter : ' + key + " !");
        }
    };

    // 画笔
    var enhancePainter = {
        __only__painter__: true,

        // 原生画笔
        painter: painter,

        // 属性设置或获取
        "config": function () {
            if (arguments.length === 1) {
                if (typeof arguments[0] !== 'object') {

                    // 暂存的
                    if (arguments[0] in config) return config[arguments[0]];

                    // lineDash
                    if ('lineDash' == arguments[0]) return painter.getLineDash();

                    // 普通的
                    return painter[arguments[0]];
                }
                for (var key in arguments[0]) {
                    useConfig(key, arguments[0][key]);
                }
            } else if (arguments.length === 2) {
                useConfig(arguments[0], arguments[1]);
            }
            return enhancePainter;
        },

        // 文字
        "fillText": function (text, x, y, deg) {
            painter.save();
            initText(painter, config, x, y, deg || 0).fillText(text, 0, 0);
            painter.restore();
            return enhancePainter;
        },
        "strokeText": function (text, x, y, deg) {
            painter.save();
            initText(painter, config, x, y, deg || 0).strokeText(text, 0, 0);
            painter.restore();
            return enhancePainter;
        },
        "fullText": function (text, x, y, deg) {
            painter.save();
            initText(painter, config, x, y, deg || 0);
            painter.fillText(text, 0, 0);
            painter.strokeText(text, 0, 0);
            painter.restore();
            return enhancePainter;
        },

        // 路径
        "beginPath": function () { painter.beginPath(); return enhancePainter; },
        "closePath": function () { painter.closePath(); return enhancePainter; },
        "moveTo": function (x, y) {

            // 解决1px模糊问题，别的地方类似原因
            painter.moveTo(Math.round(x) + 0.5, Math.round(y) + 0.5);
            return enhancePainter;
        },
        "lineTo": function (x, y) { painter.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5); return enhancePainter; },
        "arc": function (x, y, r, beginDeg, deg) {
            painter.arc(x, y, r, beginDeg, beginDeg + deg, deg < 0);
            return enhancePainter;
        },
        "fill": function () { painter.fill(); return enhancePainter; },
        "stroke": function () { painter.stroke(); return enhancePainter; },
        "full": function () { painter.fill(); painter.stroke(); return enhancePainter; },

        "save": function () { painter.save(); return enhancePainter; },
        "restore": function () { painter.restore(); return enhancePainter; },

        // 路径 - 贝塞尔曲线
        "quadraticCurveTo": function (cpx, cpy, x, y) {
            painter.quadraticCurveTo(cpx, cpy, x, y); return enhancePainter;
        },
        "bezierCurveTo": function (cp1x, cp1y, cp2x, cp2y, x, y) {
            painter.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y); return enhancePainter;
        },

        // 擦除画面
        "clearRect": function (x, y, w, h) { painter.clearRect(x, y, w, h); return enhancePainter; },
        "clearCircle": function (cx, cy, r) {
            painter.beginPath();
            painter.globalCompositeOperation = "destination-out";
            painter.arc(cx, cy, r, 0, Math.PI * 2); // 绘制圆形
            painter.fill(); // 填充圆形，这将会清除这个圆形区域
            painter.globalCompositeOperation = "source-over";
            painter.closePath();
            return enhancePainter;
        },

        // 弧
        "fillArc": function (cx, cy, r1, r2, beginDeg, deg) {
            initArc(painter, config, cx, cy, r1, r2, beginDeg, deg).fill(); return enhancePainter;
        },
        "strokeArc": function (cx, cy, r1, r2, beginDeg, deg) {
            initArc(painter, config, cx, cy, r1, r2, beginDeg, deg).stroke(); return enhancePainter;
        },
        "fullArc": function (cx, cy, r1, r2, beginDeg, deg) {
            initArc(painter, config, cx, cy, r1, r2, beginDeg, deg);
            painter.fill();
            painter.stroke();
            return enhancePainter;
        },

        // 圆形
        "fillCircle": function (cx, cy, r) {
            initCircle(painter, cx, cy, r).fill(); return enhancePainter;
        },
        "strokeCircle": function (cx, cy, r) {
            initCircle(painter, cx, cy, r).stroke(); return enhancePainter;
        },
        "fullCircle": function (cx, cy, r) {
            initCircle(painter, cx, cy, r);
            painter.fill();
            painter.stroke();
            return enhancePainter;
        },

        // 矩形
        "fillRect": function (x, y, width, height) {
            initRect(painter, x, y, width, height).fill(); return enhancePainter;
        },
        "strokeRect": function (x, y, width, height) {
            initRect(painter, x, y, width, height).stroke(); return enhancePainter;
        },
        "fullRect": function (x, y, width, height) {
            initRect(painter, x, y, width, height);
            painter.fill();
            painter.stroke();
            return enhancePainter;
        },

        // base64
        "toDataURL": function (type) {
            type = type || 'image/png';
            return canvas.toDataURL(type);
        },

        // 获取指定位置颜色
        "getColor": function (x, y) {
            var currentRGBA = painter.getImageData(x - 0.5, y - 0.5, 1, 1).data;
            return "rgba(" + currentRGBA[0] + "," + currentRGBA[1] + "," + currentRGBA[2] + "," + currentRGBA[3] + ")";
        },

        // image
        "drawImage": function (img, sx, sy, sw, sh, x, y, w, h) {
            sx = sx || 0;
            sy = sy || 0;
            x = x || 0;
            y = y || 0;
            w = w ? w : canvas.getAttribute('width');
            h = h ? h : canvas.getAttribute('height');

            if (img.nodeName == 'CANVAS') {
                sw = sw ? sw : canvas.getAttribute('width');
                sh = sh ? sh : canvas.getAttribute('height');
            } else {
                // 默认类型是图片
                sw = sw || img.width;
                sh = sh || img.height;
            }

            painter.drawImage(img, sx, sy, sw, sh, x, y, w, h);
            return enhancePainter;
        },

        /**
        * 渐变
        * -------------
        */

        //  线性渐变
        "createLinearGradient": function (x0, y0, x1, y1) {
            return linearGradient(painter, x0, y0, x1, y1);
        },

        // 环形渐变
        "createRadialGradient": function (cx, cy, r1, r2) {
            if (arguments.length < 4) {
                return radialGradient(painter, cx, cy, 0, r1);
            } else {
                return radialGradient(painter, cx, cy, r1, r2);
            }

        }

    };

    return enhancePainter;

};


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/canvas/config
/*****************************************************************/
window.__pkg__bundleSrc__['156']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('157');
var arc =__pkg__scope_args__.default;


__pkg__scope_bundle__.initPainterConfig = {

    // 填充色或图案
    "fillStyle": 'black',

    // 轮廓色或图案
    "strokeStyle": 'black',

    // 线的端点类型，（"butt"平直边缘、"round"半圆和"square"矩形）
    "lineCap": "butt",

    // 线的拐角连接方式，（"miter"连接处边缘延长相接、"bevel"对角线斜角和"round"圆）
    "lineJoin": "miter",

    // 线条宽度(单位px，下同)
    "lineWidth": 1,

    // 设置线条虚线，应该是一个数组[number,...]
    "lineDash": [],

    // 文字水平对齐方式（"left"左对齐、"center"居中和"right"右对齐）
    "textAlign": 'left',

    // 文字垂直对齐方式（"middle"垂直居中、"top"上对齐和"bottom"下对齐）
    "textBaseline": 'middle',

    // 阴影的模糊系数，默认0，也就是无阴影
    "shadowBlur": 0,

    // 阴影的颜色
    "shadowColor": "black"

};

// 文字统一设置方法
__pkg__scope_bundle__.initText = function (painter, config, x, y, deg) {

    painter.beginPath();
    painter.translate(x, y);
    painter.rotate(deg);
    painter.font = config.fontStyle + " " + config.fontWeight + " " + config.fontSize + "px " + config.fontFamily;
    return painter;
};

// 画弧统一设置方法
__pkg__scope_bundle__.initArc = function (painter, config, cx, cy, r1, r2, beginDeg, deg) {

    if (r1 > r2) {
        var temp = r1;
        r1 = r2;
        r2 = temp;
    }

    beginDeg = beginDeg % (Math.PI * 2);

    // 当|deg|>=2π的时候都认为是一个圆环
    // 为什么不取2π比较，是怕部分浏览器浮点不精确
    if (deg >= Math.PI * 1.999999 || deg <= -Math.PI * 1.999999) {
        deg = Math.PI * 2;
    } else {
        deg = deg % (Math.PI * 2);
    }

    arc(beginDeg, deg, cx, cy, r1, r2, function (
        beginA, endA,
        begInnerX, begInnerY,
        begOuterX, begOuterY,
        endInnerX, endInnerY,
        endOuterX, endOuterY,
        r
    ) {
        if (r < 0) r = -r;
        painter.beginPath();
        painter.moveTo(begInnerX, begInnerY);
        painter.arc(
            // (圆心x，圆心y，半径，开始角度，结束角度，true逆时针/false顺时针)
            cx, cy, r1, beginA, endA, false);
        // 结尾
        if (config.arcEndCap != 'round')
            painter.lineTo(endOuterX, endOuterY);
        else
            painter.arc((endInnerX + endOuterX) * 0.5, (endInnerY + endOuterY) * 0.5, r, endA - Math.PI, endA, true);
        painter.arc(cx, cy, r2, endA, beginA, true);
        // 开头
        if (config.arcStartCap != 'round')
            painter.lineTo(begInnerX, begInnerY);
        else
            painter.arc((begInnerX + begOuterX) * 0.5, (begInnerY + begOuterY) * 0.5, r, beginA, beginA - Math.PI, true);
    });
    if (config.arcStartCap == 'butt') painter.closePath();
    return painter;
};

// 画圆统一设置方法
__pkg__scope_bundle__.initCircle = function (painter, cx, cy, r) {
    painter.beginPath();
    painter.moveTo(cx + r, cy);
    painter.arc(cx, cy, r, 0, Math.PI * 2);
    return painter;
};

// 画矩形统一设置方法
__pkg__scope_bundle__.initRect = function (painter, x, y, width, height) {
    painter.beginPath();
    painter.rect(x, y, width, height);
    return painter;
};


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/canvas/arc
/*****************************************************************/
window.__pkg__bundleSrc__['157']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    
// 点（x,y）围绕中心（cx,cy）旋转deg度

var rotate = function (cx, cy, deg, x, y) {
    var cos = Math.cos(deg), sin = Math.sin(deg);
    return [
        +((x - cx) * cos - (y - cy) * sin + cx).toFixed(7),
        +((x - cx) * sin + (y - cy) * cos + cy).toFixed(7)
    ];
};

// r1和r2，内半径和外半径
// beginA起点弧度，rotateA旋转弧度式

__pkg__scope_bundle__.default= function (beginA, rotateA, cx, cy, r1, r2, doback) {

    // 保证逆时针也是可以的
    if (rotateA < 0) {
        beginA += rotateA;
        rotateA *= -1;
    }

    var temp = [], p;

    // 内部
    p = rotate(0, 0, beginA, r1, 0);
    temp[0] = p[0];
    temp[1] = p[1];
    p = rotate(0, 0, rotateA, p[0], p[1]);
    temp[2] = p[0];
    temp[3] = p[1];

    // 外部
    p = rotate(0, 0, beginA, r2, 0);
    temp[4] = p[0];
    temp[5] = p[1];
    p = rotate(0, 0, rotateA, p[0], p[1]);
    temp[6] = p[0];
    temp[7] = p[1];

    doback(
        beginA, beginA + rotateA,
        temp[0] + cx, temp[1] + cy,
        temp[4] + cx, temp[5] + cy,
        temp[2] + cx, temp[3] + cy,
        temp[6] + cx, temp[7] + cy,
        (r2 - r1) * 0.5
    );

};


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/canvas/Gradient
/*****************************************************************/
window.__pkg__bundleSrc__['158']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 线性渐变
__pkg__scope_bundle__.linearGradient = function (painter, x0, y0, x1, y1) {
    var gradient = painter.createLinearGradient(x0, y0, x1, y1);
    var enhanceGradient = {
        "value": function () {
            return gradient;
        },
        "addColorStop": function (stop, color) {
            gradient.addColorStop(stop, color);
            return enhanceGradient;
        }
    };
    return enhanceGradient;
};

// 环形渐变
__pkg__scope_bundle__.radialGradient = function (painter, cx, cy, r1, r2) {
    var gradient = painter.createRadialGradient(cx, cy, r1, cx, cy, r2);
    var enhanceGradient = {
        "value": function () {
            return gradient;
        },
        "addColorStop": function (stop, color) {
            gradient.addColorStop(stop, color);
            return enhanceGradient;
        }
    };
    return enhanceGradient;
};


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/tool/keyCode
/*****************************************************************/
window.__pkg__bundleSrc__['184']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 字典表
var dictionary = {

    // 数字
    48: [0, ')'],
    49: [1, '!'],
    50: [2, '@'],
    51: [3, '#'],
    52: [4, '$'],
    53: [5, '%'],
    54: [6, '^'],
    55: [7, '&'],
    56: [8, '*'],
    57: [9, '('],
    96: [0, 0],
    97: 1,
    98: 2,
    99: 3,
    100: 4,
    101: 5,
    102: 6,
    103: 7,
    104: 8,
    105: 9,
    106: "*",
    107: "+",
    109: "-",
    110: ".",
    111: "/",

    // 字母
    65: ["a", "A"],
    66: ["b", "B"],
    67: ["c", "C"],
    68: ["d", "D"],
    69: ["e", "E"],
    70: ["f", "F"],
    71: ["g", "G"],
    72: ["h", "H"],
    73: ["i", "I"],
    74: ["j", "J"],
    75: ["k", "K"],
    76: ["l", "L"],
    77: ["m", "M"],
    78: ["n", "N"],
    79: ["o", "O"],
    80: ["p", "P"],
    81: ["q", "Q"],
    82: ["r", "R"],
    83: ["s", "S"],
    84: ["t", "T"],
    85: ["u", "U"],
    86: ["v", "V"],
    87: ["w", "W"],
    88: ["x", "X"],
    89: ["y", "Y"],
    90: ["z", "Z"],

    // 方向
    37: "left",
    38: "up",
    39: "right",
    40: "down",
    33: "page up",
    34: "page down",
    35: "end",
    36: "home",

    // 控制键
    16: "shift",
    17: "ctrl",
    18: "alt",
    91: "command",
    92: "command",
    93: "command",
    224: "command",
    9: "tab",
    20: "caps lock",
    32: "spacebar",
    8: "backspace",
    13: "enter",
    27: "esc",
    46: "delete",
    45: "insert",
    144: "number lock",
    145: "scroll lock",
    12: "clear",
    19: "pause",

    // 功能键
    112: "f1",
    113: "f2",
    114: "f3",
    115: "f4",
    116: "f5",
    117: "f6",
    118: "f7",
    119: "f8",
    120: "f9",
    121: "f10",
    122: "f11",
    123: "f12",

    // 余下键
    189: ["-", "_"],
    187: ["=", "+"],
    219: ["[", "{"],
    221: ["]", "}"],
    220: ["\\", "|"],
    186: [";", ":"],
    222: ["'", '"'],
    188: [",", "<"],
    190: [".", ">"],
    191: ["/", "?"],
    192: ["`", "~"]

};

// 非独立键字典
var help_key = ["shift", "ctrl", "alt"];

// 返回键盘此时按下的键的组合结果
var keyCode = function (event) {
    event = event || window.event;

    var keycode = event.keyCode || event.which;
    var key = dictionary[keycode] || keycode;
    if (!key) return;
    if (key.constructor !== Array) key = [key, key];

    var _key = key[0];

    var shift = event.shiftKey ? "shift+" : "",
        alt = event.altKey ? "alt+" : "",
        ctrl = event.ctrlKey ? "ctrl+" : "";

    var resultKey = "",
        preKey = ctrl + shift + alt;

    if (help_key.indexOf(key[0]) >= 0) {
        key[0] = key[1] = "";
    }

    // 判断是否按下了caps lock
    var lockPress = event.code == "Key" + event.key && !shift;

    // 只有字母（且没有按下功能Ctrl、shift或alt）区分大小写
    resultKey = (preKey + ((preKey == '' && lockPress) ? key[1] : key[0]));

    if (key[0] == "") {
        resultKey = resultKey.replace(/\+$/, '');
    }

    return resultKey == '' ? _key : resultKey;
};

__pkg__scope_bundle__.getKeyString = keyCode;

/**
 * 获取键盘此时按下的键的组合结果
 * @param {Function} callback 回调，键盘有键被按下的时候触发
 * @return {Function} 返回一个函数，执行此函数可以取消键盘监听
 * @examples
 *  keyCode(function (data) {
 *      console.log(data);
 *  });
 */
__pkg__scope_bundle__.default= function (callback) {

    // 记录MacOS的command是否被按下
    var macCommand = false;

    var doKeydown = function (event) {
        var keyStringCode = keyCode(event);
        if (/command/.test(keyStringCode)) macCommand = true;

        if (macCommand && !/command/.test(keyStringCode) && !/ctrl/.test(keyStringCode)) keyStringCode = "ctrl+" + keyStringCode;
        callback(keyStringCode.replace(/command/g, 'ctrl').replace('ctrl+ctrl', 'ctrl'), event);
    };

    var doKeyup = function (event) {
        var keyStringCode = keyCode(event);
        if (/command/.test(keyStringCode)) macCommand = false;
    };

    // 在body上注册
    document.body.addEventListener('keydown', doKeydown, false);
    document.body.addEventListener('keyup', doKeyup, false);

    // 返回取消监听函数
    return function () {
        document.body.removeEventListener('keydown', doKeydown, false);
        document.body.removeEventListener('keyup', doKeyup, false);
    }
};

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/num
/*****************************************************************/
window.__pkg__bundleSrc__['201']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 数值工具
__pkg__scope_bundle__.clamp=function(value, min, max) {
    return value < min ? min : (value > max ? max : value);
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/rect
/*****************************************************************/
window.__pkg__bundleSrc__['202']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 合并两个矩形区域
__pkg__scope_bundle__.mergeRect=function(a, b) {
    if (!a) return b;
    if (!b) return a;

    var x = Math.min(a.x, b.x);
    var y = Math.min(a.y, b.y);
    var r = Math.max(a.x + a.width, b.x + b.width);
    var d = Math.max(a.y + a.height, b.y + b.height);

    return { x: x, y: y, width: r - x, height: d - y };
}

// 两点包围盒（外扩 pad）
__pkg__scope_bundle__.pointsRect=function(p1, p2, pad) {
    var x = Math.min(p1.x, p2.x) - pad;
    var y = Math.min(p1.y, p2.y) - pad;
    return {
        x: x,
        y: y,
        width: Math.abs(p1.x - p2.x) + pad * 2,
        height: Math.abs(p1.y - p2.y) + pad * 2
    };
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/bgEraser
/*****************************************************************/
window.__pkg__bundleSrc__['203']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('201');
var clamp=__pkg__scope_args__.clamp;


// 取单像素颜色；透明像素视为不可取样
__pkg__scope_bundle__.pickColor=function(ctx, x, y) {
    x = Math.floor(x);
    y = Math.floor(y);

    if (x < 0 || y < 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) return null;

    var data = ctx.getImageData(x, y, 1, 1).data;

    if (!data[3]) return null;

    return [data[0], data[1], data[2], data[3]];
}

// 背景橡皮擦：按取样颜色 + 容差擦除一段（胶囊形包围盒内逐像素比较）
// 返回图层坐标系下的脏矩形，没有擦到东西返回 null
__pkg__scope_bundle__.eraseSegment=function(ctx, options) {
    var from = options.from;
    var to = options.to;
    var sample = options.sample;
    var origin = options.origin || { x: 0, y: 0 };
    var radius = Math.max(1, +options.radius || 10);
    var tolerance = clamp(+options.tolerance || 0, 0, 255);

    if (!sample) return null;

    // 胶囊形包围盒（画布坐标）
    var minX = Math.min(from.x, to.x) - radius;
    var maxX = Math.max(from.x, to.x) + radius;
    var minY = Math.min(from.y, to.y) - radius;
    var maxY = Math.max(from.y, to.y) + radius;

    // 换成图层坐标并裁剪到图层范围内
    var x = Math.max(0, Math.floor(minX - origin.x));
    var y = Math.max(0, Math.floor(minY - origin.y));
    var r = Math.min(ctx.canvas.width, Math.ceil(maxX - origin.x));
    var d = Math.min(ctx.canvas.height, Math.ceil(maxY - origin.y));
    var w = r - x, h = d - y;

    if (w <= 0 || h <= 0) return null;

    var imageData = ctx.getImageData(x, y, w, h);
    var data = imageData.data;
    var index, dr, dg, db, da, diff;

    for (index = 0; index < data.length; index += 4) {
        if (!data[index + 3]) continue;

        dr = data[index] - sample[0];
        dg = data[index + 1] - sample[1];
        db = data[index + 2] - sample[2];
        da = data[index + 3] - sample[3];

        if (dr < 0) dr = -dr;
        if (dg < 0) dg = -dg;
        if (db < 0) db = -db;
        if (da < 0) da = -da;

        diff = dr > dg ? dr : dg;
        if (db > diff) diff = db;
        if (da > diff) diff = da;

        // 取 RGBA 四个通道绝对差的最大值，未超过容差则整体清为透明
        // 也就是，把和采样点颜色最接近的像素擦掉
        // 2026年12月1日 于南京
        if (diff <= tolerance) {
            data[index] = 0;
            data[index + 1] = 0;
            data[index + 2] = 0;
            data[index + 3] = 0;
        }
    }

    ctx.putImageData(imageData, x, y);

    return { x: x, y: y, width: w, height: h };
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/geometryShape
/*****************************************************************/
window.__pkg__bundleSrc__['204']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('201');
var clamp=__pkg__scope_args__.clamp;


// 绘制几何图形（线 / 箭头 / 矩形 / 椭圆），返回脏矩形
__pkg__scope_bundle__.default= function drawShape(ctx, start, end, options) {
    options = options || {};

    var shape = options.shape;
    var lineWidth = clamp(+options.lineWidth || 2, 1, 50);
    var fill = options.fill == 'yes';
    var pad = lineWidth + 4;

    ctx.save();
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = options.forecolor;
    ctx.fillStyle = options.backcolor;

    if (options.preview) ctx.globalAlpha = 0.7;

    // 线 / 箭头
    if (shape == 'line' || shape == 'arrow') {
        var angle = Math.atan2(end.y - start.y, end.x - start.x);

        if (options.shift) {
            var step = Math.PI / 4;
            angle = Math.round(angle / step) * step;
        }

        var length = Math.sqrt(
            Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
        );

        var x2 = start.x + Math.cos(angle) * length;
        var y2 = start.y + Math.sin(angle) * length;

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (shape == 'arrow') {
            var head = Math.max(8, lineWidth * 3);
            var a1 = angle + Math.PI * 0.82;
            var a2 = angle - Math.PI * 0.82;

            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 + Math.cos(a1) * head, y2 + Math.sin(a1) * head);
            ctx.lineTo(x2 + Math.cos(a2) * head, y2 + Math.sin(a2) * head);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();

        return {
            x: Math.min(start.x, x2) - pad,
            y: Math.min(start.y, y2) - pad,
            width: Math.abs(x2 - start.x) + pad * 2,
            height: Math.abs(y2 - start.y) + pad * 2
        };
    }

    // 矩形 / 椭圆
    var x1 = start.x, y1 = start.y, x2 = end.x, y2 = end.y;

    if (options.shift) {
        var diff = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
        x2 = x1 + (x2 >= x1 ? diff : -diff);
        y2 = y1 + (y2 >= y1 ? diff : -diff);
    }

    var box;

    if (options.alt) {
        var hw = Math.abs(x2 - x1);
        var hh = Math.abs(y2 - y1);

        box = { x: x1 - hw, y: y1 - hh, width: hw * 2, height: hh * 2 };
    } else {
        box = {
            x: Math.min(x1, x2),
            y: Math.min(y1, y2),
            width: Math.abs(x2 - x1),
            height: Math.abs(y2 - y1)
        };
    }

    ctx.beginPath();

    if (shape == 'ellipse') {
        ctx.ellipse(
            box.x + box.width / 2,
            box.y + box.height / 2,
            box.width / 2,
            box.height / 2,
            0, 0, Math.PI * 2
        );
    } else {
        ctx.rect(box.x, box.y, box.width, box.height);
    }

    if (fill) ctx.fill();
    ctx.stroke();

    ctx.restore();

    return {
        x: box.x - pad,
        y: box.y - pad,
        width: box.width + pad * 2,
        height: box.height + pad * 2
    };
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/textBlock
/*****************************************************************/
window.__pkg__bundleSrc__['205']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 文字排版与绘制（多行、水平对齐、按墨迹高度的垂直对齐）
// point 为图层坐标系下的点击位置，返回图层坐标系下的脏矩形
__pkg__scope_bundle__.default= function drawTextBlock(ctx, options) {
    var point = options.point;
    var content = options.content;
    var size = +options.size || 16;
    var color = options.color || options.fallbackColor;
    var align = options.align || 'left';
    var valign = options.valign || 'center';

    var lines = (content + "").split('\n');
    var lineHeight = Math.round(size * 1.3);
    var lx = point.x;
    var ly = point.y;
    var widths = [];
    var maxWidth = 0;
    var ascent = 0;
    var descent = 0;
    var blockHeight;
    var baseline, x0, y0;
    var i, width, metric, offsetX;

    ctx.save();
    ctx.font = size + "px sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = color;

    // 逐行测量：宽度 + 实际墨迹高度（让“垂直居中”对准视觉中心）
    for (i = 0; i < lines.length; i++) {
        metric = ctx.measureText(lines[i]);
        width = metric.width;

        widths.push(width);
        if (width > maxWidth) maxWidth = width;

        if (metric.actualBoundingBoxAscent > ascent) ascent = metric.actualBoundingBoxAscent;
        if (metric.actualBoundingBoxDescent > descent) descent = metric.actualBoundingBoxDescent;
    }

    // 字体不支持实际墨迹测量时兜底
    if (!ascent && !descent) {
        ascent = size * 0.8;
        descent = size * 0.2;
    }

    blockHeight = (lines.length - 1) * lineHeight + ascent + descent;

    // 垂直：点击位置对应文字墨迹块的 上 / 中 / 下
    if (valign == 'top') {
        baseline = ly + ascent;
    } else if (valign == 'bottom') {
        baseline = ly - blockHeight + ascent;
    } else {
        baseline = ly - blockHeight / 2 + ascent;
    }

    // 水平：按行对齐到点击位置
    for (i = 0; i < lines.length; i++) {
        if (align == 'center') {
            offsetX = -widths[i] / 2;
        } else if (align == 'right') {
            offsetX = -widths[i];
        } else {
            offsetX = 0;
        }

        ctx.fillText(lines[i], lx + offsetX, baseline + i * lineHeight);
    }

    ctx.restore();

    // 重绘区域：文字块（含对齐方向）
    x0 = lx + (align == 'center' ? -maxWidth / 2 : align == 'right' ? -maxWidth : 0);
    y0 = ly + (valign == 'top' ? 0 : valign == 'bottom' ? -blockHeight : -blockHeight / 2);

    return {
        x: x0 - 4,
        y: y0 - 4,
        width: maxWidth + 8,
        height: blockHeight + 8
    };
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/composite
/*****************************************************************/
window.__pkg__bundleSrc__['206']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 图层合成：从底到顶绘制可见图层；rect 为空时全量，否则只刷新该区域
__pkg__scope_bundle__.default= function composite(ctx, layers, options) {
    var width = options.width;
    var height = options.height;
    var rect = options.rect;

    var x = 0, y = 0, w = width, h = height;

    if (rect) {
        x = Math.max(0, Math.floor(rect.x));
        y = Math.max(0, Math.floor(rect.y));
        w = Math.min(width, Math.ceil(rect.x + rect.width)) - x;
        h = Math.min(height, Math.ceil(rect.y + rect.height)) - y;

        if (w <= 0 || h <= 0) return;
    }

    ctx.clearRect(x, y, w, h);

    for (var i = layers.length - 1; i >= 0; i--) {
        var layer = layers[i];

        if (layer.hidden) continue;

        var ix = Math.max(x, layer.x);
        var iy = Math.max(y, layer.y);
        var iw = Math.min(x + w, layer.x + layer.canvas.width) - ix;
        var ih = Math.min(y + h, layer.y + layer.canvas.height) - iy;

        if (iw <= 0 || ih <= 0) continue;

        ctx.drawImage(
            layer.canvas,
            ix - layer.x, iy - layer.y, iw, ih,
            ix, iy, iw, ih
        );
    }
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/layerList
/*****************************************************************/
window.__pkg__bundleSrc__['207']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 图层数组的纯查询：不涉及 DOM、选中和渲染

// 离指定位置最近的可见图层下标；没有返回 -1
__pkg__scope_bundle__.nearestVisibleIndex=function(layers, index, skipHiddenSelf) {
    var d, i;

    for (d = skipHiddenSelf ? 1 : 0; d < layers.length; d++) {
        i = index - d;
        if (i >= 0 && !layers[i].hidden) return i;

        i = index + d;
        if (i < layers.length && !layers[i].hidden) return i;
    }

    return -1;
}

// 第一个可见图层下标；没有返回 -1
__pkg__scope_bundle__.firstVisibleIndex=function(layers) {
    for (var i = 0; i < layers.length; i++) {
        if (!layers[i].hidden) return i;
    }
    return -1;
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/imageSize
/*****************************************************************/
window.__pkg__bundleSrc__['208']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 画布大小 / 图像大小相关计算

// 改变画布大小时，原内容按九宫格对齐方式偏移
__pkg__scope_bundle__.contentOffset=function(changeType, oldWidth, oldHeight, newWidth, newHeight) {
    var align = (changeType || 'center-center').split('-');
    var left, top;

    // 水平方向
    if (align[0] == 'left') {
        left = 0;
    } else if (align[0] == 'right') {
        left = newWidth - oldWidth;
    } else {
        left = (newWidth - oldWidth) * 0.5;
    }

    // 垂直方向
    if (align[1] == 'top') {
        top = 0;
    } else if (align[1] == 'bottom') {
        top = newHeight - oldHeight;
    } else {
        top = (newHeight - oldHeight) * 0.5;
    }

    return { left: left, top: top };
}

// 把旧图层位图重采样到新尺寸
__pkg__scope_bundle__.resample=function(oldCanvas, width, height) {
    var canvas = document.createElement('canvas');

    canvas.width = width;
    canvas.height = height;

    canvas.getContext('2d').drawImage(
        oldCanvas,
        0, 0, oldCanvas.width, oldCanvas.height,
        0, 0, width, height
    );

    return canvas;
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/cursorShape
/*****************************************************************/
window.__pkg__bundleSrc__['209']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    // 各工具的自绘光标（画在独立的光标图层上）
__pkg__scope_bundle__.default= function drawToolCursor(painter, point, options) {
    var tool = options.tool;

    // 移动
    if (tool == 'move') {
        painter.beginPath()
            .moveTo(point.x, point.y)
            .lineTo(point.x + 15, point.y + 5)
            .lineTo(point.x + 8, point.y + 8)
            .lineTo(point.x + 5, point.y + 15)
            .closePath().fill();
    }

    // 橡皮擦 / 画笔
    else if (tool == 'eraser') {
        painter.strokeCircle(point.x, point.y, Math.max(1, +options.eraserSize || 10));
    } else if (tool == 'painter') {
        painter.strokeCircle(point.x, point.y, Math.max(1, +options.painterSize || 10));
    }

    // 背景橡皮擦：外圈是擦除范围，中心十字即取样点
    else if (tool == 'eraser-bg') {
        painter.strokeCircle(point.x, point.y, Math.max(1, +options.eraserBgSize || 10));
        painter.beginPath()
            .moveTo(point.x - 5, point.y)
            .lineTo(point.x + 5, point.y)
            .moveTo(point.x, point.y - 5)
            .lineTo(point.x, point.y + 5)
            .stroke();
    }

    // 文字
    else if (tool == 'text') {
        var size = Math.max(4, +options.textSize || 16);
        var top, bottom;

        if (options.textValign == 'top') {
            top = point.y;
            bottom = point.y + size;
        } else if (options.textValign == 'bottom') {
            top = point.y - size;
            bottom = point.y;
        } else {
            top = point.y - size / 2;
            bottom = point.y + size / 2;
        }

        painter.beginPath()
            .moveTo(point.x, top)
            .lineTo(point.x, bottom)
            .moveTo(point.x - 4, top)
            .lineTo(point.x + 4, top)
            .moveTo(point.x - 4, bottom)
            .lineTo(point.x + 4, bottom)
            .stroke();
    }

    // 几何绘制
    else if (tool == 'geometry') {
        painter.beginPath()
            .moveTo(point.x - 8, point.y)
            .lineTo(point.x + 8, point.y)
            .moveTo(point.x, point.y - 8)
            .lineTo(point.x, point.y + 8)
            .stroke();
    }
}


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/units/viewport
/*****************************************************************/
window.__pkg__bundleSrc__['210']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('201');
var clamp=__pkg__scope_args__.clamp;


var MIN_SCALE = 0.05;
var MAX_SCALE = 20;

// 以光标为锚点缩放：返回新的缩放与位置；缩放没有变化返回 null
__pkg__scope_bundle__.zoomAnchor=function(options) {
    var scale = clamp(options.scale * options.factor, MIN_SCALE, MAX_SCALE);

    if (Math.abs(scale - options.scale) < 0.000001) return null;

    return {
        scale: scale,
        left: options.x - options.point.x * scale,
        top: options.y - options.point.y * scale
    };
}

// 适应窗口：完整显示画布并居中；尺寸无效返回 null
__pkg__scope_bundle__.fitView=function(options) {
    var cw = options.stageWidth;
    var ch = options.stageHeight;
    var w = options.width;
    var h = options.height;

    if (!cw || !ch || !w || !h) return null;

    var scale = clamp(Math.min(cw / w, ch / h), MIN_SCALE, MAX_SCALE);

    return {
        scale: scale,
        left: (cw - w * scale) * 0.5,
        top: (ch - h * scale) * 0.5
    };
}


    return __pkg__scope_bundle__;
}
