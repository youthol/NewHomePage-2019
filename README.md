# 青春在线网站模板

本仓库保留 2019 年青春在线改版静态页面，并在 `webplus/` 中收录当前提供的 WebPlus 模板源码。

## 目录说明

| 路径 | 用途 |
| --- | --- |
| 根目录的 `.html`、`css/`、`js/`、`img/`、`font/` | 2019 年改版静态页面，保留原有内容 |
| `webplus/` | 本次收录的WebPlus 模板（已清理未引用资源），来源目录：`青春在线_手机版v18+_6默认_ai辅导员` |

## WebPlus 模板

模板保留原有 39 个页面及其依赖资源，共 265 个文件，约 26.93 MiB。已移除 136 个未被页面依赖链使用的静态资源（约 55.37 MiB，减少 67.3%）。保留文件的内容和路径与原始模板一致，清理明细见 [资源清理说明](docs/webplus-resource-audit.md)。

| 路径 | 用途 |
| --- | --- |
| `webplus/main.htm` | 首页入口 |
| `webplus/listcolumn.htm` | 栏目列表页 |
| `webplus/displayinfo.htm` | 文章内容页 |
| `webplus/css/`、`webplus/js/`、`webplus/images/`、`webplus/font/` | 样式、脚本、图片和字体资源 |
| `webplus/js/ai-widget.js` | 首页 AI 辅导员入口组件，链接至外部咨询页面 |
| `webplus/` 下其他 `.htm` 和资源子目录 | 随原模板保留的专题页、历史页面及配套资源 |

### 预览与部署

- 本地打开 `webplus/main.htm` 可查看部分静态结构。模板含 WebPlus 的 `frag`、`portletmode` 和动态占位符，导航、新闻、搜索等内容依赖平台渲染；本地预览和 GitHub Pages 无法完整还原网站。
- 导入 WebPlus 时，将 `webplus/` **内部的全部文件和子目录**打包为 ZIP，确保 ZIP 根目录直接包含 `main.htm`、`listcolumn.htm`、`displayinfo.htm`，不要额外套一层 `webplus/`。
- 在 WebPlus 后台核对模板页面、窗口、栏目数据源和页面绑定，并通过平台预览确认首页、列表页、文章页及移动端效果。仓库文件不包含后台数据库、窗口登记或栏目绑定配置。
- 上传 GitHub 用于版本管理，不会自动部署或更新官网。

### 后续维护

在组织仓库创建工作分支，修改 `webplus/` 对应文件后提交 PR，审核后合并。部署前保留现有模板和后台配置备份，先预览再发布。

## 2019 年静态页面原说明

- html 文件是模板文件。
- index 和 home 页面的样式都在 main.css 中。
- 导航栏和底部信息样式分离。
