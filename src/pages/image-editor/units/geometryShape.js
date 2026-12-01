import { clamp } from './num';

// 绘制几何图形（线 / 箭头 / 矩形 / 椭圆），返回脏矩形
export default function drawShape(ctx, start, end, options) {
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
