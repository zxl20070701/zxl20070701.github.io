// 记录当前地址栏信息
var urlObj = urlFormat(window.location.href);

// 加载Explains显示
window.loadExpalins = function (filepath) {
    var explainEl = document.getElementById('explain-content-id');
    loadPage("explains/" + filepath, function (data) {
        document.getElementById('explain-root').style.display = "block";
        explainEl.innerHTML = data;

        window.doShader(explainEl);
        window.doFormula(explainEl);

        explainEl.scrollTop = 0;

        urlObj.params.dialog = filepath;
        urlObj.params.type = "explain";
        updateUrl();
    });
};

// 加载Examples显示
window.loadExamples = function (filepath) {
    loadPage("examples/" + filepath, function (data) {
        document.getElementById('example-root').style.display = "block";
        document.getElementById('source-id').value = data;
        document.getElementById('run-btn').click();

        urlObj.params.dialog = filepath;
        urlObj.params.type = "example";
        updateUrl();
    });
};

// 显示Examples显示
window.showExamples = function (filepath, format) {
    var explainEl = document.getElementById('explain-content-id');
    loadPage("examples/" + filepath, function (data) {
        document.getElementById('explain-root').style.display = "block";
        explainEl.innerHTML = "<pre tag='" + format + "'>" + data + "</pre>";

        window.doShader(explainEl);
        window.doFormula(explainEl);

        explainEl.scrollTop = 0;

        urlObj.params.dialog = filepath;
        urlObj.params.type = "code";
        urlObj.params.format = format;
        updateUrl();
    });
};

var searchObj = [], totalValueEl;
var initSearchObj = function () {
    if (window.needCache) {
        var storageData = sessionStorage.getItem("search://notebook/obj");
        if (storageData) {
            searchObj = JSON.parse(storageData);

            if (!totalValueEl) totalValueEl = document.getElementById("total-value");
            totalValueEl.innerText = searchObj.length;

            return;
        }
    }

    searchObj = [];

    var firstLevelSpans = document.getElementById("book-id").getElementsByTagName("span"), totalCount = firstLevelSpans.length, finshCount = 0;
    for (var index = 0; index < totalCount; index++) {
        (function (index) {
            var firstLevelSpan = firstLevelSpans[index];
            if (firstLevelSpan.getAttribute("tag")) {

                var firstRemarkArray = [firstLevelSpan.innerText];
                var firstPreEl = firstLevelSpan.parentElement;
                while (firstPreEl.getAttribute("id") != "book-id") {
                    firstPreEl = firstPreEl.parentElement;

                    if (firstPreEl.tagName == "LI") {
                        firstRemarkArray.unshift(firstPreEl.firstElementChild.innerText.trim());
                    }
                }

                var firstLevelUrl = firstLevelSpan.getAttribute('tag').replace(/\-/g, '/');
                loadPage("pages/" + firstLevelUrl + "/menu", function (data) {
                    finshCount += 1;

                    var helpUlEl = document.createElement("ul");
                    helpUlEl.innerHTML = data;

                    var secordLevelSpans = helpUlEl.getElementsByTagName("span"), secordLevelSpan, secordRemarkArray, secordPreEl;
                    for (var i = 0; i < secordLevelSpans.length; i++) {
                        secordLevelSpan = secordLevelSpans[i];
                        if (secordLevelSpan.getAttribute("tag")) {
                            secordRemarkArray = [];

                            secordPreEl = secordLevelSpan.parentElement;
                            while (true) {
                                secordPreEl = secordPreEl.parentElement;

                                if (!secordPreEl) {
                                    break;
                                }
                                else if (secordPreEl.tagName == "LI") {
                                    secordRemarkArray.unshift(secordPreEl.firstElementChild.innerText.trim());
                                }
                            }

                            var urlTemp = firstLevelUrl + "/" + secordLevelSpan.getAttribute("tag");
                            if (!/\.\./.test(urlTemp)) {
                                searchObj.push({
                                    name: secordLevelSpan.innerText.trim(),
                                    path: firstRemarkArray.join("/") + "/" + secordRemarkArray.join("/") + "/" + secordLevelSpan.innerText.trim(),
                                    url: urlTemp
                                });
                            }

                            if (!totalValueEl) totalValueEl = document.getElementById("total-value");
                            totalValueEl.innerText = searchObj.length;
                        }
                    }

                    if (finshCount >= totalCount && window.needCache) {
                        sessionStorage.setItem("search://notebook/obj", JSON.stringify(searchObj));
                    }
                });
            } else {
                finshCount += 1;
            }
        })(index);
    }
};

