# QNX Fit · 个性化训练计划

打开网页 → 填一次自己的情况 → 自动生成训练计划 → 之后每天打开就能跟着练、记数据。

**在线使用**：<https://bhf0508.github.io/fit2/>

> 手机浏览器打开后，用菜单里的「添加到主屏幕」，用起来和 App 一样，而且断网也能开。

---

## English

**QNX Fit — A Questionnaire-Driven Training Plan App That Runs From a Single HTML File**

Most fitness apps assume access to a fully equipped commercial gym. QNX Fit starts from the opposite end: what equipment do you actually have, and what are you actually trying to achieve?

On first launch the app asks six questions — body metrics, training experience, goal, weekly frequency, available equipment, and priority muscle groups. A rule-based engine then selects from a pool of 57 exercises, filtered down to only those the user's equipment can support, and assembles a split (2/3/4/5-day) with per-exercise prescriptions: sets, rep ranges, rest intervals, RIR targets, and estimated starting loads derived from bodyweight ratios. A global usage counter keeps push and pull days from duplicating the same movements.

The generated plan runs an eight-week periodization cycle — adaptation, volume, intensification, overreach, and deload — with set counts and RIR shifting week to week rather than being frozen at generation time.

Progressive overload follows a double-progression model: when every set reaches the top of its rep range with reps in reserve, the app proposes a load increase (+2.5 kg upper body, +5 kg lower body); two consecutive sessions below the bottom of the range trigger a 10% deload.

Between sessions, users log weight and reps per set, tick off completed sets to trigger an automatic rest timer with haptic feedback, and record body measurements. A dashboard renders weight and circumference trends as inline SVG. Everything persists to localStorage with a memory fallback and an automatic backup copy, plus JSON export/import for device migration. Multiple athlete profiles can coexist on one device.

The entire application ships as one self-contained HTML file — no backend, no accounts, no CDN, no runtime build step, no external dependencies. This was a deliberate constraint: HarmonyOS NEXT no longer runs Android APKs, so a sideloaded native app was not an option for the target user. A single page hosted on GitHub Pages, added to the home screen, delivers the same experience fully offline.

---

## 它做什么

不是给你一份网上的通用模板，而是按**你自己的条件**现算一份：

1. **第一次打开**，回答 6 个问题：性别年龄身高体重、训练经验、目标、每周能练几天、**你健身房有哪些器械**、想重点加强哪里。
2. 系统从 50 多个动作里，**只挑你现在器械能做的**，拼成一份按周递进的计划。
3. **之后每次打开**，直接进今天该练的那一天：每个动作要几组、几次、多重、歇多久，都写清楚。
4. 练完打勾，重量和次数自动记下来。下次打开会告诉你**该加多少重量**。

---

## 核心功能

| 功能 | 说明 |
|---|---|
| 器械适配 | 只生成你现有器械能完成的动作，缺器械会自动找替代，实在没有就跳过并提示 |
| 分化自动选择 | 每周 2 / 3 / 4 / 5 天，分别对应全身 / 推拉腿 / 上下肢 / 更细的分化 |
| 8 周周期化 | 适应期 → 容量期 → 强化期 → 超负荷周 → 减载复测，组数和 RIR 每周不同 |
| 渐进超负荷 | 每个动作达到次数上限且还有余力 → 自动建议加重（上肢 +2.5kg / 下肢 +5kg）；连续达不到下限 → 建议减重 10% |
| 组间计时 | 打完一组自动开始倒计时，到点震动提醒 |
| 数据看板 | 体重、胸围、上臂围、腰围曲线，累计训练次数与总容量 |
| 动作库 | 只显示你能做的动作，标注哪些在计划里、哪些是备选，附要点和常见错误 |
| 体态纠正 | 6 个针对性动作，每天 8 分钟 |
| 多档案 | 一台设备可存多个档案，换人用就切换（最多 6 个） |
| 数据备份 | 一键导出 JSON，换手机时导入即可恢复 |

---

## 数据存在哪

**全部存在你自己的手机浏览器里**（localStorage），不上传任何服务器，没有账号，不需要注册。

- 换设备前请在「更多 → 数据管理」里导出备份
- 清除浏览器数据会连带清掉训练记录
- 导出得到的是一个 `.json` 文件，可以存到网盘或发给自己

---

## 训练日怎么排

生成计划时会按你选的每周天数给一套默认安排（例如 4 天 = 周一 / 二 / 四 / 五）。

**但你可以随时改**：在「今天」页点任意一个训练日标签，就能把今天当成那一练；左右箭头可以补记或回看之前某天的记录。

---

## 营养目标

按你的体重和日常活动量算：基础代谢 → 日常消耗 → 目标摄入，再拆成蛋白质、脂肪、碳水。

数字会随着你记录的体重变化自动更新。

---

## 技术说明

- 单文件 HTML，全部逻辑内联，**不依赖任何外部资源、字体或 CDN**
- 无需构建、无后端、无第三方库
- 数据层：localStorage（带内存兜底 + 自动备份副本）
- 兼容：Chrome / Edge / Safari / 华为浏览器 / 微信内置浏览器（Chromium 90+）
- 源码结构见仓库 `src/`（分块编写，`node build.js` 拼成单文件）

---

## 版本

- **v2**（本仓库）：问卷生成个性化计划 + 多档案 + 数据看板
- v1（<https://bhf0508.github.io/fit/>）：一份固定的 8 周计划，直接开练

---

自行取用，随意改动。
