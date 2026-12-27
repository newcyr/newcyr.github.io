# 班级管理小师 · 插件开发 SDK 手册（v2.0）

> 适用版本：班级管理小师 2.0.0 及以上（插件 API 版本 `1`）
> 站点：https://newcyr.github.io/class/
> 本文档同时发布于 https://newcyr.github.io/class/sdk.md

---

## 1. 插件是什么

从 2.0 开始，班级管理小师只保留「课程表 + 闹钟 + 全屏提醒 + Dock」这些基础能力，其它所有功能（希沃自动登录、智能课件表/壁纸、以及你自定义的功能）都以 **插件** 形式存在。

- 插件是单个 `.ckz` 文件（本质是一个 ZIP 压缩包）；
- 宿主（本应用）安装插件后，把插件 DLL 解包到 `%APPDATA%\ClassManager\plugins\<插件id>\`；
- 插件在独立的 `AssemblyLoadContext` 中加载，可随时卸载/重载；
- 插件默认没有任何权限，必须在 `manifest.json` 中声明，宿主按声明放行。

安装入口：Dock 栏「插件管理」→ 本地 `.ckz` / GitHub 仓库 / 直链。

---

## 2. .ckz 包结构

```
demo.ckz (ZIP)
├─ manifest.json               必需，插件清单
├─ plugin/
│  └─ Demo.Plugin.dll          必需，插件入口程序集（manifest.entry 指向它）
└─ ...                         可选的资源文件（图标、模板、json 等）
```

### manifest.json

```json
{
  "id": "demo-plugin",
  "name": "示例插件",
  "version": "1.0.0",
  "author": "your-name",
  "description": "一句话说明这个插件做什么",
  "apiVersion": 1,
  "entry": "plugin/Demo.Plugin.dll",
  "permissions": ["dock", "config"],
  "dock": { "title": "示例", "glyph": "示", "order": 100 },
  "homepage": "https://example.com/demo.ckz"
}
```

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `id` | 是 | 唯一标识，只允许字母/数字/下划线/短横线，1-64 位 |
| `name` | 是 | 显示名称 |
| `version` | 否 | 语义化版本，默认 `1.0.0` |
| `author` | 否 | 作者 |
| `description` | 否 | 描述，会显示在插件管理里 |
| `apiVersion` | 是 | 必须等于宿主 API 版本（当前为 `1`），否则拒绝安装 |
| `entry` | 是 | 入口 DLL 在包内的相对路径，必须以 `.dll` 结尾 |
| `permissions` | 是 | 权限声明数组，见第 3 节，未声明的能力调用会被拒绝并写日志 |
| `dock` | 否 | 默认 Dock 按钮外观（插件若自己 `Dock.AddItem`，以此为准时可省略） |
| `homepage` | 否 | 插件主页/下载地址 |

---

## 3. 权限（permissions）

| 权限 | 允许的能力 |
| --- | --- |
| `dock` | 在顶部 Dock 栏添加按钮、打开自定义 WPF 面板 |
| `config` | 读取课程表配置 JSON，写回配置（会触发所有插件 `ConfigChanged`） |
| `system` | 启动进程、打开路径/URL / 调用本机程序 |
| `startup` | 通过本应用注册开机自启动项 / 启动任务 |
| `wallpaper` | 更换桌面壁纸、读取当前壁纸路径 |
| `network` | 通过宿主执行 HTTP GET / 下载文件 |

> 没有对应权限时，调用 `host.System.*` 不会抛异常，而是被拒绝并写入日志（`logs/plugin-<id>.log`）。

---

## 4. 开发环境

1. 安装 .NET 8 SDK（Windows）；
2. 新建类库：`dotnet new classlib -n Demo.Plugin -f net8.0-windows`；
3. 编辑 csproj：

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0-windows</TargetFramework>
    <UseWPF>true</UseWPF>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>
  </PropertyGroup>
  <ItemGroup>
    <!-- ClassManager.Sdk.dll 由宿主提供，不要打进插件包 -->
    <Reference Include="ClassManager.Sdk">
      <HintPath>C:\Program Files\ClassManager\ClassManager.Sdk.dll</HintPath>
      <Private>false</Private>
    </Reference>
  </ItemGroup>
</Project>
```

> 需要自制 UI 就 `UseWPF=true`；需要 `Screen`、`SendKeys` 等再加 `UseWindowsForms=true`。