// HTML 转义，防止标题/路径中的特殊字符破坏结果结构
function escapeSearchText(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

// 对命中的关键词做高亮（关键词已统一转小写，正则忽略大小写）
function highlightSearchText(str, keywords) {
    var safe = escapeSearchText(str);
    if (!keywords || !keywords.length) return safe;
    var patterns = keywords.map(function (k) {
        return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).filter(Boolean);
    if (!patterns.length) return safe;
    var re = new RegExp("(" + patterns.join("|") + ")", "ig");
    return safe.replace(re, "<mark>$1</mark>");
}

// 搜索内容
var searchTimeout;
function doSearch(event) {
    event.preventDefault();
    event.stopPropagation();

    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    var doSearchReset = function () {
        window.searchListEl.innerHTML = "";
        window.searchListEl.style.width = "";
    };

    var doSearchNotify = function (template) {
        needReset = true;
        window.searchListEl.innerHTML = template;
        window.searchListEl.style.width = "260px";
        searchTimeout = setTimeout(doSearchReset, 1000);
    };

    doSearchReset();

    if (window.searchListEl) {
        window.searchListEl.innerHTML = "";
        var inputValueOrl = document.getElementById("search-input").value;
        sessionStorage.setItem("search://notebook/value", inputValueOrl);

        var inputValue = inputValueOrl.trim().toLowerCase(), i, itemEl;
        if (!inputValue) {
            doSearchNotify("<div class='notify error'>请输入内容后再检索！</div>");
        } else {
            var inputValues = inputValue.split(' ').filter(function (v) { return !!v; });
            var rightCount = 0;
            for (i = 0; i < searchObj.length; i++) {
                // 如果匹配到
                // 将inputValue按空格分割成多个值，每个值都必须分别被url或path包含
                var allMatch = true;
                for (var j = 0; j < inputValues.length; j++) {
                    if (!(searchObj[i].path.replace(/ /g, '').toLowerCase().indexOf(inputValues[j]) > -1 || searchObj[i].url.toLowerCase().indexOf(inputValues[j]) > -1)) {
                        allMatch = false;
                        break;
                    }
                }
                if (allMatch) {
                    rightCount += 1;
                    itemEl = document.createElement("div");
                    itemEl.setAttribute("class", "item");

                    // 拆分面包屑层级，并去掉末尾与标题重复的一级
                    var nameTrim = searchObj[i].name.trim();
                    var pathParts = searchObj[i].path.split("/").map(function (s) { return s.trim(); }).filter(Boolean);
                    if (pathParts.length > 1 && pathParts[pathParts.length - 1].replace(/ /g, "") === nameTrim.replace(/ /g, "")) {
                        pathParts.pop();
                    }
                    var crumbHtml = pathParts.map(function (p) {
                        return "<span class='crumb-node'>" + highlightSearchText(p, inputValues) + "</span>";
                    }).join("<span class='crumb-sep'>›</span>");

                    // 拼接具体内容：标题 + 层级面包屑，命中关键词高亮
                    itemEl.innerHTML =
                        "<div class='item-head'><span class='title'>" + highlightSearchText(nameTrim, inputValues) + "</span></div>" +
                        (crumbHtml ? "<div class='crumb'>" + crumbHtml + "</div>" : "");

                    window.searchListEl.appendChild(itemEl);

                    (function (itemEl, itemObj) {
                        itemEl.addEventListener("click", function () {
                            window.location.href = "#/" + itemObj.url + (urlObj.params.model ? "?model=" + urlObj.params.model : "");
                            window.location.reload();
                        });
                    })(itemEl, searchObj[i]);
                }
            }

            if (rightCount <= 0) {
                doSearchNotify("<div class='notify msg'>未匹配到任何内容！</div>");
            } else {
                var headEl = document.createElement("div");
                headEl.setAttribute("class", "search-head");
                headEl.innerHTML = "共找到 <b>" + rightCount + "</b> 条相关内容";
                window.searchListEl.insertBefore(headEl, window.searchListEl.firstChild);
            }
        }
    }
}

// 记录当前文字
sessionStorage.setItem('lang', urlObj.params.lang || "zh-cn");

// 切换文字
function changeLang(lang) {
    urlObj.params.lang = lang;
    updateUrl();

    window.location.reload();
}

// 初始化菜单点击事件
var initToggle = function (idName) {

    document.getElementsByTagName("body")[0].addEventListener("click", function () {
        if (window.searchListEl) window.searchListEl.innerHTML = "";
    });

    var searchValue = sessionStorage.getItem("search://notebook/value");
    if (searchValue) {
        document.getElementById("search-input").value = searchValue;
    }

    var spans = document.getElementById(idName + "-id").getElementsByTagName('span'), i;
    var autoClickBtn;
    for (i = 0; i < spans.length; i++) {
        (function (i) {

            // 如果有孩子，只需要控制菜单打开关闭即可
            if (spans[i].parentElement.getElementsByTagName('li').length > 0) {
                if (!spans[i].parentElement.getAttribute('is-open'))
                    spans[i].parentElement.setAttribute('is-open', 'no');
                spans[i].addEventListener('click', function () {
                    spans[i].parentElement.setAttribute('is-open', spans[i].parentElement.getAttribute('is-open') == 'no' ? 'yes' : 'no');
                });
            }

            // 否则就要控制打开关闭页面了
            else {
                spans[i].addEventListener('click', function () {

                    // 先清除所有 li 上的高亮
                    var rootEl = document.getElementById(idName + "-id");
                    var allLis = rootEl.getElementsByTagName('li'), k;
                    for (k = 0; k < allLis.length; k++) {
                        allLis[k].removeAttribute('is-on-path');
                    }

                    // 展开祖先菜单
                    var isOpenEl = spans[i];
                    while (isOpenEl) {
                        if (isOpenEl.getAttribute('is-open')) {
                            isOpenEl.setAttribute('is-open', 'yes');
                        }
                        isOpenEl = isOpenEl.parentElement;
                    }

                    // 只高亮当前叶子节点
                    spans[i].parentElement.setAttribute('is-on-path', 'yes');

                    // 更新菜单
                    if (idName == 'book') {
                        var oralTag = spans[i].getAttribute('tag');
                        if (oralTag) {
                            var _tag = oralTag.split('-');
                            urlObj.router[0] = _tag[0];
                            urlObj.router[1] = _tag[1];
                            loadPage("pages/" + spans[i].getAttribute('tag').replace(/\-/g, '/') + "/menu", function (data) {
                                document.getElementById('menu-id').innerHTML = data;
                                initToggle('menu');
                            });
                        } else {
                            alert("暂无内容，敬请期待～");
                        }

                    }

                    // 打开页面
                    else {
                        var tag = spans[i].getAttribute('tag'), docEl = document.getElementById('doc-id');
                        urlObj.router[2] = tag;
                        loadPage("pages/" + urlObj.router.join('/'), function (data) {
                            docEl.innerHTML = data;

                            // 阅读视图：标题上方补一行层级路径、标题下方补分类标签（纯展示，不参与任何逻辑）
                            (function () {
                                var labels = [], node = spans[i].parentElement, isLeaf = true;
                                while (node && node.id !== 'menu-id') {
                                    if (node.tagName === 'LI') {
                                        var headEl = node.querySelector(':scope>span');
                                        if (isLeaf) {
                                            isLeaf = false;
                                        } else if (headEl && headEl.innerText.trim()) {
                                            labels.unshift(headEl.innerText.trim());
                                        }
                                    }
                                    node = node.parentElement;
                                }
                                if (!labels.length) {
                                    return;
                                }
                                var crumbEl = document.createElement('div');
                                crumbEl.className = 'doc-crumb';
                                crumbEl.innerHTML = labels.map(function (text) {
                                    return '<span>' + text + '</span>';
                                }).join('<i>/</i>');
                                docEl.insertBefore(crumbEl, docEl.firstChild);
                            })();

                            updateUrl();
                            window.doShader(docEl);
                            window.doFormula(docEl);

                            docEl.scrollTop = 0;

                            // 修改标题
                            document.getElementsByTagName('title')[0].innerText = spans[i].innerText + " - notebook 文档笔记";

                            // 弹框
                            var buttons = document.getElementsByTagName('button'), index;
                            for (index = 0; index < buttons.length; index++) {
                                (function (index) {
                                    var pageName = buttons[index].getAttribute('tag');
                                    var pageType = buttons[index].getAttribute('type') || "example";
                                    if (pageName) {

                                        buttons[index].addEventListener('click', function () {
                                            document.getElementsByTagName("body")[0].setAttribute("dialog", 'yes');

                                            // 解释说明
                                            if (pageType == "explain") {
                                                window.loadExpalins(pageName);
                                            }

                                            // 默认就是例子
                                            else {

                                                // 展示
                                                if (pageType == 'code') {
                                                    window.showExamples(pageName, buttons[index].getAttribute('format') || "");
                                                }

                                                // 运行
                                                else {
                                                    window.loadExamples(pageName);
                                                }
                                            }

                                        });

                                    }
                                })(index);
                            }

                            var searchList = document.createElement('div');
                            var fullBtn = document.createElement('span');
                            var fixedBtn = document.getElementById('fixed-id');
                            var githubBtn = document.getElementById('github-id');

                            // 搜索按钮
                            docEl.appendChild(searchList);
                            searchList.setAttribute('class', 'search-list');
                            window.searchListEl = searchList;

                            if (urlObj.params.search) {
                                document.getElementById('search-input').value = urlObj.params.search;
                                delete urlObj.params.search;
                                document.getElementById('search-btn').click();
                            }

                            // 底部的打开编辑按钮
                            var bottomEditorBtn = document.createElement('a');
                            docEl.appendChild(bottomEditorBtn);
                            bottomEditorBtn.innerHTML = '<svg fill="currentColor" height="20" width="20" viewBox="0 0 40 40" class="iconEdit_Z9Sw" aria-hidden="true"><g><path d="m34.5 11.7l-3 3.1-6.3-6.3 3.1-3q0.5-0.5 1.2-0.5t1.1 0.5l3.9 3.9q0.5 0.4 0.5 1.1t-0.5 1.2z m-29.5 17.1l18.4-18.5 6.3 6.3-18.4 18.4h-6.3v-6.2z"></path></g></svg>在 GitHub 上编辑此页';
                            bottomEditorBtn.setAttribute('class', 'to-editor-btn');
                            bottomEditorBtn.setAttribute('href', "https://github.com/zxl20070701/zxl20070701.github.io/edit/master/docs/notebook/pages/" + urlObj.router.join('/') + ".html");
                            bottomEditorBtn.setAttribute('target', '_blank');

                            // 打开编辑界面按钮
                            var editorBtn = document.createElement('a');
                            docEl.appendChild(editorBtn);

                            editorBtn.setAttribute('title', '发现错误？想参与编辑？ 在 GitHub 上编辑此页！');

                            editorBtn.setAttribute('class', 'editor-btn');
                            editorBtn.setAttribute('href', "https://github.com/zxl20070701/zxl20070701.github.io/edit/master/docs/notebook/pages/" + urlObj.router.join('/') + ".html");
                            editorBtn.setAttribute('target', '_blank');

                            // 最大化
                            fullBtn.setAttribute('class', 'full-btn');
                            fullBtn.setAttribute('tag', 'toFull');
                            docEl.appendChild(fullBtn);

                            fullBtn.setAttribute('title', '点击我切换显示模式');
                            docEl.style.position = "fixed";

                            fullBtn.addEventListener('click', function () {
                                var vwVh = window.getVwVh();

                                // 记录当前是否最大化了
                                window.isFull = fullBtn.getAttribute('tag') == 'toFull';

                                // 最大化
                                if (fullBtn.getAttribute('tag') == 'toFull') {
                                    fullBtn.setAttribute('tag', 'toRight');


                                    docEl.style.left = '260px';
                                    docEl.style.backgroundColor = 'white';
                                    docEl.style.boxShadow = "0 0 7px 1px #607d8b";
                                    docEl.style.top = '0';

                                    docEl.style.height = (100 / window.scale) + vwVh.vh;

                                    fixedBtn.style.display = 'block';
                                    githubBtn.setAttribute("tag", "type2");

                                    urlObj.params.model = 'full';

                                    fullBtn.setAttribute("isFull", "yes");
                                    editorBtn.setAttribute("isFull", "yes");

                                    document.body.setAttribute("isFull", "yes");

                                }

                                // 复位
                                else {

                                    fullBtn.setAttribute('tag', 'toFull');
                                    docEl.style.left = '520px';
                                    docEl.style.backgroundColor = 'transparent';
                                    docEl.style.boxShadow = "0 0 0 0 transparent";
                                    docEl.style.top = '50px';

                                    fixedBtn.style.display = 'none';
                                    githubBtn.setAttribute("tag", "type1");

                                    docEl.style.height = "calc(" + (100 / window.scale) + vwVh.vh + " - 50px)";

                                    delete urlObj.params.model;

                                    fullBtn.setAttribute("isFull", "no");
                                    editorBtn.setAttribute("isFull", "no");

                                    document.body.setAttribute("isFull", "no");
                                }

                                updateUrl();
                            });

                            // 分析fixed
                            initFixed(docEl, document.getElementById('fixed-menu-id'));

                            if (urlObj.params.model == 'full') {
                                fullBtn.click();
                            }
                        });
                    }
                });

                // 如果是第一个或者路由记录的
                if (!autoClickBtn || [urlObj.router[2], urlObj.router[0] + "-" + urlObj.router[1]].indexOf(spans[i].getAttribute('tag')) > -1) {
                    autoClickBtn = spans[i];
                }

            }

        })(i);
    }

    // 初始化主动点击
    autoClickBtn.click();

}

// 初始化菜单
window.initMenu = function () {
    initSearchObj();

    window.isFull = false;
    document.body.setAttribute("isFull", "no");

    initToggle('book');

    var closeDialog = function (idName) {
        document.getElementById(idName).style.display = "none";

        delete urlObj.params.dialog;
        delete urlObj.params.type;
        delete urlObj.params.format;

        document.getElementsByTagName("body")[0].setAttribute("dialog", 'no');

        updateUrl();
    };

    // 关闭例子
    document.getElementById('example-close-id').addEventListener('click', function () {
        closeDialog('example-root');
    });

    // 关闭解释说明
    document.getElementById('explain-close-id').addEventListener('click', function () {
        closeDialog('explain-root');
    });

    // 初始化打开弹框
    if (urlObj.params.dialog) {
        if (urlObj.params.type == "explain") {
            window.loadExpalins(urlObj.params.dialog);
        } else if (urlObj.params.type == "example") {
            window.loadExamples(urlObj.params.dialog);
        } else if (urlObj.params.type == "code" && urlObj.params.format) {
            window.showExamples(urlObj.params.dialog, urlObj.params.format);
        }
    }
};