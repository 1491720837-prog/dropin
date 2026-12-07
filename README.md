# DropIn 2.0
**DropIn — Less Searching, More Learning.**

**从一个收藏入口，到一个主动陪你学习的 AI 助手。**

DropIn 是一个面向日常学习、深度阅读和知识工作的主动式个人知识助手（Proactive Personal Knowledge Agent）。

你只需要像平时使用文件传输助手一样，把感兴趣的文章、链接和想法发给它。它会结合你的时间安排、阅读习惯与个人知识，在合适的时候把想读的内容送到你面前，也会在你阅读、写作或整理思路时，让过去积累的知识重新派上用场。

不必改变原有的信息收藏习惯，也不必每天刻意整理知识库。

让收藏真正走向学习，让学过的知识重新回到你的工作与生活中。

## 01 / 你是否也有这样的经历？

<table>
<tr><td width="150"><img src="docs/images/dropin-2/collect.png" alt="随手转发收藏的文章" width="150"></td><td><p><strong>收藏了很多，却从来没有读过。</strong></p><p>看到好文章就随手转发给文件传输助手，想着以后有时间再读。结果收藏越来越多，真正需要的时候，却怎么也找不到。</p><p>DropIn：转发即收藏，让原本被动等待你打开的聊天入口，成为可以委托任务的个人知识助手。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/idle.png" alt="在午休看手机" width="150"></td><td><p><strong>明明有时间，却总是没有开始学习。</strong></p><p>午休、等人、开会前，明明有十几分钟的碎片时间。想读点东西，又不知道读什么，在看文章和刷短视频之间犹豫了一下，时间就过去了。</p><p>DropIn：发现合适的阅读机会，将已经想读的内容直接呈现给你，降低开始学习的成本。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/deep-read.png" alt="阅读深度长文" width="150"></td><td><p><strong>有价值的知识，总是出现在不合适的时间。</strong></p><p>偶然刷到一篇很有价值的深度长文，但当下只有五分钟。于是先收藏起来。几天后写方案时，恰好需要其中的某个观点，却早已忘记它在哪里。</p><p>DropIn：在适合深读的时间安排学习，在真正需要知识的时候主动找回相关内容。</p></td></tr>
</table>

我们希望将一个原本「死」的文件传输助手，变成一个「活」的 AI 助手。

它不仅帮你收藏信息，还能理解你的学习意图、感知你的当前情境，在你需要的时候主动提供帮助。

![Before · 被动的知识收藏 / After · 主动的知识助手](docs/images/dropin-2/before-after.png)

---

## 02 / 二期的两大核心功能

### Feature 01 · 主动学习安排

**把「以后再读」，变成一次真正的阅读。**

DropIn 结合你的日历安排、可用时长、阅读偏好与待读资料，在合适的时候主动安排学习。

15 分钟的碎片时间，可以阅读一个轻量案例；一个小时的完整空档，可以留给一篇深度长文；周末的连续时间，则可以用于系统性的知识学习。

无需重新翻找收藏记录，无需在大量信息中反复选择。当合适的阅读机会出现时，知识已经在你面前。

你也可以随时调整阅读顺序、延期、跳过或者告诉 DropIn，什么样的安排更适合自己。

### Feature 02 · 主动知识复现

**让学过的知识，在真正需要的时候再次出现。**

当你正在飞书中写作、整理研究资料、构思一个产品方案，或者在 Folio 中阅读新的知识时，DropIn 可以结合当前任务，寻找过去积累的相关知识。

它可能是一段曾经高亮的原文、一张自己整理过的知识卡片、一篇相关案例，也可能是过去与 AI 讨论过的某个问题。

知识不再只是静静地躺在知识库中，而是与正在发生的学习、思考和创造建立连接。

| 知识复现形式 | 适用情境 |
|---|---|
| 一句话观点 | 快速唤起已经学习过的概念 |
| 原文片段 | 写作、论证时需要具体依据 |
| 个人知识卡片 | 找回曾经形成的理解 |
| 相关资料推荐 | 需要进一步深入探索 |
| 完整知识画布 | 恢复过去的思考过程 |

