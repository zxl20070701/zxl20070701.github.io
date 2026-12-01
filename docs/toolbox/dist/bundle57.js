
/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/dialogs/text/index.js
/*****************************************************************/
window.__pkg__bundleSrc__['196']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('389');
var template =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('390');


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

__pkg__scope_bundle__.default= function (obj, props) {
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


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/dialogs/text/index.html
/*****************************************************************/
window.__pkg__bundleSrc__['389']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= [{"type":"tag","name":"root","attrs":{},"childNodes":[1,3]},{"type":"tag","name":"h2","attrs":{"ui-dragdrop":""},"childNodes":[2]},{"type":"text","content":"文字","childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"right-btn"},"childNodes":[4,24]},{"type":"tag","name":"div","attrs":{},"childNodes":[5,9]},{"type":"tag","name":"fieldset","attrs":{},"childNodes":[6,8]},{"type":"tag","name":"legend","attrs":{},"childNodes":[7]},{"type":"text","content":"内容","childNodes":[]},{"type":"tag","name":"textarea","attrs":{"ui-model":"content","placeholder":"输入文字，支持回车换行"},"childNodes":[]},{"type":"tag","name":"fieldset","attrs":{},"childNodes":[10,12]},{"type":"tag","name":"legend","attrs":{},"childNodes":[11]},{"type":"text","content":"样式","childNodes":[]},{"type":"tag","name":"ul","attrs":{},"childNodes":[13,18]},{"type":"tag","name":"li","attrs":{},"childNodes":[14,16,17]},{"type":"tag","name":"label","attrs":{},"childNodes":[15]},{"type":"text","content":"字号：","childNodes":[]},{"type":"tag","name":"input","attrs":{"type":"text","ui-model":"size"},"childNodes":[]},{"type":"text","content":"px","childNodes":[]},{"type":"tag","name":"li","attrs":{},"childNodes":[19,21,22]},{"type":"tag","name":"label","attrs":{},"childNodes":[20]},{"type":"text","content":"颜色：","childNodes":[]},{"type":"tag","name":"input","attrs":{"class":"color-input","type":"color","ui-model":"color"},"childNodes":[]},{"type":"tag","name":"span","attrs":{"class":"color-tip"},"childNodes":[23]},{"type":"text","content":"默认取前景色","childNodes":[]},{"type":"tag","name":"div","attrs":{},"childNodes":[25,27]},{"type":"tag","name":"button","attrs":{"ui-on:click":"doSubmit"},"childNodes":[26]},{"type":"text","content":"确定","childNodes":[]},{"type":"tag","name":"button","attrs":{"ui-on:click":"doClose"},"childNodes":[28]},{"type":"text","content":"取消","childNodes":[]}]

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/dialogs/text/index.scss
/*****************************************************************/
window.__pkg__bundleSrc__['390']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    var styleElement = document.createElement('style');
var head = document.head || document.getElementsByTagName('head')[0];
styleElement.innerHTML = "\n [dialog-view='text']{\n\nleft: calc(50vw - 150px);\n\ntop: 100px;\n\nborder: 1px solid gray;\n\nmin-height: 300px;\n\nwidth: 300px;\n\nbackground-color: white;\n\n}\n\n [dialog-view='text']>h2{\n\nfont-size: 12px;\n\npadding-left: 30px;\n\nbackground-image: url('./image-editor.png');\n\nbackground-size: auto 80%;\n\nbackground-repeat: no-repeat;\n\nbackground-position: 3px center;\n\nborder-bottom: 1px solid gray;\n\nline-height: 30px;\n\nheight: 30px;\n\nuser-select: none;\n\n}\n\n [dialog-view='text']>div.right-btn{\n\ndisplay: flex;\n\n}\n\n [dialog-view='text']>div.right-btn>div:first-child{\n\nflex-grow: 1;\n\npadding: 10px 0 10px 10px;\n\n}\n\n [dialog-view='text']>div.right-btn>div:last-child{\n\ntext-align: center;\n\nflex-grow: 0;\n\nflex-shrink: 0;\n\nflex-basis: 70px;\n\n}\n\n [dialog-view='text']>div.right-btn>div:last-child>button{\n\nheight: 30px;\n\nborder-radius: 15px;\n\nwidth: 50px;\n\nmargin-top: 10px;\n\n}\n\n [dialog-view='text']>div.right-btn>div:last-child>button:hover{\n\nbackground-color: rgb(127, 131, 131);\n\ncursor: pointer;\n\n}\n\n [dialog-view='text'] fieldset{\n\nmargin-top: 10px;\n\nfont-size: 12px;\n\nmargin-right: 10px;\n\n}\n\n [dialog-view='text'] textarea{\n\nwidth: 100%;\n\nheight: 130px;\n\nbox-sizing: border-box;\n\nresize: none;\n\npadding: 5px;\n\nfont-size: 12px;\n\nline-height: 1.6;\n\n}\n\n [dialog-view='text'] ul>li{\n\nline-height: 2em;\n\nmargin-top: 5px;\n\nwhite-space: nowrap;\n\n}\n\n [dialog-view='text'] ul>li>label{\n\nwidth: 40px;\n\ndisplay: inline-block;\n\ntext-align: right;\n\n}\n\n [dialog-view='text'] ul>li>input{\n\nwidth: 60px;\n\nmargin-right: 5px;\n\n}\n\n [dialog-view='text'] ul>li>input.color-input{\n\nwidth: 40px;\n\nheight: 22px;\n\npadding: 0;\n\nborder: 1px solid #cccccc;\n\nbackground: none;\n\nvertical-align: middle;\n\ncursor: pointer;\n\n}\n\n [dialog-view='text'] ul>li .color-preview{\n\ndisplay: inline-block;\n\nwidth: 30px;\n\nheight: 20px;\n\nvertical-align: middle;\n\noutline: 1px solid #cccccc;\n\n}\n\n [dialog-view='text'] ul>li .color-tip{\n\ncolor: #888888;\n\nmargin-left: 6px;\n\n}\n";
styleElement.setAttribute('type', 'text/css');head.appendChild(styleElement);

    return __pkg__scope_bundle__;
}
