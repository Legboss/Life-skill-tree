[Українська](README.md) · [Русский](README.ru.md) · [English](README.en.md) · **中文** · [日本語](README.ja.md) · [한국어](README.ko.md)

# 人生技能树

一个以 MMORPG 天赋树形式呈现的职业导航工具。圆心是九年级，外面一圈圈依次是高中、职业学校、大专、大学、硕士和博士，最外圈是各种职业。标记你已经掌握的技能，选择目标职业，就能看到通往它的路径：要学什么、大约需要几年，以及在所选国家的收入水平。

目前数据库包含 362 种职业、495 项技能和 30 个国家。网站支持俄语、乌克兰语、英语、中文、日语和韩语，可在右上角切换语言。

## 如何打开

- **在线：** https://legboss.github.io/Life-skill-tree/
- **本地：** 下载仓库，双击打开 `site/index.html`。只有加载字体时需要联网。

## 项目结构

```
data/                 全部数据，普通 JSON 文件
  levels.json         教育层级（圆环）及其年限
  skills.json         技能：学习内容、层级、前置技能
  professions.json    职业及其薪资系数
  countries.json      国家、平均工资、各职业的修正
  salary-sources.json 用于自动采集的公开薪资来源
  i18n/ui.json        所有语言的界面文字
  i18n/<语言>.json     技能、职业、层级和国家的翻译（en、uk、zh、ja、ko）
site/
  index.html          页面本身
  data.js             由下方命令从 data/ 生成，请勿手动修改
tools/
  build.mjs           校验数据并生成 site/data.js
  update-salaries.mjs 使用本地 AI 模型采集薪资
```

只需要 Node.js 18 或更高版本，无需安装任何依赖包。

```
node tools/build.mjs           校验数据并生成 site/data.js
node tools/build.mjs --check   仅校验
```

每次修改数据都会自动检查：GitHub 会对每个 pull request 运行相同的校验。它能发现 id 拼写错误、不存在的技能、循环依赖以及不是由圆心向外延伸的路径，并提示尚未翻译的技能和职业。合并到 `main` 后网站会自动发布。

## 参与贡献

任何人都可以为职业添加步骤、新增职业，或修正薪资和翻译。如果不想直接改文件，只需按照"为职业建议步骤"模板提交一个 Issue。详细说明和示例见 [CONTRIBUTING.md](CONTRIBUTING.md)（乌克兰语，另有[俄语版](CONTRIBUTING.ru.md)）。

数据库的主要语言是乌克兰语：`data/` 中的名称和描述用乌克兰语编写。新增技能或职业时，可以同时在 `data/i18n/<语言>.json` 中补充翻译，也可以先不写：构建时会列出缺少的翻译，之后会有人补上。

## 薪资与 AI

职业薪资 = 国家平均工资 × 近似系数。已知准确数据的，存放在 `countries.json` 的 `salaries` 字段中，并覆盖估算值。

可以用本地模型（Ollama、LM Studio 等）自动采集：

```
node tools/update-salaries.mjs UA
```

Windows 下也可运行 `update-salaries.bat`。脚本读取 `salary-sources.json` 中列出的网页，让模型提取数字并附上原文引用，只保留引用确实出现在页面上的数据。结果先作为建议保存到 `data/salary-proposals/`，经你审核后，再用 `--apply` 写入数据库。

## 计划

- 角色卡：根据已标记技能计算等级和职业，加入成就。
- 适合手机的版本。
- 任务：把每项技能拆分成小任务。

## 许可证

代码：MIT（`LICENSE`）。`data/` 中的数据：CC BY-SA 4.0（`data/LICENSE.md`）。只要注明来源并以相同条款分享修改，就可以自由使用和修改。