4. 写插件类（见第 6 节），编译；
5. 打包：把 `manifest.json` 与 `plugin\Demo.Plugin.dll` 压成 ZIP，改后缀为 `.ckz` 即可。

---

## 5. API 速查

全部类型位于命名空间 `ClassManager.Sdk`。

### IClassManagerPlugin（插件入口）

```csharp
public interface IClassManagerPlugin
{
    void OnLoad(IPluginHost host);   // 加载时调用，注册事件 / Dock 项
    void OnUnload();                 // 卸载/退出时调用，释放资源
}
```

宿主会在程序集里查找**第一个**拥有无参构造函数且实现了 `IClassManagerPlugin` 的类型。

### IPluginHost

| 成员 | 说明 |
| --- | --- |
| `PluginId` / `Manifest` / `PluginDir` / `DataDir` / `HostVersion` | 基本环境信息，`DataDir` 是插件私有可写目录 |
| `bool HasPermission(string permission)` | 查询权限 |
| `void Log(string message)` | 写插件日志（`logs/plugin-<id>.log`） |
| `string GetConfigJson()` | 当前课程表配置 JSON（与 `config.json` 同结构，camelCase） |
| `void SaveConfigJson(string json)` | 写回配置（需 `config`），保存后广播 `ConfigChanged` |
| `event Action<string> ConfigChanged` | 课程表/闹钟被修改 |
| `event Action<TriggerInfo> CourseTriggered` | 课程或闹钟触发（在响铃、全屏提醒之前） |
| `event Action AppStarted` | 应用启动完成（此时可执行开机自启任务） |
| `IDockService Dock` | Dock 栏操作 |
| `ISystemService System` | 系统能力 |
| `void AddAlarmFilter(Func<TriggerInfo, bool> filter)` | 提醒过滤器，返回 `false` 可抑制本次响铃与全屏提醒 |
| `void OpenSettings()` | 打开设置窗口 |

### TriggerInfo

```csharp
public sealed class TriggerInfo
{
    public DateTime FireAt { get; set; }
    public string Subject { get; set; }   // 科目或闹钟名称
    public bool IsCourse { get; set; }    // true=课程，false=独立闹钟
}
```

### IDockService

```csharp
void AddItem(DockItem item);   // 需 dock 权限；同 Id 会覆盖
void RemoveItem(string id);
```

```csharp
public sealed class DockItem
{
    public string Id { get; set; }
    public string Title { get; set; }        // 按钮文字
    public string Glyph { get; set; }        // 单个汉字/符号作为图标
    public string Tooltip { get; set; }
    public int Order { get; set; }           // 越小越靠左
    public Func<FrameworkElement>? ViewFactory { get; set; } // 点击后弹出的 WPF 面板
    public Action? OnClick { get; set; }     // 无面板时点击执行
}
```

> `ViewFactory` 返回的 `FrameworkElement` 会被宿主包进一个独立窗口展示；面板运行在宿主 UI 线程，可直接写 WPF 界面。

### ISystemService

| 方法 | 权限 | 说明 |
| --- | --- | --- |
| `Process? StartProcess(file, args = null, useShellExecute = true)` | system | 启动进程 |
| `void OpenPath(string path)` | system | 资源管理器/默认程序打开 |
| `void OpenUrl(string url)` | system | 打开链接 |
| `void SetAutoStart(valueName, command, enabled)` | startup | 写 HKCU Run 自启动项 |
| `void RegisterStartupTask(Action task)` | startup | 注册启动任务（每次本应用启动后执行一次；若启动已完成则立即排队执行） |
| `void SetWallpaper(string imagePath)` | wallpaper | 设置桌面壁纸（支持 png/jpg） |
| `string? GetWallpaperPath()` | - | 读取当前壁纸路径 |
| `string? HttpGetString(string url)` | network | HTTP GET |
| `bool DownloadFile(string url, string destPath)` | network | 下载文件 |
| `void Notify(title, message)` | - | 托盘气泡提示 |

---

## 6. 最小示例

