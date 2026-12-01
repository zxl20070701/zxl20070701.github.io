import template from './index.html';
import './index.scss';

export default function (obj, props) {
    return {
        name: "layer",
        render: template,
        data: {
            dragdropPadding: [30, 0, 0, 0]
        },
        methods: {

            // 新增图层（由主页面统一处理图层数据）
            doAdd: function () {
                if (this.callback) this.callback('layerCommand', { action: 'add' });
            }
        }
    };
};
