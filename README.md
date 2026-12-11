# DropIn 2.0
**DropIn — Less Searching, More Learning.**

DropIn 起源于同济大学设计创意学院（D&I）与华为合作的课程研究，探索如何通过主动式 AI Agent 将碎片化信息转化为个人知识。课程结束后，项目持续迭代与开发，逐步演进为面向日常学习、深度阅读和知识工作的个人知识助手。

**一期原型演示**

https://github.com/user-attachments/assets/37fdf939-bd3f-40fd-b07d-d713f51a9cd5

**从一个收藏入口，到一个主动陪你学习的 AI 助手。**

DropIn 是一个面向日常学习、深度阅读和知识工作的主动式个人知识助手（Proactive Personal Knowledge Agent）。

你只需要像平时使用文件传输助手一样，把感兴趣的文章、链接和想法发给它。DropIn 希望在合适的时间帮你开始学习，更希望在你阅读、写作或向 AI 提问时，让过去积累的知识主动回到眼前。

不必改变原有的信息收藏习惯，也不必每天刻意整理知识库。

让收藏真正走向学习，让学过的知识重新回到你的工作与生活中。

## 01 / 你是否也有这样的经历？

### 收藏了很多，为什么总是没开始读？

<table>
<tr><td width="150"><img src="docs/images/dropin-2/collect.png" alt="把文章转发到收藏" width="150"></td><td><p><strong>收藏了很多，却一直没打开。</strong></p><p>看到好文章就顺手转发给文件传输助手。过了几天，连自己存过什么都想不起来。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/idle.png" alt="在午休时翻找待读文章" width="150"></td><td><p><strong>好不容易有空，却不知道读什么。</strong></p><p>等人或午休时有十几分钟，光是翻找和挑选，就花了大半时间。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/deep-read.png" alt="暂时没空细读的长文" width="150"></td><td><p><strong>想认真读，却找不到一段完整的时间。</strong></p><p>通勤路上看到一篇值得细读的长文，当下只有五分钟。先存了下来，之后却一直没再打开。</p></td></tr>
</table>

DropIn 希望把「以后再读」变成一次真正的阅读。你可以像平时一样转发收藏；等有合适的时间，就能直接打开已经想读的那篇，不用再翻收藏夹。

### 学过的知识，为什么还是用不上？

<table>
<tr><td width="150"><img src="docs/images/dropin-2/recall-notes.webp" alt="阅读时翻看以前的笔记" width="150"></td><td><p><strong>明明读过，却怎么也想不起来。</strong></p><p>读到一个似曾相识的概念，想翻出之前写下的理解，却怎么也找不到，只好再问一遍 AI。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/find-source.webp" alt="写方案时翻找参考资料" width="150"></td><td><p><strong>写到关键处，想找论据却找不到。</strong></p><p>方案写到一半，记得读过一个合适的案例，但翻遍收藏和飞书，也没找到出处。</p></td></tr>
<tr><td width="150"><img src="docs/images/dropin-2/connect-ideas.webp" alt="对照两组研究笔记" width="150"></td><td><p><strong>学过不少东西，却没想到它们可以一起用。</strong></p><p>正在研究 Agent 什么时候该打断用户，却没想到之前读过的人机交互理论，恰好能解释眼下的问题。</p></td></tr>
</table>

DropIn 希望让旧笔记重新派上用场。读文章或写方案时，能找回想找的笔记和出处，也能发现自己还没想到的关联，而不用中断手头的思路。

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

**让过去的知识，在你需要它、甚至还没有意识到需要它的时候，再次出现。**

你正在 Folio 中读一篇文章，选中一个不理解的概念，准备向 AI 提问；或者正在飞书中写一份产品方案，突然需要一个理论依据。DropIn 的目标是感知这些知识活动，从你自己的知识库中发现真正有用的历史知识，而不是简单推荐更多相似文章。

它希望提供两种价值：

