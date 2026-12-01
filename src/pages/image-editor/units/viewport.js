import { clamp } from './num';

var MIN_SCALE = 0.05;
var MAX_SCALE = 20;

// 以光标为锚点缩放：返回新的缩放与位置；缩放没有变化返回 null
export function zoomAnchor(options) {
    var scale = clamp(options.scale * options.factor, MIN_SCALE, MAX_SCALE);

    if (Math.abs(scale - options.scale) < 0.000001) return null;

    return {
        scale: scale,
        left: options.x - options.point.x * scale,
        top: options.y - options.point.y * scale
    };
}

// 适应窗口：完整显示画布并居中；尺寸无效返回 null
export function fitView(options) {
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
