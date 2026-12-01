
/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/wins/layer/index.js
/*****************************************************************/
window.__pkg__bundleSrc__['199']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_args__=window.__pkg__getBundle('393');
var template =__pkg__scope_args__.default;

__pkg__scope_args__=window.__pkg__getBundle('394');


__pkg__scope_bundle__.default= function (obj, props) {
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


    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/wins/layer/index.html
/*****************************************************************/
window.__pkg__bundleSrc__['393']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    __pkg__scope_bundle__.default= [{"type":"tag","name":"root","attrs":{},"childNodes":[1,3,4]},{"type":"tag","name":"h2","attrs":{"ui-dragdrop":"dragdropPadding"},"childNodes":[2]},{"type":"text","content":"图层","childNodes":[]},{"type":"tag","name":"ul","attrs":{"class":"list","ref":"layerList","ui-right-menu:layer-item":""},"childNodes":[]},{"type":"tag","name":"div","attrs":{"class":"foot"},"childNodes":[5]},{"type":"tag","name":"button","attrs":{"ui-on:click":"doAdd"},"childNodes":[6]},{"type":"text","content":"＋ 新建图层","childNodes":[]}]

    return __pkg__scope_bundle__;
}

/*************************** [bundle] ****************************/
// Original file:./src/pages/image-editor/wins/layer/index.scss
/*****************************************************************/
window.__pkg__bundleSrc__['394']=function(){
    var __pkg__scope_bundle__={};
    var __pkg__scope_args__;
    var styleElement = document.createElement('style');
var head = document.head || document.getElementsByTagName('head')[0];
styleElement.innerHTML = "\n [win-view='layer']{\n\nright: 30px;\n\ntop: 140px;\n\nborder: 1px solid gray;\n\nmin-height: 300px;\n\nwidth: 180px;\n\nbackground-color: white;\n\ndisplay: flex;\n\nflex-direction: column;\n\n}\n\n [win-view='layer']>h2{\n\nflex: 0 0 30px;\n\nfont-size: 12px;\n\npadding-left: 30px;\n\nbackground-image: url('./image-editor.png');\n\nbackground-size: auto 80%;\n\nbackground-repeat: no-repeat;\n\nbackground-position: 3px center;\n\nborder-bottom: 1px solid gray;\n\nline-height: 30px;\n\nheight: 30px;\n\nuser-select: none;\n\n}\n\n [win-view='layer']>.list{\n\nflex: 1 1 auto;\n\nmin-height: 0;\n\noverflow: auto;\n\n}\n\n [win-view='layer']>.list>li{\n\nheight: 32px;\n\nbox-sizing: border-box;\n\ndisplay: flex;\n\nalign-items: center;\n\npadding-left: 4px;\n\nborder-bottom: 1px solid #d7d6d6;\n\ncursor: pointer;\n\nposition: relative;\n\n}\n\n [win-view='layer']>.list>li[active='yes']{\n\nbackground-color: #607d8b40;\n\n}\n\n [win-view='layer']>.list>li[hidden='yes']{\n\ncursor: default;\n\n}\n\n [win-view='layer']>.list>li[hidden='yes']>span.eye{\n\nbackground-image: url('./eye-off.png');\n\n}\n\n [win-view='layer']>.list>li[hidden='yes']>span.name{\n\ncolor: #999999;\n\n}\n\n [win-view='layer']>.list>li[hidden='yes']>i.thumb{\n\nopacity: 0.55;\n\n}\n\n [win-view='layer']>.list>li::before{\n\nwidth: 26px;\n\nheight: 26px;\n\ndisplay: inline-block;\n\nbackground-image: url(\"./mosaic.png\");\n\nbackground-size: 10px auto;\n\ncontent: \" \";\n\nposition: absolute;\n\nleft: 27px;\n\ntop: 3px;\n\n}\n\n/* // 眼睛：显示 / 隐藏 */\n\n [win-view='layer']>.list>li>span.eye{\n\nflex: 0 0 18px;\n\nwidth: 18px;\n\nheight: 13px;\n\nmargin-right: 5px;\n\nbackground-image: url('./eye.png');\n\nbackground-size: contain;\n\nbackground-repeat: no-repeat;\n\nbackground-position: center center;\n\nposition: relative;\n\nz-index: 1;\n\n}\n\n [win-view='layer']>.list>li>i.thumb{\n\nflex: 0 0 26px;\n\nwidth: 26px;\n\nheight: 26px;\n\nbox-sizing: border-box;\n\nbackground-size: contain;\n\nbackground-repeat: no-repeat;\n\nbackground-position: center center;\n\nborder: 1px solid #d7d6d6;\n\nposition: relative;\n\nz-index: 1;\n\n}\n\n [win-view='layer']>.list>li>span.name{\n\nflex: 1;\n\nmin-width: 0;\n\nfont-size: 12px;\n\npadding-left: 5px;\n\nwhite-space: nowrap;\n\ntext-overflow: ellipsis;\n\noverflow: hidden;\n\nposition: relative;\n\nz-index: 1;\n\n}\n\n/* // 底部操作条 */\n\n [win-view='layer']>.foot{\n\nflex: 0 0 auto;\n\ndisplay: flex;\n\npadding: 3px;\n\nborder-top: 1px solid #d7d6d6;\n\n}\n\n [win-view='layer']>.foot>button{\n\nflex: 1;\n\nheight: 24px;\n\nfont-size: 12px;\n\ncursor: pointer;\n\nborder: 1px solid #adadad;\n\nborder-radius: 3px;\n\nbackground-color: #e1e1e1;\n\ncolor: #333333;\n\n}\n\n [win-view='layer']>.foot>button:hover{\n\nbackground-color: #e5f1fb;\n\nborder-color: #0078d7;\n\n}\n";
styleElement.setAttribute('type', 'text/css');head.appendChild(styleElement);

    return __pkg__scope_bundle__;
}
