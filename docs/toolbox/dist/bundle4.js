
/*************************** [bundle] ****************************/
// Original file:./src/contextmenus/layer-item/index.js
/*****************************************************************/
window.__pkg__bundleSrc__['30']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('71');
var template =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('72');


__pkg__scope_bundle__.default= function (obj, props) {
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


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/contextmenus/layer-item/index.html
/*****************************************************************/
window.__pkg__bundleSrc__['71']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= [{"type":"tag","name":"root","attrs":{},"childNodes":[1]},{"type":"tag","name":"ul","attrs":{},"childNodes":[2,4,6,7]},{"type":"tag","name":"li","attrs":{"ui-bind:class":"canUp?'btn':'btn gray'","ui-on:click":"doUp"},"childNodes":[3]},{"type":"text","content":"上移","childNodes":[]},{"type":"tag","name":"li","attrs":{"ui-bind:class":"canDown?'btn':'btn gray'","ui-on:click":"doDown"},"childNodes":[5]},{"type":"text","content":"下移","childNodes":[]},{"type":"tag","name":"li","attrs":{"class":"line"},"childNodes":[]},{"type":"tag","name":"li","attrs":{"ui-bind:class":"canRemove?'btn':'btn gray'","ui-on:click":"doRemove"},"childNodes":[8]},{"type":"text","content":"删除","childNodes":[]}]

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/contextmenus/layer-item/index.scss
/*****************************************************************/
window.__pkg__bundleSrc__['72']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    var styleElement = document.createElement('style');
var head = document.head || document.getElementsByTagName('head')[0];
styleElement.innerHTML = "\n #contextmenu-root[contextmenu-view='layer-item'] ul{\n\nwidth: 120px;\n\npadding: 4px;\n\nborder-radius: 3px;\n\nfont-size: 12px;\n\nline-height: 1.4em;\n\n}\n\n #contextmenu-root[contextmenu-view='layer-item'] ul li.line{\n\nmargin-left: 6px;\n\n}\n\n #contextmenu-root[contextmenu-view='layer-item'] ul li.btn{\n\npadding-left: 14px;\n\nline-height: 24px;\n\nfont-size: 12px;\n\n}\n\n #contextmenu-root[contextmenu-view='layer-item'] ul li.btn::before{\n\ndisplay: none;\n\n}\n";
styleElement.setAttribute('type', 'text/css');head.appendChild(styleElement);

    return __pkg__scope_bundle__;
}
