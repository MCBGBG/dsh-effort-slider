# 思考强度滑块（Effort slider）

中文 | [English](README.en.md)

![思考强度滑块卡片效果图（High 档）](docs/preview.png)

将 DeepSeek Harness 输入框的模型菜单（`conversation.input.model`）替换为 Codex 风格的思考强度卡片：

- 卡片标题显示当前推理等级。
- 滑块档位来自所选模型声明的 `reasoning.efforts`。
- 非最高档使用 `#2563eb` 蓝色填充、`#EEF2F7` 轨道背景，轨道高 22px，内部是 20px 白色圆形滑块，圆点为柔和灰/白。
- 最高档切换为紫蓝渐变轨道，并带有流光、星点、滑块光晕脉冲和一次性弹跳动效。
- 模型行点击后打开按 provider 分组、可搜索的模型列表。
- 重置按钮可恢复 provider 默认等级。
- 底部为智能体团队协作开关，附带说明按钮和内联停用确认。

`/model` 命令弹窗不会被替换；它与卡片读写同一个每会话模型目录，任一处修改都会同步。

## 使用方法

1. 点击输入框右侧的模型控件（发送按钮旁）。
2. 拖动、点击或用键盘操作滑块：
   - `←` / `→` / `↑` / `↓` 切换等级。
   - `Home` / `End` 跳到最低档 / 最高档。
3. 点击模型行切换模型；切换后会应用该模型的默认推理等级。
4. 点击右上角重置按钮恢复 provider 默认等级。
5. 使用底部的智能体团队协作开关。点击 info 按钮可展开功能说明；如果已经使用过模型，停用前会先显示确认。

`Esc` 关闭卡片（或在模型列表中返回强度视图），焦点回到输入框控件。模型列表中 `Shift+Tab` 返回强度视图，未选择模型时关闭卡片。点击卡片外部会关闭卡片但不移动焦点。

模型列表在模型总数超过 4 个时显示搜索框：搜索框保持焦点，`↑`/`↓` 循环高亮匹配项，`Enter` 或 `Tab` 选中。模型不超过 4 个时省略搜索框，列表行可直接用 Tab 聚焦。

## 行为说明

- 只有模型目录提供 `reasoning.efforts` 的模型才显示滑块；其他模型仍可切换，卡片会提示不支持推理等级。
- provider 的 effort 数组按从低到高排序，最高档是最后一个声明的 effort。仅当 provider 未声明默认 effort 时才显示 `Default` 档。
- 拖动或按键时滑块会立即预览目标档位，在最后一次操作后约 160ms 合并提交，并等待前一次选择完成。选择提交期间触发器显示 spinner，模型列表和智能体团队协作开关被禁用，滑块仍可继续拖动（提交会排队等待）。
- 选择失败时会在卡片中显示错误，且不会改变已保存的选择。加载失败提供 Retry；选择失败提供 Dismiss，重新选择档位或模型即可重试。
- 最高档动效遵循 `prefers-reduced-motion: reduce`，在该模式下退化为静态渐变高亮。
- 布局、阴影和部分文字使用宿主 `--dsw-*` token；滑块配色、等级标题、模型名称、模型徽章和智能体团队协作行使用本设计指定的固定颜色。

## 兼容性

- 面向 DSH `0.2.2-rc.5` 构建。
- 插件通过注册在 `现有座位最低优先级 − 1` 来遮蔽输入框原有的模型座位（最低优先级渲染）。禁用或移除插件后会恢复原有模型菜单和智能体团队协作开关。若未来 DSH 改名该座位，插件会静默停止遮蔽，此时请禁用插件并检查更新。
- 智能体团队协作开关和停用确认基于 `agentTeam` / `modelSelection` projection 以及 `remote.agentTeams` 重新实现。若上游的开关条件、文案或响应处理发生变化，需要同步调整。
- 由于替换了整个座位，其他插件注册到 `conversation.input.model.label` / `conversation.input.model.options` 的贡献在本插件启用时不会渲染。当前 profile 中唯一的 `.options` 贡献者是智能体团队协作（本插件已重新实现），`.label` 没有内置贡献者。模型目录自带的 badge 由本插件渲染。
- 停用确认以内联卡片形式显示，而不是宿主原有的全局模态框；触发条件相同（`modelSelection.lastUsed !== null`）。
- 卡片使用 CSS Anchor Positioning，与宿主原有的输入框菜单要求一致。

## 隐私

插件读取当前会话的模型目录、模型选择 projection 和智能体团队协作 projection，并调用已有的 `session.selectModel` 与 `agentTeams.setEnabled` remote。插件不会把数据发送到其他位置，也不会读取凭据。提交的选择由现有 remote 按正常流程持久化；插件不新增自己的 session 事件类型。

## 开发

文件说明：

- `client.js` — 浏览器端模块（通过共享模块表加载 React，不导入 Harness Client 包）。
- `index.js` — 空的 Host 半部分。
- `cordis.patch.yml` — 插入 `effort-slider` 这一行。
- `locale/*.json` — Plugin Manager 的显示元数据。
- `icon.svg` — 插件图标。
- `docs/preview.png` — 本 README 使用的效果预览图。
- `dist/local-effort-slider-1.0.0.tgz` — 打包产物。

使用 Plugin Manager 的 **Add plugin** 操作，或把 `plugin_manager install_bundle` 指向本目录即可安装；安装后若没有立即出现新控件，请刷新窗口。

## 打包

`dist/local-effort-slider-1.0.0.tgz` 由以下命令生成：

```sh
npm pack --pack-destination dist
```

其中包含 `package.json` 的 `files` 字段列出的全部运行时文件。解压后将 Plugin Manager 指向解压目录即可安装。