- **找回你想找的知识**：帮助阅读理解、寻找写作论据，减少反复搜索和重复提问。
- **发现你没想到的知识**：唤醒曾经学过的内容、连接原本没有意识到的知识关系，并在长期学习目标下适时安排知识巩固。

隔了一段时间重新打开项目时，也可以帮助恢复此前的思路与研究成果。

| 知识内容策略（What） | 用户能获得什么 |
|---|---|
| 原样复现 | 直接找回曾经积累的知识，保留原貌和来源 |
| 情境化综合 | 围绕当下问题连接多份知识，提供可溯源的解释或对照 |
| 体系化知识 | 找回已有知识框架、完整画布，或按需组织知识体系 |

检索后按当前任务实用性排序、去重和筛选，最多保留三条真正有用的知识，默认预览一条；不强行凑满。

**从一个不打扰的小点开始。** 发现有用知识时，先出现轻量小点或一句提示；你可以展开预览卡片、查看侧栏、跳转原文与画布，也可以什么都不做，让提示自动消失。常驻知识入口允许你随时主动调用。

> 知识复现为最新目标方案，优先在 Folio 中实现；飞书写作、跨应用 AI 提问感知仍需验证。系统不会默认读取第三方私有对话或全局记录键盘输入。

---

## 03 / 主动推荐策略

### When × What × How

一个真正的主动式知识助手，不应该只是更频繁地发送通知。它需要发现用户此刻的学习机会或知识需求，判断有没有真正有用的内容，再决定何时、以什么形式出现。

![DropIn 主动决策策略：行为证据、学习准备度与知识需求、When What How、执行复查](docs/images/dropin-2/proactive-strategy-v2.svg)

图 1 · DropIn 双业务主动决策架构（最新目标方案）。后台发现知识与用户可见提示是两件不同的事。

| 决策 | 主动学习安排 | 主动知识复现 |
|---|---|---|
| 感知 | 日历、委托、阅读行为、当前任务 | 选中、高亮、复制、真实提问、主动调用 |
| When · 什么时候出现 | 时间是否足够、是否愿意学习、是否适合被提醒 | 知识需求是否成立、知识是否有用、操作是否完成、是否刚被提示过 |
| What · 呈现什么 | 匹配目标和时间的阅读、续读、复习或整合任务 | 检索、排序、筛选；原样复现、情境化综合、体系化知识 |
| How · 怎样出现 | 飞书提醒、Folio 阅读入口，或保持静默 | 小点、提示条、预览卡片、侧栏；常驻入口供主动调用 |

日历空闲不等于用户想学习，选中文字也不等于用户有疑问。系统结合连续证据，而不是将每个动作直接变成一条通知。

首版介入控制以规则为主：检查用户是否完成当下操作、是否允许该提示形式、是否已经提示过相同内容。用户明确请求时直接检索；主动呈现前检查授权、勿扰、任务及文档版本。没有合适机会或知识时，保持安静也是正确决策。

---

## 04 / 核心产品链路

### 一个不断成长的个人知识飞轮

DropIn 将原本分散在聊天工具、阅读工具与知识库中的知识活动连接起来。

从收藏、安排、阅读、沉淀，到再次复现，每一次知识活动都可以留下新的证据，经过整理形成个人记忆，在下一次决策中按需进入 Context。

![DropIn 知识飞轮图](docs/images/dropin-2/flywheel.png)

图 2 · DropIn 知识飞轮：学习形成知识与行为数据，持续更新个人 Memory，并在运行时组装 Context，驱动下一轮主动学习与知识复现。

### Step 01. Capture · 低摩擦知识采集

<table><tr><td width="115"><img src="docs/images/dropin-2/capture.png" alt="转发给 Bot" width="112"></td><td><p>延续用户原有的信息收藏习惯，不增加额外的知识管理负担。</p><p>用户只需要向 Bot 转发一篇文章，附上自己的想法、备注或者阅读要求。</p><p>DropIn 将资料、意图和阅读委托保存下来。</p></td></tr></table>

### Step 02. Arrange · 主动学习安排

