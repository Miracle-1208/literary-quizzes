# 小测 · 文学小测试

如果你写一本自传，最容易改动哪一部分真相？

<p>
  <img src="autobiography/dist/assets/cover.webp" alt="我的自传，墨青色封面" height="330">
  <img src="我的自传-小传样张.png" alt="小传《迟来的公道》" height="330">
</p>

## 开始体验

[下载整个项目（ZIP）](https://github.com/Miracle-1208/literary-quizzes/archive/refs/heads/main.zip)，解压后双击下面的 HTML 文件，用浏览器打开即可。试测和审阅都可以离线进行，无需安装依赖、注册账号或配置模型。

| 打开哪个文件 | 可以做什么 |
| --- | --- |
| [我的自传.html](./我的自传.html) | 点击封面，选 10 题简约版或 20 题详细版。读完人物小传，可以把这一页保存为图片。 |
| [我的自传-小传审阅.html](./我的自传-小传审阅.html) | 直接挑选篇名，切换五个倾向，比较同一人物的长短稿。含全部结局。 |
| [供奉与献祭.html](./供奉与献祭.html) | 在六个场景中做出取舍，同分时有加题。结尾揭示你最想守住什么，又经常为此放下什么。 |

## 我的自传

《我的自传》从文学中的“不可靠叙述者”出发。读者面对一段往事，决定哪些细节值得写进书里。最后读到的是一篇人物小传，先写一个人怎样生活，再写他回首往事时最容易悄悄改掉什么。

五个维度各有三个方向，共 243 种组合。每个版本都有 27 个篇名，每个篇名有 9 种写法。浏览器根据答案查找预先写好的文章，不向服务器发送答卷。不同答法可能得到同一篇小传。另有 15 篇供部分跳题时使用的短稿，全卷跳过时留白。

这些小测用于文学娱乐与自我观察。人物小传是创作，未经过心理测量学验证。

## 创作资料

- [出题与审稿要求](./00-小测核心要求.md) 和 [最新题稿（Word）](./不可靠叙述者-测评设计与题目审阅稿-第四版修订3.docx)。根目录也保留了早期修订稿。
- [小传编排与计分](./autobiography/writing/小传编排.md)、[人物小传原稿](./autobiography/writing/portraits.cjs) 和 [美术与字体说明](./autobiography/美术与字体.md)。
- [调研与选题手记](./小红书小测调研与选题手记.md)、[试读与封面样卡](./选题样卡/) 和 [《供奉与献祭》九种结局预览](./九种结局预览.png)。
- [当前小传样张](./我的自传-小传样张.png) 与 [早期后记样张](./我的自传-后记样张.png)。早期文档和样图记录创作过程，当前结果以小传为准。

## 本地修改

网页源码在 [autobiography/dist](./autobiography/dist/)。题干和选项方向在 [questions.js](./autobiography/dist/questions.js)，小传原稿与查找规则在 [writing](./autobiography/writing/)。修改文字后，可在项目根目录用 Node.js 运行以下命令。脚本只使用 Node.js 内置模块。

```sh
node autobiography/writing/compile.cjs
node autobiography/writing/check.cjs
node autobiography/writing/review.cjs
node autobiography/offline.cjs
```

依次生成小传库、核对两版所有完整答法和跳题分支、生成审阅页、生成离线单文件。新增汉字时，记得检查字体子集是否覆盖这些字。

## 部署

将 `autobiography/dist/` 作为静态网站的发布目录即可。想保留问答体验的悬念，可只发布该目录，把审阅页留给编辑使用。题目和结果文本仍可从开源仓库中查阅。

如果使用 ChatGPT Sites，在 `autobiography/.openai/hosting.json` 中填入自己的项目 ID。仓库不包含原站点的关联信息。

```json
{
  "project_id": "YOUR_PROJECT_ID",
  "static": { "directory": "dist" }
}
```

## 许可证

本项目的原创代码、文稿和美术素材采用 [MIT 许可证](./LICENSE)。字体子集沿用各自的 SIL Open Font License 1.1，详见 [宋体授权](./autobiography/dist/assets/song-license.txt) 和 [手写体授权](./autobiography/dist/assets/brush-license.txt)。手记引用的外部资料与链接保留各自的权利声明。
