# DropIn

**一个面向个人知识管理的 Proactive Personal Agent。把已经想读的文章交给 DropIn，在合适的空档直接开始读。**

[两期怎么演进](#两期怎么演进) · [二期的两个功能](#二期的两个-mvp-功能) · [本地体验](#本地体验) · [一期课程档案](#一期课程档案)

## 两期怎么演进

![从信息到知识，主动式碎片化学习 Agent 设计研究](docs/images/phase-two-cover.webp)

这个项目从一个日常问题出发。看到好文章时，我通常只来得及转发到文件传输助手。等有空了，往往已忘了这篇文章，即使想起来，也得回到聊天记录里找链接。

### 二期的研究背景

**用户调研。** 一期研究了用户怎样接收碎片信息、使用收藏，以及何时愿意重新打开它们。这些行为是二期选择飞书转发入口和阅读提醒的出发点。

![一期 User Study 用户调研](docs/images/course/user-study.webp)

**市场调研与知识管理链路。** 一期以「找、存、理、取、用、全」梳理知识管理工具。二期沿用这条链路，从保存一篇已经想读的文章，到在合适的时刻重新找到它并开始读。

![一期市场调研与找、存、理、取、用、全链路](docs/images/course/market-and-knowledge-path.webp)

**核心痛点。** 课程研究总结出知识难取、难用、难全。二期优先处理从「存下」到「开始读」的这一步。

![一期研究梳理的三个核心痛点](docs/images/course/core-pain-points.webp)

| 阶段 | 主要变化 |
| --- | --- |
| **一期 · 课程研究与原型** | 与华为合作的课程研究课题，围绕华为小艺的系统级交互设想设计了独立手机端和电脑端原型。覆盖更完整的知识管理链路，产出了用户研究、策略图、产品原型与演示视频。 |
| **二期 · 个人可用的 MVP** | 把入口放进已有的飞书 IM Bot，借主日历判断阅读时机，按我已有的习惯用 Folio 阅读和整理，再由 Folio 的既有同步将阅读产出沉淀到飞书知识库。保留两个能在日常使用中反复验证的功能。 |

这次换载体是为了把第一次真实使用做短。收藏沿用转发习惯，提醒落在常用对话里，长文依然在熟悉的阅读工作台里处理。

## 二期的两个 MVP 功能

| 功能 | 怎么用 |
| --- | --- |
| **1. 待读收集与进度管理** | 在飞书私聊转发链接即可收藏。Folio 左侧分为「待读」和「已读」，没排时间的文章也能随时打开。飞书和 Folio 里的读完反馈更新同一条记录。 |
| **2. 主动安排并直达阅读** | 对已有文章说「今天下午有 20 分钟空档时提醒我」。系统检查时段、连续空档和勿扰约定，发送前再查一次。手机点飞书提醒打开原文，Mac 上可以从 Folio 的阅读提示继续。 |

### 主动推荐策略

日历只提供当前有没有空。用户的阅读委托提供可提醒的时间、所需时长和授权。二期把判断顺序、执行前复查以及静默条件做进了运行逻辑。学什么由用户先选定，知识复用和长链路复现仍在研究范围内。

![二期主动推荐策略，展示输入信号、判断顺序和输出动作](docs/images/phase-two-decision.png)

### 实现链路

![二期实现链路，展示飞书接收文章、读取日历、Folio 开始阅读以及反馈写回](docs/images/phase-two-system.png)

当前调度采用规则执行。项目也提供可选的语言模型适配器，以便把模糊的自然语言转换成待确认的安排建议。更多实现细节见[二期产品与工程方案](docs/design.md)。

### 看一次真实联调

飞书收到委托后，临时日历占用使提醒暂缓。转为空闲后，系统复查并发出提醒。本次同时验证了 Folio 中的待读、已读和直达原文。

![飞书收件、暂缓和发送的真实联调时间线](docs/images/verified-reading-flow.png)

<img src="docs/images/folio-reading-prompt.png" alt="实际的 Folio 顶栏阅读提示">
<img src="docs/images/folio-reading-list.png" width="245" alt="实际的 Folio 待读和已读分区">

## 本地体验

准备 Node.js 22.13 或更新版本。演示使用模拟时间和模拟飞书，运行时无需安装依赖或准备账号。

```bash
git clone https://github.com/1491720837-prog/dropin.git
cd dropin
npm run demo
npm test
```

演示会先安排一篇文章，随后模拟发送前临时插会。终端会显示何时暂缓、何时发出提醒，以及保存下来的决策能否重放。

## 接入自己的飞书

准备带机器人能力的飞书应用和已配置的 [Lark CLI](https://github.com/larksuite/cli)。启用长连接事件 `im.message.receive_v1`，给应用配置读取机器人私聊和以应用身份发消息的权限，给用户授权主日历忙闲查询。向应用的可用范围加入自己的账号，发布应用版本。

```bash
lark-cli auth status
cp .env.example .env
# 把输出里的 identities.user.openId 填至 .env 的 DROPIN_FEISHU_OWNER
npm start
```

保持服务和网络在线。在机器人私聊发一条可直接打开的链接，例如：

```text
标题：What is Free Software?
https://www.gnu.org/philosophy/free-sw.html
2 分钟后提醒我，留 5 分钟
```

发「帮助」可以查看目前支持的写法。多篇文章并存时，通过回复对应消息或附加编号指定目标。固定预约有五分钟起读宽限。宽泛时段在约定窗口里寻找连续空档。当前对接飞书主日历，默认按上海时间，可使用今天、明天、后天和相对分钟。服务运行在本机，离线或休眠会暂停执行。

```bash
node src/cli.mjs trace 25
node src/cli.mjs replay 100
```

决策记录保存在本机 SQLite。复跑使用当时留下的委托、时间、偏好、忙闲区间和策略结果。可选的模型适配器读取去链接的委托文本，将模糊表达变成一条可确认的安排建议。配置项见 [.env.example](.env.example)。

## 验证

真实飞书私聊已验证收件、日历变忙、恢复空闲与发送提醒。Folio 已验证打开原文，以及文章从待读移到已读。20 项自动化测试覆盖提醒边界、改期、勿扰、重复事件、超时、重启恢复和工作台反馈。可用 `npm run demo` 在本地复跑插会案例。

## 一期课程档案

**《从信息到知识：主动式碎片化学习 Agent 设计研究》** 是与华为合作的课程研究课题。以下为课程阶段的团队原始产出。本文前面的用户需求和知识管理链路来自这段研究，二期的策略图和运行截图则来自本仓库的实现。

### 一期原型视频

https://github.com/user-attachments/assets/37fdf939-bd3f-40fd-b07d-d713f51a9cd5

[下载 720p 视频](https://github.com/1491720837-prog/dropin/releases/download/phase-1-research/dropin-phase-1-demo.mp4) · [查看 29 页完整 PPT](https://github.com/1491720837-prog/dropin/releases/download/phase-1-research/dropin-phase-1-course.pdf)

### 难取 · 知识复现难

![难取章节封面](docs/images/course/recall-cover.webp)

![挑战一的核心痛点和核心需求](docs/images/course/recall-needs.webp)

![难取设计策略 Intention Model](docs/images/course/recall-intention-model.webp)

![难取交互流程](docs/images/course/recall-interaction-flow.webp)

### 难用 · 知识复用难

![难用章节封面](docs/images/course/reuse-cover.webp)

![挑战二的核心痛点和核心需求](docs/images/course/reuse-needs.webp)

![难用设计策略](docs/images/course/reuse-strategy.webp)

### 难全 · 知识体系化难

![难全章节封面](docs/images/course/systematize-cover.webp)

![挑战三与学习反馈](docs/images/course/systematize-challenge.webp)

![一期原型界面合集](docs/images/phase-one-prototype.webp)

![一期分层架构图 Layered Diagram](docs/images/phase-one-layered-diagram.webp)

![一期系统流程图 Flow Chart](docs/images/phase-one-flow-chart.webp)