<table><tr><td width="115"><img src="docs/images/dropin-2/arrange.png" alt="日历中的阅读安排" width="112"></td><td><p>结合用户的日历、阅读偏好和任务状态，识别适合开始学习的机会。</p><p>不需要用户主动想起收藏过什么，DropIn 会在约定允许的情境下主动呈现待读内容。</p></td></tr></table>

### Step 03. Learn · 画布式深度阅读

<table><tr><td width="115"><img src="docs/images/dropin-2/learn.png" alt="Folio 阅读工作台" width="112"></td><td><p>一键进入 Folio 阅读工作台。</p><p>将原文阅读、思维画布、知识关联和 AI 协同理解整合到同一个学习空间，让用户不仅阅读知识，还能够逐渐形成自己的理解。</p></td></tr></table>

### Step 04. Remember · 知识沉淀

<table><tr><td width="115"><img src="docs/images/dropin-2/remember.png" alt="飞书知识库" width="112"></td><td><p>将学习成果同步到飞书知识库，包括原文关联、阅读笔记、个人理解与知识节点。</p><p>逐渐形成属于用户自己的知识资产，而不仅是原始信息的堆积。</p></td></tr></table>

### Step 05. Evolve · 情境化 Memory 与动态 Context

**不是把所有过去都塞进 AI，而是在每一次决策中找到真正需要的信息。**

DropIn 将阅读行为、用户表达及反馈保留为原始证据；定期由模型分析，形成带有适用情境、依据和例外的候选记忆，经用户确认后用于未来决策。个人知识则保存在 Folio 和飞书知识库中，保留原始来源。

![DropIn 情境化记忆与动态 Context 架构](docs/images/dropin-2/memory-context-v2.svg)

图 3 · Memory / Context 目标架构：原始证据 → 周期整理 → 情境化记忆 → 按需检索 → Context → 决策 → 反馈。

例如，过去几次晚间精读只说明你在那些情境下愿意学习，并不代表每晚都想读书。如果你今晚明确说想休息，临时要求优先；明天重新根据当时情境判断。用户修改或撤销记忆后，旧版本不再参与新的决策。

Memory 是持续保存的个人理解，Context 是某一次任务实际使用的信息。两者分开管理，让 Agent 能够学习，也能够纠错和忘记过时的行动依据。

### Step 06. Resurface · 让知识再次出现

当你在阅读时选中一段文字、准备提问，或者在写作中遇到新的问题时，DropIn 希望主动发现与当前任务真正有关的历史知识，以不打断思考的小点提示你。

你可以原样找回一条笔记，也可以展开多条知识进行对照和综合；新的理解经过你确认后，再次沉淀到知识库。需要专门复习或整合时，则由学习安排模块寻找合适的时间。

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

当你正在写一份 Personal Agent 的产品方案时，选中「如何让过时记忆不再影响决策」，准备向 AI 提问。屏幕边缘出现一个小点：「你之前研究过判断修订如何影响后续行动。」展开后，看到旧笔记和原始来源，发现它恰好能补充当前方案。这是目标体验示例。

原本可能躺在收藏夹里再也没有打开的知识，此刻成为了你正在创造的内容的一部分。

从「我存过一篇文章」，到「我真的读了它」，再到「我在需要的时候用上了它」。

这就是 DropIn 希望带来的改变。

## 当前进展

DropIn 二期现有版本已围绕飞书 IM Bot、待读收集与进度管理、明确阅读委托、日历检查、提醒及 Folio 入口开展联调。本文中的学习准备度推断、周期性记忆整理、动态 Context 检索、知识需求推断、渐进式知识浮现及知识巩固属于最新目标设计，不能视为已经实现或完成测评。飞书写作与跨应用 AI 感知需逐项实机验证。本次更新为产品文档与架构图，不改变运行代码。

## 一期课程档案

<details>
<summary><strong>查看一期课程档案 · 研究与设计图</strong></summary>


**《从信息到知识：主动式碎片化学习 Agent 设计研究》** 是D&I与华为合作的课程研究课题。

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
