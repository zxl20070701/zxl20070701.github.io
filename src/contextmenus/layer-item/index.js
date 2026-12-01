import template from './index.html';
import './index.scss';

export default function (obj, props) {
    var event = props.event;
    var row = event && event.target && event.target.closest ? event.target.closest('li') : null;
    var list = row ? row.parentElement : null;
    var index = row && list ? Array.prototype.indexOf.call(list.children, row) : -1;
    var total = list ? list.children.length : 0;

    var canUp = index > 0;
    var canDown = index >= 0 && index < total - 1;
    var canRemove = index >= 0 && total > 1;

    // 转发给主页面执行
    function command(action) {
        if (!row || !props.instance.callback) return;

        props.instance.callback('layerCommand', {
            action: action,
            id: row.getAttribute('data-id')
        });
    }

    return {
        name: "layer-item",
        render: template,
        data: {
            canUp: canUp,
            canDown: canDown,
            canRemove: canRemove
        },
        methods: {

            doUp: function () {
                if (canUp) command('move-up');
            },

            doDown: function () {
                if (canDown) command('move-down');
            },

            doRemove: function () {
                if (canRemove) command('remove');
            }
        }
    };
};
