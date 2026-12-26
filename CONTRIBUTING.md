# 投稿 · Contributing

1. Fork 本仓库。
2. 新建 `skills/<名称>/SKILL.md`，开头写 `name`（与目录同名）和 `description`。连接器改 `connectors.json`。
3. 在 `meta.json` 里写标题 `title`、一句话简介 `summary`、分类 `category`，英文版写在 `en` 里；图标放 `icons/<名称>.svg`（不超过 20 KB，可省略）。
4. 运行 `node build.mjs`，把更新后的 `index.json` 一起提交。
5. 发起 Pull Request，说明用途和适用的助手。

要求：

- 只提交你有权公开的内容。
- 不含密钥、邮箱、内网地址、本机路径。
- 脚本要写明用途；不接受混淆代码、二进制程序、安装时下载再执行远程代码。
- 不接受隐藏文件和链接；每个技能最多 50 个文件、2 MB。

## 审核清单（维护者）

- [ ] 读完 `SKILL.md` 和每个脚本。
- [ ] 没有读取或外传文件、令牌、环境变量的指令。
- [ ] 没有 `allowed-tools`、`hooks`、`!` 自动执行命令，或已确认确有必要。
- [ ] 连接器地址属于该服务的官方域名。

投稿即表示同意按本仓库的 [MIT 许可](LICENSE) 发布。
By contributing you agree to publish your work under the [MIT License](LICENSE). Skill instructions may be written in Chinese or English; add English `title`, `summary` and `category` under `en` in `meta.json`.