**不只是帮你记住收藏了什么，更希望帮你找回此刻真正用得上的知识。**

---

## 03 / 主动推荐策略

### When × What × How

一个真正的主动式知识助手，不应该只是更频繁地发送通知。

它需要理解什么时候出现是合适的、什么知识值得呈现，以及怎样呈现才不会打断用户正在进行的事情。

![DropIn 主动推荐策略图](docs/images/dropin-2/recommendation.png)

图 1 · DropIn 主动推荐策略：从情境感知到内容选择，再到介入方式与反馈更新。目标架构示意。

### When — 什么时候出现？

DropIn 通过日历、用户约定、阅读行为和当前知识活动，识别可能存在的学习机会。

| 使用的信息 | 判断目的 |
|---|---|
| 日历安排 | 当前有没有足够的连续空闲时间 |
| 阅读委托 | 用户是否已经表达过阅读意愿 |
| 历史阅读习惯 | 哪些情境更适合开始学习 |
| 当前知识活动 | 用户是否正在处理相关内容 |
| 历史介入反馈 | 当前是否适合接受帮助 |
| 勿扰与授权 | 是否允许 Agent 主动介入 |

日历空闲不等于用户想学习。当没有足够依据时，保持安静也是一种正确的决策。

### What — 呈现什么？

根据不同的用户情境，DropIn 采用不同的知识匹配策略。

![学习安排和知识复现](docs/images/dropin-2/what.png)

### How — 以什么形式出现？

并不是所有情境都需要完整的文章推荐，也并不是所有有价值的知识都值得打断用户。

![介入方式 · 从低打扰到更主动](docs/images/dropin-2/how.png)

通过不断积累用户的阅读行为和反馈，DropIn 希望逐渐形成更贴合个人习惯的主动推荐策略。

---

## 04 / 核心产品链路

### 一个不断成长的个人知识飞轮

DropIn 将原本分散在聊天工具、阅读工具与知识库中的知识活动连接起来。

从收藏、安排、阅读、沉淀，到再次复现，每一次知识活动都可以成为下一次学习的 Context。

![DropIn 知识飞轮图](docs/images/dropin-2/flywheel.png)

图 2 · DropIn 知识飞轮：学习形成知识与行为数据，持续更新个人 Context，驱动下一轮主动学习与知识复现。

### Step 01. Capture · 低摩擦知识采集

<table><tr><td width="115"><img src="docs/images/dropin-2/capture.png" alt="转发给 Bot" width="112"></td><td><p>延续用户原有的信息收藏习惯，不增加额外的知识管理负担。</p><p>用户只需要向 Bot 转发一篇文章，附上自己的想法、备注或者阅读要求。</p><p>DropIn 将资料、意图和阅读委托保存下来。</p></td></tr></table>

### Step 02. Arrange · 主动学习安排

<table><tr><td width="115"><img src="docs/images/dropin-2/arrange.png" alt="日历中的阅读安排" width="112"></td><td><p>结合用户的日历、阅读偏好和任务状态，识别适合开始学习的机会。</p><p>不需要用户主动想起收藏过什么，DropIn 会在约定允许的情境下主动呈现待读内容。</p></td></tr></table>

### Step 03. Learn · 画布式深度阅读

<table><tr><td width="115"><img src="docs/images/dropin-2/learn.png" alt="Folio 阅读工作台" width="112"></td><td><p>一键进入 Folio 阅读工作台。</p><p>将原文阅读、思维画布、知识关联和 AI 协同理解整合到同一个学习空间，让用户不仅阅读知识，还能够逐渐形成自己的理解。</p></td></tr></table>

### Step 04. Remember · 知识沉淀

<table><tr><td width="115"><img src="docs/images/dropin-2/remember.png" alt="飞书知识库" width="112"></td><td><p>将学习成果同步到飞书知识库，包括原文关联、阅读笔记、个人理解与知识节点。</p><p>逐渐形成属于用户自己的知识资产，而不仅是原始信息的堆积。</p></td></tr></table>

