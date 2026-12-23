# 数学探险号

[进入互动课堂](https://leverly.github.io/math-express/)

在云谷大桥当计时员，在青草农场数脚印。每节课依次经历真实情境、大胆猜想、亲手操作、发现规律、抽象公式和迁移挑战。

| 课程 | 核心问题 | 源码 |
| --- | --- | --- |
| [火车过桥](https://leverly.github.io/math-express/train-bridge/) | 车头到达对岸后，为什么还要再走一个车长？ | [train-bridge](lessons/train-bridge/) |
| [鸡兔同笼](https://leverly.github.io/math-express/chicken-rabbit/) | 替换一只动物，脚的总数如何改变？ | [chicken-rabbit](lessons/chicken-rabbit/) |

首页可下载两个包含讲解、音乐、模型和回顾动画的离线 HTML。打开后点击课程中的喇叭听讲解。网页左上角的列车标志可返回首页。[学生实验单和教师提问页](materials/chicken-rabbit.pdf)可配合第二课使用。

## 本地构建

使用 Node.js 20 或以上版本。根目录运行以下命令。

```sh
npm run setup
npm run build
python3 -m http.server 8000 --directory publish --bind 127.0.0.1
```

访问 http://127.0.0.1:8000/ 预览网站。单文件位于各课程的 offline 目录。构建时会复制静态首页、封面和配套资料，并给网站里的课程标题加上返回入口。各课的离线版保持独立。

## 验收和发布

使用 Playwright 的 Chromium。若没有安装浏览器，先在 lessons/train-bridge 下执行 npx playwright install chromium，或者设置 CHROMIUM_PATH 指向本机 Chromium 程序。

- 根目录运行 npm test 检查两节课的互动、音视频、触屏和降级模式。
- npm run test:site 用本地 HTTP 服务检查首页和课间导航。设置 SITE_URL 指向以斜杠结尾的线上首页，可验证部署。
- npm run covers 从已构建的 3D 场景重新生成课程封面。如有改动，重新运行 npm run build。
- main 保存课程源码和原始媒体。GitHub Pages 使用 gh-pages 分支的根目录，发布内容为 publish/ 下的文件，包含 .nojekyll。
