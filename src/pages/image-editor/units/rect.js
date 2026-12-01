// 合并两个矩形区域
export function mergeRect(a, b) {
    if (!a) return b;
    if (!b) return a;

    var x = Math.min(a.x, b.x);
    var y = Math.min(a.y, b.y);
    var r = Math.max(a.x + a.width, b.x + b.width);
    var d = Math.max(a.y + a.height, b.y + b.height);

    return { x: x, y: y, width: r - x, height: d - y };
}

// 两点包围盒（外扩 pad）
export function pointsRect(p1, p2, pad) {
    var x = Math.min(p1.x, p2.x) - pad;
    var y = Math.min(p1.y, p2.y) - pad;
    return {
        x: x,
        y: y,
        width: Math.abs(p1.x - p2.x) + pad * 2,
        height: Math.abs(p1.y - p2.y) + pad * 2
    };
}
