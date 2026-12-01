// 画布大小 / 图像大小相关计算

// 改变画布大小时，原内容按九宫格对齐方式偏移
export function contentOffset(changeType, oldWidth, oldHeight, newWidth, newHeight) {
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
export function resample(oldCanvas, width, height) {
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
