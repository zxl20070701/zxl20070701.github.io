// 文字排版与绘制（多行、水平对齐、按墨迹高度的垂直对齐）
// point 为图层坐标系下的点击位置，返回图层坐标系下的脏矩形
export default function drawTextBlock(ctx, options) {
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
