# BlurayRemux

BlurayRemux 是一个面向蓝光 BDMV 目录与 ISO 镜像的 Web 封装工具，基于 [guowanghushifu/mkv-maker](https://github.com/guowanghushifu/mkv-maker)，内置 **MakeMKV 2.1.0** 无损直拷与 `mkvpropedit` 元数据修补，提供简洁的四步式网页工作台完成蓝光 Remux。

## 主要特性

- **片源管理与筛选**：自动扫描蓝光 `BDMV` 目录与 `.iso` 镜像，支持关键词搜索、按压制状态筛选（全部 / 未压制 / 已压制，实时统计数量）、双向自然排序（修改时间 / 名称 / 大小）、双击直接进入下一步，以及已压制片源的确认删除。
- **BDInfo 与 MakeMKV 联合解析**：解析含 `PLAYLIST REPORT` 的 BDInfo 文本，与 MakeMKV 读盘结果自动对齐音轨、字幕与杜比视界（DV）信息；支持一键粘贴剪贴板与页面内直接 `Ctrl+V` / `⌘V` 粘贴；自动处理 DIY / 第三方解密原盘的 MakeMKV 继续确认提示。
- **轨道编辑与智能命名**：支持音轨/字幕拖拽与按钮排序、名称与语言代码编辑、默认轨切换及「猜你喜欢」快速选轨；根据原片源文件名自动识别 `UHD` / `ULTRAHD` 标识生成标准输出文件名，支持发行组后缀与手动改名。
- **实时封装与日志**：核对输出路径与轨道清单后一键启动，实时展示百分比进度与日志流，支持同名文件覆盖确认、紧急停止与完成后继续新任务。
- **开箱即用**：无需登录密码，直接进入工作台；支持浅色 / 深色主题及中英文界面切换，支持 `linux/amd64` 与 `linux/arm64` 多架构 Docker 镜像。

## Docker Compose 部署

镜像地址：
- Docker Hub：`zhynie/mkv-remux-web:latest`
- GHCR：`ghcr.io/zhynieovo/mkv-remux-web:latest`

创建 `docker-compose.yml`（将宿主机输入/输出目录替换为你的实际路径）：

```yaml
services:
  blurayremux:
    image: zhynie/mkv-remux-web:latest
    container_name: blurayremux
    restart: unless-stopped
    ports:
      - "38080:8080"
    environment:
      # 可选：MakeMKV 付费注册码；未配置时自动使用内置 Beta Key 更新机制
      # MAKEMKV_PAID_KEY: "你的注册码"
      MAKEMKV_EXPIRE_DATE: ""
    cap_drop:
      - SYS_TIME
    security_opt:
      - no-new-privileges:true
    volumes:
      - ./data:/app/data
      - ./config:/config
      - /path/to/bluray:/bd_input
      - /path/to/remux-output:/remux
```

启动服务：

```bash
docker compose pull
docker compose up -d
```

启动后访问 `http://<服务器地址>:38080` 即可直接进入工作台。

### 更新镜像

```bash
docker compose pull && docker compose up -d && docker image prune -f
```

## 目录与环境变量

| 挂载路径 | 用途 |
| --- | --- |
| `/bd_input` | 蓝光片源目录，放入包含 `BDMV` 的目录或 `.iso` 镜像文件 |
| `/remux` | Remux 输出的 `.mkv` 保存目录 |
| `/config` | MakeMKV 配置与注册信息目录 |
| `/app/data` | 应用数据与日志目录 |

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `LISTEN_ADDR` | `:8080` | 容器内 HTTP 监听地址 |
| `BD_INPUT_DIR` | `/bd_input` | 容器内片源扫描目录 |
| `REMUX_OUTPUT_DIR` | `/remux` | 容器内 MKV 输出目录 |
| `APP_DATA_DIR` | `/app/data` | 容器内应用数据目录 |
| `MAKEMKV_PAID_KEY` | 空 | 可选，MakeMKV 付费注册码；设置后写入 `/config/settings.conf` |

## 使用流程

1. **扫描**：选择待处理的 BDMV 目录或 ISO 镜像（支持筛选未压制片源与双击进入）。
2. **BDInfo**：粘贴该片源包含 `PLAYLIST REPORT` 的完整 BDInfo 文本并解析轨道。
3. **轨道**：确认标题、发行组与输出文件名，勾选并排序需要保留的音轨和字幕轨。
4. **执行**：核对最终输出路径与轨道列表，点击「开始 Remux」并实时查看进度与日志。

> [!NOTE]
> - 浏览器仅在 **HTTPS** 或 `localhost` 环境下允许网页按钮直接读取系统剪贴板；若通过远程 HTTP IP 访问，可配合 Caddy / Nginx 配置 HTTPS，或在 Chrome / Edge 中通过 `chrome://flags/#unsafely-treat-insecure-origin-as-secure` 放行当前地址。
> - 本项目默认未内置登录鉴权，建议仅在受信任的内网、VPN / Tailscale 环境，或配合反向代理鉴权使用。
> - MakeMKV 扫盘默认跳过不足 120 秒的短标题。

## 本地开发与测试

```bash
# 后端测试
go test ./cmd/... ./internal/...

# 前端构建与测试
cd web
npm ci
npm run build
npm test -- --run
```
