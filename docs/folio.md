# 把 DropIn 接到 Folio

## 打开阅读清单

在 DropIn 的 `.env` 配置 `DROPIN_FOLIO_CHAT`，填自己的机器人私聊 ID。可运行 `node src/cli.mjs tasks` 从已有文章的 `chat` 字段获取。重启 DropIn 后，把面板安装到自己的 [Folio](https://github.com/1491720837-prog/-) 工作副本，随后刷新 Folio。

```bash
node integrations/folio/install.mjs /path/to/folio
```

使用同一台 Mac 打开 Folio 的本机地址。默认支持 4318 的本机版与 4319 的在线服务本机入口。面板从回环接口读取指定私聊的阅读状态。在线隧道地址上的 Folio 不显示本机私聊清单。

工作台左侧「DropIn 阅读清单」包含待读与已读。收藏、已安排、暂停和开始读过的条目仍可随时打开。标为已读会使该篇文章的既有提醒失效。移回待读后可重新安排。通过机器人回复「读完了」，清单刷新时也会显示同一个已读状态。

打开或切回 Folio 时，系统会查已安排任务与当前日历。符合条件时，顶栏显示「现在可以读」。点击后在清单里看到该篇文章，可以再点开来源。若时段已过，仍可从待读主动打开。

## 定位到 Folio 里的文章

1. 在 Folio 导入这篇文章，在项目列表下载完整备份。备份内需要保存文章的来源 URL。
2. 用 DropIn 文章编号关联备份。DropIn 保存匹配的项目与文献 ID。
3. 回到阅读清单，已关联的条目会显示「在 Folio 打开」。

```bash
node src/cli.mjs tasks
node src/cli.mjs link-folio 1 /path/to/project.folio.json
```

也可使用单独的本机深链接补丁来生成可点击链接。此补丁适用 Folio `0ce9bb5`，可在独立副本先用 `git apply --check` 验证。[深链接补丁](../integrations/folio-deep-link.patch)
