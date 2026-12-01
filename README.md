<div align="left">
    <a href="https://github.com/zxl20070701">
        <img src="https://zxl20070701.github.io/images/zxl20070701.jpg" height="80" width="80" style="border-radius: 50%; vertical-align: middle;" alt="avatar">
    </a>
    <h1 style="display: inline-block; vertical-align: middle; margin-left: 16px;">zxl20070701.github.io</h1>
</div>

> 把日常的积累做成能用的工具 —— 基于原生 HTML / CSS / JavaScript 构建的个人文档笔记与在线工具箱，零第三方运行时依赖。

<p>
    <a href="https://github.com/zxl20070701/zxl20070701.github.io" target="_blank">
        <img alt="GitHub repo stars" src="https://img.shields.io/github/stars/zxl20070701/zxl20070701.github.io">
    </a>
    <a href="https://github.com/zxl20070701/zxl20070701.github.io">
        <img src="https://img.shields.io/github/forks/zxl20070701/zxl20070701.github.io" alt="forks">
    </a>
    <a href="https://github.com/zxl20070701/zxl20070701.github.io/issues">
        <img src="https://img.shields.io/github/issues/zxl20070701/zxl20070701.github.io" alt="issues">
    </a>
    <a href="https://gitee.com/zxl20070701/zxl20070701.github.io" target="_blank">
        <img alt="Gitee repo stars" src="https://gitee.com/zxl20070701/zxl20070701.github.io/badge/star.svg">
    </a>
    <a href="https://gitee.com/zxl20070701/zxl20070701.github.io">
        <img src="https://gitee.com/zxl20070701/zxl20070701.github.io/badge/fork.svg" alt="forks">
    </a>
    <img alt="License" src="https://img.shields.io/badge/License-MIT-blue">
    <img alt="Runtime" src="https://img.shields.io/badge/runtime-Node.js-339933">
    <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26">
    <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6">
    <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E">
</p>

<p>
    <a href="https://zxl20070701.github.io" target="_blank">🌐 在线访问</a>
    &nbsp;·&nbsp;
    <a href="https://github.com/zxl20070701/zxl20070701.github.io" target="_blank">🐙 GitHub</a>
    &nbsp;·&nbsp;
    <a href="https://gitee.com/zxl20070701/zxl20070701.github.io" target="_blank">📦 Gitee</a>
</p>

## 项目简介

这是一个集**个人文档笔记**与**在线实用工具箱**于一体的开源主页：一方面沉淀编程、数学、计算机等方向的学习与实践经验，另一方面提供一批开箱即用的浏览器工具，服务日常工作与生活场景。

项目全部功能直接基于浏览器原生能力开发，未引入任何第三方运行时库；开发服务器与打包流程也由自研的 Node.js 脚本完成，保持轻量、可控。

## 功能特性

- 📒 **文档笔记**：覆盖编程、数学、物理、化学、生物、计算机、经济、历史、哲学、语言、面试、教程、生活等主题，支持代码块与数学公式等特殊内容录入。
- 🧰 **在线工具箱**：内置代码 / 图片 / 音频编辑、录屏截图、数据可视化、图表绘制等多类即用工具，打开网页即可使用。
- 📱 **多端自适应**：自动识别手机与桌面浏览器访问，并切换为对应的移动端 / 桌面端布局呈现。
- ⚡ **原生零依赖**：基于原生 HTML / CSS / JavaScript 与 Canvas / SVG / WebGL 实现，不依赖第三方运行时框架。

## 技术栈

- **前端**：原生 HTML5、CSS3（SCSS）、JavaScript
- **渲染能力**：Canvas、SVG、WebGL
- **工程化**：自研 Node.js 开发服务器与构建脚本（`bin/`、`config/`）
- **部署形态**：静态站点，GitHub Pages

## 本地开发

> 项目不依赖任何第三方 npm 包，无需执行 `npm install`；Node.js 版本不限。

启动开发服务器：

```bash
npm run dev
```

启动成功后，在浏览器访问：http://127.0.0.1:20000/

完成开发后执行打包，产物输出至 `docs/toolbox/dist`：

```bash
npm run build
```

## 功能预览

### 文档笔记

常用知识点的快速查询与记录，支持代码、数学公式等特殊内容录入：

<img src="https://zxl20070701.github.io/images/snipping/notebook.jpeg">

笔记支持数学公式等特殊格式录入：

<img src="https://zxl20070701.github.io/notebook/images/formula.jpeg">

### 实用工具

#### 多端适配

项目会自动检测访问设备并切换呈现效果，分别提供手机模式与电脑模式：

- 手机模式访问

<img src="https://zxl20070701.github.io/images/snipping/mobile.jpeg">

- 电脑模式访问

<img src="https://zxl20070701.github.io/images/snipping/pc.jpeg">

#### 部分功能清单

<table>
    <tbody>
        <tr>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/code-editor.jpeg">
                <br><b>代码编辑器</b>
                <br>浏览器内轻量代码编辑与即时预览
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/image-editor.jpeg">
                <br><b>图片编辑器</b>
                <br>画布内图片裁剪、涂鸦与标注处理
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/recorder-screen.jpeg">
                <br><b>录屏软件</b>
                <br>基于浏览器能力的屏幕录制
            </td>
        </tr>
        <tr>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/regexper-visualization.jpeg">
                <br><b>正则表达式可视化</b>
                <br>正则表达式结构拆解与可视化呈现
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/audio-editor.jpeg">
                <br><b>音频编辑器</b>
                <br>在线音频剪辑与处理
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/snipping-tool.jpeg">
                <br><b>截图工具</b>
                <br>页面 / 屏幕区域截取与标注
            </td>
        </tr>
        <tr>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/model-editor.jpeg">
                <br><b>3D 模型编辑器</b>
                <br>WebGL 场景下的模型查看与编辑
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/excel.jpeg">
                <br><b>Excel 表格</b>
                <br>在线电子表格读写与编辑
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/geo-json.jpeg">
                <br><b>geoJSON 查看器</b>
                <br>地理 JSON 数据的地图化预览
            </td>
        </tr>
        <tr>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/drawio.jpeg">
                <br><b>draw.io</b>
                <br>流程图 / 架构图绘制
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/type-practice.jpeg">
                <br><b>金山打字通</b>
                <br>键盘指法与输入速度训练
            </td>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/job-resume.jpeg">
                <br><b>简历制作</b>
                <br>在线简历排版与生成
            </td>
        </tr>
        <tr>
            <td align="center">
                <img src="https://zxl20070701.github.io/images/snipping/echarts.jpeg">
                <br><b>可视化图表</b>
                <br>基于 Canvas / SVG / WebGL 的图表渲染
            </td>
        </tr>
    </tbody>
</table>

> 所有功能仍在持续完善与丰富中，如有建议或希望新增的工具，欢迎通过 [提交 Issue](https://github.com/zxl20070701/zxl20070701.github.io/issues) 留言反馈。

## 版权

MIT License

Copyright (c) [zxl20070701](https://zxl20070701.github.io/notebook/home.html) 走一步，再走一步
