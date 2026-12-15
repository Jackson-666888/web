# Jackson Zheng

从仓库根目录执行 `python3 -m http.server 8080 --bind 127.0.0.1` 可在 http://127.0.0.1:8080/ 预览。站内链接以域名根目录为基准。

- 在 src/content.mjs 维护文章、项目及配图。修改后用 Node.js 运行 `node build.mjs` 生成网页、RSS 和站点地图。
- 首页、项目案例和关于页模板在 build.mjs。样式在 src/style.css，首页点阵在 src/hero.js。
- 新页面或改标题时，用安装了 playwright-core 和 Chrome 的环境运行 `node covers.mjs`，会同时构建网页和生成分享图。
- GitHub Pages 直接提供静态文件，发布时保留 CNAME 和 .nojekyll，并提交生成的页面与封面。

## 互动功能

- 在 src/sections.mjs 更新近况、实验说明和文章主题。近况按日期手动维护。
- src/site.js 负责搜索、深色模式、文章工具与本地模拟。搜索索引 search.json 由 build.mjs 生成，在第一次打开搜索时读取。
- 首页支持横滑或点击数字切换。系统开启减少动态效果时，切换直接显示结果。
