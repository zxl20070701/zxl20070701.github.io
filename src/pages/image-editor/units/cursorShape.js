// 各工具的自绘光标（画在独立的光标图层上）
export default function drawToolCursor(painter, point, options) {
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
