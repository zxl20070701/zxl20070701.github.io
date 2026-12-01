import template from './index.html';
import './index.scss';

// 统一转成 #rrggbb（color 输入框只认这种格式）
function normalizeColor(value) {
    var d = document.createElement('div');
    var rgb, m;

    d.style.color = value || "red";
    document.body.appendChild(d);
    rgb = window.getComputedStyle(d).color;
    document.body.removeChild(d);

    m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return "#ff0000";

    return "#" + [1, 2, 3].map(function (i) {
        return ("0" + Number(m[i]).toString(16)).slice(-2);
    }).join("");
}

export default function (obj, props) {
    return {
        name: "text",
        render: template,
        data: {
            size: obj.ref(props.size || 16),
            color: normalizeColor(props.color),
            content: obj.ref("")
        },
        methods: {

            // 确定
            doSubmit: function () {
                var content = (this.content || "") + "";
                var size = +this.size;

                // 没有内容就直接关闭
                if (!content.trim()) {
                    this.$closeDialog();
                    return;
                }

                if (!size || size < 4) size = 4;
                if (size > 400) size = 400;

                this.$closeDialog({
                    content: content,
                    size: size,
                    color: this.color
                });
            },

            // 取消
            doClose: function () {
                this.$closeDialog();
            }
        }
    };
};