### Step 05. Evolve · 持续积累个人 Context

每一次阅读、调整、反馈和知识沉淀，都可以帮助 Agent 更好地理解用户。

![User Context 与 Knowledge Context](docs/images/dropin-2/context.png)

这些信息经过适当的提取、核实和更新，能够在后续任务中被重新调用，帮助 Agent 做出更加个性化的判断。

### Step 06. Resurface · 让知识再次出现

当你正在阅读新的内容、写作或者开展一个新的研究项目时，Agent 将过去积累的相关知识与当前任务建立连接。

知识被重新理解、使用和创造，再次进入知识沉淀与更新的循环。

---

## 05 / Aha Moment

### 原来知识真的可以主动找到我。

**上午 09:30**

在微信或其他 IM 工具中看到一篇感兴趣的文章，顺手转发给 DropIn。

「这篇关于 Agent Memory 的文章不错，今天有空的时候提醒我读一下。」

**下午 14:00**

一场会议临时取消，出现了 25 分钟空档。在满足你之前的阅读约定后，DropIn 主动发来一条消息。

**DropIn**

你之前想读的 Agent Memory 文章预计需要 15 分钟，现在的时间正好合适。

**Agent Memory Architecture**

预计阅读时长 · 15 min

开始阅读

稍后再读

今天跳过

**下午 14:20**

在 Folio 中读完文章，并通过画布梳理了自己的理解。学习成果同步到飞书知识库。

**几天之后**

当你正在写一份 Personal Agent 的产品方案时，DropIn 主动找回你曾经整理过的记忆架构笔记。

原本可能躺在收藏夹里再也没有打开的知识，此刻成为了你正在创造的内容的一部分。

从「我存过一篇文章」，到「我真的读了它」，再到「我在需要的时候用上了它」。

这就是 DropIn 希望带来的改变。

## 当前进展

DropIn 二期现有版本已围绕飞书 IM Bot、待读收集与进度管理、明确阅读委托、日历检查、提醒及 Folio 入口开展联调。更丰富的阅读习惯学习、情境化内容匹配、写作场景下的知识主动复现仍是后续实现和验证的方向。

## 一期课程档案

<details>
<summary><strong>查看一期课程档案 · 研究、原型视频与设计图</strong></summary>


**《从信息到知识：主动式碎片化学习 Agent 设计研究》** 是D&I与华为合作的课程研究课题。

### 一期原型视频

https://github.com/user-attachments/assets/37fdf939-bd3f-40fd-b07d-d713f51a9cd5

### 研究背景

**用户调研。** 一期研究了用户怎样接收碎片信息、使用收藏，以及何时愿意重新打开它们。这些行为是二期选择飞书转发入口和阅读提醒的出发点。

**市场调研与知识管理链路。** 一期以「找、存、理、取、用、全」梳理知识管理工具。二期沿用这条链路，从保存一篇已经想读的文章，到在合适的时刻重新找到它并开始读。

**核心痛点。** 课程研究总结出知识难取、难用、难全。二期优先处理从「存下」到「开始读」的这一步。

<table>
<tr><th width="50%">一期 User Study 用户调研</th><th width="50%">一期市场调研与找、存、理、取、用、全链路</th></tr>
<tr><td><a href="docs/images/course/user-study.webp"><img src="docs/images/course/user-study.webp" alt="一期 User Study 用户调研" width="100%"></a></td><td><a href="docs/images/course/market-and-knowledge-path.webp"><img src="docs/images/course/market-and-knowledge-path.webp" alt="一期市场调研与找、存、理、取、用、全链路" width="100%"></a></td></tr>
<tr><td>了解用户的收藏习惯、学习动机和可接受的数据范围。</td><td>用「找、存、理、取、用、全」整理产品覆盖的环节。</td></tr>
<tr><th width="50%">一期研究梳理的三个核心痛点</th><td></td></tr>
<tr><td><a href="docs/images/course/core-pain-points.webp"><img src="docs/images/course/core-pain-points.webp" alt="一期研究梳理的三个核心痛点" width="100%"></a></td><td></td></tr>
<tr><td>归纳知识难取、难用、难全三个问题。</td><td></td></tr>
</table>

