# BlurayRemux

把蓝光 BDMV 目录和 ISO 镜像中的视频、音轨和字幕封装为 MKV。默认由 MakeMKV 2.1.0 直拷所选轨道。

本版基于 [mkv-maker 的 dev 分支](https://github.com/guowanghushifu/mkv-maker/tree/dev)，导入基线为 `b48cae3`。网页工作流依次是片源、BDInfo、轨道编辑和导出。

## 本地部署

1. 启动 Docker Desktop，并使用 Linux 容器。
2. 有 `.env` 时沿用现有配置。首次部署可直接使用默认配置，无需设置登录密码。
3. 在仓库目录运行以下命令。

   ```powershell
   docker compose up -d --build
   ```

4. 打开 [本地网页](http://127.0.0.1:38080)，页面会直接进入工作台。

默认关闭密码保护。若以后需要恢复登录限制，可设置 `DISABLE_AUTH=false`，并同时配置 `APP_PASSWORD`。

| 主机目录（相对于仓库） | 用途 |
| --- | --- |
| `.data/bd_input` | 放入 ISO 文件，或放入包含 `BDMV` 的蓝光目录 |
| `.data/remux` | 保存导出的 MKV |
| `.data/config` | 保存 MakeMKV 设置 |
| `.data/app` | 保存应用日志 |

容器内的片源目录是 `/bd_input`，导出目录是 `/remux`。默认仅通过本机回环地址提供网页，可在 `.env` 中设置 `BLURAYREMUX_PORT` 更换本机端口。此部署不会修改主机时间。MakeMKV 的注册状态无效时，更新 MakeMKV 或通过 `MAKEMKV_PAID_KEY` 配置有效的付费注册码。

## 使用

1. 扫描并选择 BDMV 或 ISO。
2. 粘贴该片源的完整 BDInfo 文本，包含 `PLAYLIST REPORT`。
3. 查看匹配告警，确认音轨、字幕、名称、顺序及默认轨等设置。
4. 核对输出路径后启动。页面会显示进度和日志，遇到同名文件时会先要求确认。

MakeMKV 扫盘默认跳过不足 120 秒的标题。杜比视界提示用于校验和标记片源信息。

## 验证

```powershell
go test ./cmd/... ./internal/...
Set-Location web
npm ci
npm run build
npm test -- --run
```
