# 计算机投稿指南

[打开网站](https://primfiex.github.io/cs-sci-ccf-atlas/) · [计算机 SCI 总表](https://primfiex.github.io/cs-sci-ccf-atlas/#cs/table) · [CCF 会议截稿日历](https://primfiex.github.io/cs-sci-ccf-atlas/#conf/calendar) · [综合 SCI 总表](https://primfiex.github.io/cs-sci-ccf-atlas/#multi/table) · [CCF 期刊总表](https://primfiex.github.io/cs-sci-ccf-atlas/#ccfj/table)

[下载 Excel](https://primfiex.github.io/cs-sci-ccf-atlas/CS-Venue-Catalog.xlsx) · [下载离线版](https://primfiex.github.io/cs-sci-ccf-atlas/CS-Venue-Atlas-Offline.zip) · [分享二维码](https://primfiex.github.io/cs-sci-ccf-atlas/CS-Venue-Atlas-QR.png)

如果 GitHub Pages 暂时无法访问，可从仓库直接下载 [Excel 数据表](https://raw.githubusercontent.com/PrimFiex/cs-sci-ccf-atlas/main/docs/CS-Venue-Catalog.xlsx) 或 [离线版压缩包](https://raw.githubusercontent.com/PrimFiex/cs-sci-ccf-atlas/main/docs/CS-Venue-Atlas-Offline.zip)。解压后双击 HTML 文件即可使用。

按计算机学科、分区、CCF 等级和投稿要求查找期刊与会议。支持四象限分析、组合筛选、比较、投稿笔记、可调权重与会议日历。中文和英文界面可切换。核心检索与分析均在浏览器中完成，无需账号。

截至 2026 年 12 月 14 日，期刊去重后共 666 条，另有 386 个 CCF 会议。期刊的三个目录有交集。

| 目录 | 数量 | 范围 |
| --- | ---: | --- |
| 计算机 SCI | 518 | 7 个计算机科学子类的 SCIE 期刊 |
| 综合 SCI | 75 | Multidisciplinary Sciences 类的 SCIE 期刊 |
| CCF 期刊 | 291 | 第七版推荐国际期刊 |
| CCF 会议 | 386 | 第七版推荐国际会议，含 10 个领域 |

JIF、JCI 和分区对应 2025 指标年。期刊指标来自公开转录、出版社及相关公开数据库，详情见[数据来源与口径](SOURCES.md)。未核实的数值留空。初审可能包含编辑直接决定。历年录用率仅供参考。投稿前请复查出版社和会议官方通知。

## 如何使用

| 任务 | 操作 |
|---|---|
| 切换范围 | 顶栏的计算机 SCI、综合 SCI、CCF 期刊、CCF 会议分别对应四个目录。 |
| 搜索某刊或会议 | 按 /，输入全称、简称、ISSN、常用别名或领域。全局搜索跨目录，表格内搜索只查当前范围。 |
| 四象限 | 切换横纵轴、分区和领域。气泡对应有完整坐标的条目，大小随发文量或投稿量变化，虚线为当前样本中位数。点气泡或在档案上方下拉框选记录。点象限统计可查看对应明细。 |
| 总表 | 点列名排序，使用更多筛选组合条件。超宽表格可横向滚动。星标收藏，比较图标加入清单，最多同时对比五项。 |
| 加权选刊 / 选会 | 修改门槛和五个滑块，点开任意推荐的分项说明。权重按总和归一化，未披露维度中性记为 50。覆盖度为有数据的权重占比，不能视作录用概率。 |
| 会议日历 | 截止日统一显示北京时间。核对摘要是否截止、轨道、轮次和官方通知。单个日期或筛选后的多轮次均可下载为 .ics。 |
| 领域统计 | 同一期刊可在多个学科计入。综合 SCI 按分区展示。点领域名查看名单。 |
| 个人数据 | 在详情里写笔记，修改自动保存在浏览器中。使用“个人备份”迁移到另一设备。普通快照不含笔记与收藏。 |

## 维护快照

### 在浏览器中更新

在“数据与版本”下载 JSON 或全量 Excel。更新工作簿时，保留总表中的 ID 及表头。导入的 Excel 将按 ID 合并现有项目，支持只保留需要更新的几行。空白单元格表示保持原值，如需清空某一项请用网页编辑器。更新全部嵌套字段、删除或整体迁移时使用 JSON。不要在 Excel 里手改 ID。

- “期刊总表”可更新刊名、简称、JIF、JCI、分区、审稿天数、录用率、出版社、OA 费用、字数和页数、发文量等主要字段。站内导出的“录用率 (%)”用 0 至 100 的数值。配套独立工作簿的“录用率”使用 Excel 百分比格式。官网链接可直接粘贴完整网址。
- “会议总表”可更新名称、CCF 等级、主办方、届次日期、地点和主页。其他统计表供查询，逐轮截止时间在会议档案编辑，批量维护全部轮次和历年统计请编辑 JSON。
- 在导入预览中确认变更。最多保留五个本地版本，可以恢复内置数据。大规模操作前建议做个人备份。
- 浏览器编辑只作用于当前设备。如需更新网站文件，下载 catalog.js 并替换 `docs/catalog.js`。如修改了站点的指标年份，也应同步更新界面中的年份、口径和历史基期。


## 部署方式

GitHub Pages 从 main 分支的 docs 目录发布。将 docs 文件夹完整下载后也可直接打开 index.html。普通访客做的更新仅保存在本地浏览器，不会影响公共数据。

页面结构与功能参考[教育学 SSCI 期刊选刊系统](https://wcledutech.github.io/education-ssci-journals/)。采用独立的实现和计算机学科目录。第三方代码与图标的许可见 [licenses.txt](docs/licenses.txt)。