```csharp
using ClassManager.Sdk;
using System.Windows;
using System.Windows.Controls;

public sealed class DemoPlugin : IClassManagerPlugin
{
    private IPluginHost? _host;

    public void OnLoad(IPluginHost host)
    {
        _host = host;

        // 课程触发时执行
        host.CourseTriggered += info =>
        {
            host.Log($"触发了：{info.Subject}（课程={info.IsCourse}）");
        };

        // 在 Dock 添加按钮 + 自定义面板
        host.Dock.AddItem(new DockItem
        {
            Id = "demo",
            Title = "示例",
            Glyph = "示",
            Order = 100,
            ViewFactory = () =>
            {
                var panel = new StackPanel { Width = 420 };
                panel.Children.Add(new TextBlock { Text = "Hello 班级管理小师" });
                var button = new Button { Content = "写日志", Margin = new Thickness(0, 10, 0, 0) };
                button.Click += (_, _) => host.Log("来自插件面板的问候");
                panel.Children.Add(button);
                return panel;
            }
        });

        // 开机自启任务（借助本应用）
        host.System.RegisterStartupTask(() => host.Log("应用启动完成"));
    }

    public void OnUnload() => _host = null;
}
```

---

## 7. 课程表配置 JSON

`host.GetConfigJson()` 返回的即是应用的 `config.json`，主要字段：

```jsonc
{
  "schemaVersion": 1,
  "subjects": ["语文", "数学"],
  "defaultAdvanceMinutes": 2,
  "ringtonePath": "",
  "timetables": [
    {
      "id": "tt-mon",
      "name": "星期一",
      "entries": [
        { "time": "08:30", "subject": "语文", "advanceMinutes": 2, "note": "" }
      ]
    }
  ],
  "weekMapping": ["tt-mon", "tt-tue", "tt-wed", "tt-thu", "tt-fri", "tt-sat", "tt-sun"],
  "alarms": [
    { "id": "alarm-1", "time": "07:20", "label": "到校提醒", "enabled": true, "advanceMinutes": 0 }
  ],
  "seewoLoginEnabled": false,
  "seewoAccounts": [],
  "startWithWindows": true
}
```

约定：

- `weekMapping` 固定 7 项，索引 0=周一 … 6=周日；
- 课程/闹钟时间为 `HH:mm`；
- 科目名为 **`不提醒`** 时：该节课不响铃、不弹窗、不参与任何自动化（宿主的调度器直接跳过）。

写回配置示例（把「周一」改名为「周一（单周）」）：

```csharp
using System.Text.Json.Nodes;

JsonNode? node = JsonNode.Parse(host.GetConfigJson());
if (node is JsonObject cfg)
{
    ((JsonArray)cfg["timetables"]!)[0]!["name"] = "周一（单周）";
    host.SaveConfigJson(cfg.ToJsonString());
}
```

---

## 8. 在线安装与镜像

Dock →「插件管理」→ 在线安装支持：

- `github.com/owner/repo`：自动调用 GitHub API 递归查找仓库里的 `.ckz`（优先层级最浅的），再用 raw 链接下载；
- `github.com/owner/repo/blob/main/xxx.ckz`：直接取该文件；
- 任意 `https://.../xxx.ckz` 直链；
- 镜像选择：主站 `github.com`（直连）/ `gh-proxy.org` / `ghproxy.net`，下载失败时可切换。

插件下载页（官方插件）：

| 插件 | 地址 |
| --- | --- |
| 希沃自动登录 | https://newcyr.github.io/class/cj/xw.ckz |
| 智能课件表（壁纸课程表） | https://newcyr.github.io/class/kz/kcb.ckz |
| 值日生名单 JSON 格式 | https://newcyr.github.io/class/kz/kcb/json.md |

---

## 9. 注意事项

1. **API 版本**：`apiVersion` 必须与宿主一致，升级宿主时旧插件可能需要重新编译；
2. **不要打包 ClassManager.Sdk.dll / ClassManager.Core.dll**，宿主已提供，打进去会导致类型冲突；
3. 插件运行在宿主进程内，异常会被捕获写日志，但**阻塞 UI 线程会导致界面卡顿**，耗时操作请 `Task.Run`；
4. 卸载插件时请释放定时器、文件句柄、注册的事件；
5. 需要修改“底层行为”（如抑制提醒）请用 `AddAlarmFilter`，而不是直接改宿主文件；
6. 需要开机自启的常驻功能请用 `RegisterStartupTask`，不要自行写注册表（除非声明并使用 `startup` 权限）；
7. 插件目录只读资源放 `PluginDir`，可写数据放 `DataDir`，不要写到安装目录。

---

## 10. 调试建议

- 日志：`%APPDATA%\ClassManager\logs\plugin-<插件id>.log`；
- 插件管理 →「重新加载全部插件」可热重载，不必重启应用；
- 本地安装时直接把 `.ckz` 拖进插件管理窗口的「选择 .ckz 文件安装」；
- 修改 `manifest.json` 后必须重新打包（宿主读取的是解包后的副本）。
