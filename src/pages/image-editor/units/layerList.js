// 图层数组的纯查询：不涉及 DOM、选中和渲染

// 离指定位置最近的可见图层下标；没有返回 -1
export function nearestVisibleIndex(layers, index, skipHiddenSelf) {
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
export function firstVisibleIndex(layers) {
    for (var i = 0; i < layers.length; i++) {
        if (!layers[i].hidden) return i;
    }
    return -1;
}
