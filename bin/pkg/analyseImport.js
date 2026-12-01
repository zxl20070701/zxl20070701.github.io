const { fullPath } = require('../../nodejs/path');

const urlToIndex = require('./urlToIndex');

module.exports = function analyseBundle(statement, filecontext) {
    let statementArray = statement.replace(/^import +/, '').split('from');

    // 文件路径
    let filepath = fullPath(statementArray.pop().trim().replace(/['"]/g, ''), filecontext);

    // 引入的内部赋值语句写法
    let argsCode = [];
    if (statementArray.length > 0) {
        if (statementArray[0].indexOf('{') > -1) {
            let args = statementArray[0].replace('{', '').replace('}', '').split(',');

            for (let i = 0; i < args.length; i++) {
                let arg = args[i].trim();
                if (!arg) continue;

                // 兼容 `import { 原名 as 别名 }` 的命名导入别名写法
                let aliasPair = arg.split(/\s+as\s+/);
                let exportName = aliasPair[0].trim();
                let localName = aliasPair.length > 1 ? aliasPair[1].trim() : exportName;

                argsCode += "var " + localName + "=__pkg__scope_args__." + exportName + ";\n";
            }

        } else {
            let specifier = statementArray[0].trim();

            // 兼容 `import * as ns from` 的命名空间导入写法
            let namespaceMatch = specifier.match(/^\*\s+as\s+(.+)$/);
            if (namespaceMatch) {
                argsCode += "var " + namespaceMatch[1].trim() + "=__pkg__scope_args__;\n";
            } else {
                argsCode += "var " + specifier + "=__pkg__scope_args__.default;\n";
            }
        }
    }

    return {
        filepath,
        statement: `__pkg__scope_args__=window.__pkg__getBundle('${urlToIndex(filepath)}');\n${argsCode}`
    };
};