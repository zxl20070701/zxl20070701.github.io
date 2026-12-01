// 图层合成：从底到顶绘制可见图层；rect 为空时全量，否则只刷新该区域
export default function composite(ctx, layers, options) {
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
