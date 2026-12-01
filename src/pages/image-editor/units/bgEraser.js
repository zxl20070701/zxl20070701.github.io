import { clamp } from './num';

// 取单像素颜色；透明像素视为不可取样
export function pickColor(ctx, x, y) {
    x = Math.floor(x);
    y = Math.floor(y);

    if (x < 0 || y < 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) return null;

    var data = ctx.getImageData(x, y, 1, 1).data;

    if (!data[3]) return null;

    return [data[0], data[1], data[2], data[3]];
}

// 背景橡皮擦：按取样颜色 + 容差擦除一段（胶囊形包围盒内逐像素比较）
// 返回图层坐标系下的脏矩形，没有擦到东西返回 null
export function eraseSegment(ctx, options) {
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