### 难取 · 知识复现难

<table>
<tr><th width="50%">难取章节封面</th><th width="50%">挑战一的核心痛点和核心需求</th></tr>
<tr><td><a href="docs/images/course/recall-cover.webp"><img src="docs/images/course/recall-cover.webp" alt="难取章节封面" width="100%"></a></td><td><a href="docs/images/course/recall-needs.webp"><img src="docs/images/course/recall-needs.webp" alt="挑战一的核心痛点和核心需求" width="100%"></a></td></tr>
<tr><td>说明知识复现的挑战。</td><td>梳理什么时候需要把知识找回来。</td></tr>
<tr><th width="50%">难取设计策略 Intention Model</th><th width="50%">难取交互流程</th></tr>
<tr><td><a href="docs/images/course/recall-intention-model.webp"><img src="docs/images/course/recall-intention-model.webp" alt="难取设计策略 Intention Model" width="100%"></a></td><td><a href="docs/images/course/recall-interaction-flow.webp"><img src="docs/images/course/recall-interaction-flow.webp" alt="难取交互流程" width="100%"></a></td></tr>
<tr><td>展示 Intention Model 如何组织意图和介入方式。</td><td>展示从触发到呈现的交互流程。</td></tr>
</table>

### 难用 · 知识复用难

<table>
<tr><th width="50%">难用章节封面</th><th width="50%">挑战二的核心痛点和核心需求</th></tr>
<tr><td><a href="docs/images/course/reuse-cover.webp"><img src="docs/images/course/reuse-cover.webp" alt="难用章节封面" width="100%"></a></td><td><a href="docs/images/course/reuse-needs.webp"><img src="docs/images/course/reuse-needs.webp" alt="挑战二的核心痛点和核心需求" width="100%"></a></td></tr>
<tr><td>说明收藏后仍难以应用的问题。</td><td>从核心痛点提炼复用需求。</td></tr>
<tr><th width="50%">难用设计策略</th><td></td></tr>
<tr><td><a href="docs/images/course/reuse-strategy.webp"><img src="docs/images/course/reuse-strategy.webp" alt="难用设计策略" width="100%"></a></td><td></td></tr>
<tr><td>展示如何拆解、组织和重新使用知识。</td><td></td></tr>
</table>

### 难全 · 知识体系化难

<table>
<tr><th width="50%">难全章节封面</th><th width="50%">挑战三与学习反馈</th></tr>
<tr><td><a href="docs/images/course/systematize-cover.webp"><img src="docs/images/course/systematize-cover.webp" alt="难全章节封面" width="100%"></a></td><td><a href="docs/images/course/systematize-challenge.webp"><img src="docs/images/course/systematize-challenge.webp" alt="挑战三与学习反馈" width="100%"></a></td></tr>
<tr><td>说明个人知识难以形成体系的问题。</td><td>展示持续学习与反馈的设计方向。</td></tr>
<tr><th width="50%">一期原型界面合集</th><th width="50%">一期分层架构图 Layered Diagram</th></tr>
<tr><td><a href="docs/images/phase-one-prototype.webp"><img src="docs/images/phase-one-prototype.webp" alt="一期原型界面合集" width="100%"></a></td><td><a href="docs/images/phase-one-layered-diagram.webp"><img src="docs/images/phase-one-layered-diagram.webp" alt="一期分层架构图 Layered Diagram" width="100%"></a></td></tr>
<tr><td>集中预览一期的原型界面。</td><td>展示一期方案的分层架构。</td></tr>
<tr><th width="50%">一期系统流程图 Flow Chart</th><td></td></tr>
<tr><td><a href="docs/images/phase-one-flow-chart.webp"><img src="docs/images/phase-one-flow-chart.webp" alt="一期系统流程图 Flow Chart" width="100%"></a></td><td></td></tr>
<tr><td>展示输入、系统处理和输出之间的关系。</td><td></td></tr>
</table>

</details>
