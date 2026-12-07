# Folio 本机连接

适用基线为 Folio 的 `0ce9bb5`。在独立工作副本中应用 [补丁](../integrations/folio-deep-link.patch)，随后按照 Folio 自身说明安装依赖。可先用 `git apply --check` 检查补丁是否匹配当前副本。

```bash
# 在独立 Folio 工作副本运行
git apply /path/to/dropin/integrations/folio-deep-link.patch
npm ci
npm run dev
```

1. 在 Folio 导入这篇文章并在项目列表下载完整备份。备份内需要保存文章的来源 URL。
2. 在 DropIn 查询文章编号，并关联该备份。DropIn 只保存匹配的项目与文献 ID。
3. 在存有该项目的浏览器打开输出链接。若测试 Folio 运行在其他本地端口，可设置 `DROPIN_FOLIO_URL`。

```bash
node src/cli.mjs tasks
node src/cli.mjs link-folio 1 /path/to/project.folio.json
node src/cli.mjs folio-link 1
```

如需 Folio 打开时显示「继续读 · DropIn」，启动 Folio 时配置 `FOLIO_DROPIN_DIR` 与 `FOLIO_DROPIN_CHAT`。前者填 DropIn 项目目录绝对路径，后者填本人的机器人私聊 ID，可从本机 `tasks` 查询。Folio 打开时会查询当前是否有符合时段、忙闲和任务状态的已关联文章，有机会时在顶栏提供链接。

```bash
FOLIO_DROPIN_DIR="/path/to/dropin" FOLIO_DROPIN_CHAT="oc_your_chat" npm run dev
```

项目和画布仍保存在原有 Folio 环境。本机链接与 Folio 数据均依赖同一浏览器和访问地址。手机通过飞书使用文章原始链接。
