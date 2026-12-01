// 数值工具
export function clamp(value, min, max) {
    return value < min ? min : (value > max ? max : value);
}
