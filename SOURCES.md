# 数据来源与范围

本网站参考 [教育学 SSCI 期刊选刊系统](https://wcledutech.github.io/education-ssci-journals/) 的五个工作视图与静态更新方式，重新实现页面与数据结构。以下目录、指标和期刊投稿政策分别采集。它是投稿辅助工具，学校的成果认定请另行核对。

## 指标年份与分类

- [ShowJCR 数据转录](https://github.com/hitfyd/ShowJCR/tree/4687a8f608f20aaf004299992f5d347dba009361) 包含当年和上年的 JIF、各类别排名与分区、2025 中科院期刊分区表升级版大类和 2026 新锐大类。[micro-tools 期刊快照](https://github.com/Asa12138/micro-tools/tree/c62d4a331650d03d0409fd8f358a27648f56b40d/assets/data/journals) 提供 2025 JCI、五年 JIF、JCR 文章数和交叉核对数据。2026 发布的 JCR 对应 2025 指标年，数值为公开资料转录，当前收录请查 [Clarivate Master Journal List](https://mjl.clarivate.com/) 和 [JCR](https://jcr.clarivate.com/jcr/home)。
- “计算机 SCI”覆盖转录中属于七个 Computer Science 子类、索引含 SCIE 的 518 刊。“综合 SCI”取 Multidisciplinary Sciences 中标注 SCIE 的 75 刊。CCF 推荐期刊另有 291 本。三组相交，按索引条目与规范刊名合并后 666 本，历史刊名对应不同刊号的条目可能各自保留。CCF 刊不能自动推定为当前 SCIE。
- 学科字段保存全部类别、分区及原始名次。默认优先取计算机类别中名次除以类别总数最小的一项，再选择综合科学或其余类别。选定计算机学科后图表与表格使用对应分区。未取得 JIF 的记录不补估值。
- [中国计算机学会](https://www.ccf.org.cn/Academic_Evaluation/By_category/) 2026 年第七版以 [VenueRank Lens 逐页转录](https://github.com/qirunzeng/VenueRank-Lens/blob/3b417d44e544e026322c349c61f1a47606c1901d/WebExtension/catalog.json) 和 ShowJCR 对照。覆盖十个领域。会议 A/B/C 分别为 58、132、196，分级与日程来自该目录和下方所列的会议数据源。

## 发文、投稿与费用

- 年度序列按 2022 至 2026 年顺序存储，2026 年尚未结束，可能含提前编入卷期的论文。核心采用 [OpenAlex Sources](https://help.openalex.org/data/sources/) 的 counts_by_year.works_count，范围包括多种文献。JCR 文章数取另一套统计口径，不能混算。引用 OpenAlex 数据时可按各条目的 Source ID 复核。
- OpenAlex 明显漏收时，优先根据官方过刊目录另行计数。JMLR 来自[第 23 至第 27 卷](https://jmlr.org/papers/)。另有 6 刊来自 Old City Publishing、Techno-Press 和 JISE 官网，共 170 期、1,447 条记录。Old City 仅计有摘要链接的论文，可能遗漏无摘要论文。跨年卷按期次所标年份统计。其他修正源见每条 volumeUrl、volumeNote。若 2025 年记录低于 JCR 当年文章数的 35% 且没有补充证据，则不使用其年度序列。这是本工具的数据质量筛查规则。更名导致的同源统计仅保留一次。增幅按 2025 年与 2022 年的相对变化计算，基期非正或资料不足不参与。
- 审稿、录用率、投稿入口和作者指南主要来自 [Elsevier Journal Finder](https://journalfinder.elsevier.com/)、Springer Nature、IEEE 及各学会、编辑部和 [DOAJ 公开接口](https://doaj.org/docs/api/)，每刊的具体来源可在档案页查看。首次决定可含编辑拒稿，平均数、中位数及样本年份因刊而异。未披露或本次未能核对的指标保持空白。网页明细有逐项来源。
- [IEEE 2026 年 12 月刊表](https://open.ieee.org/wp-content/uploads/IEEE-Title-List-December-2026.xlsx) 交叉核对期刊类型与刊号。混合期刊优先取单刊说明，另按 [IEEE 2026 年收费表](https://open.ieee.org/for-authors/article-processing-charges/) 填写适用的 OA 标价，杂志及收费例外不套用通用价格。混合出版的 OA 费用通常可选，另须核实机构减免、税费、超页费。部分条目另列 OpenAlex 历史费用参考，不参与收费门槛判断。
- 样本录用时长取自 [Manusights 2026.11](https://doi.org/10.5281/zenodo.23966001)（© 2026 Manusights，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)），按 ISSN 匹配并转换字段，另以 PubMed 补充 3 刊。2024–2025 已发表论文共 25,424 条，覆盖 232 刊。只计收稿、录用日期同时存在的样本，含作者修改时间。缺少拒稿论文，无法用于推断录用率。
- 会议时间与录用数据以 [CCFDDL](https://ccfddl.com/) 和主办方公开资料为主，保留原时区及 UTC，网页按北京时间展示。日期可能变动，一个会议可分多个赛道或轮次，截止前务必核对官方征稿页。有的会议只披露往届资料。有摘要预注册时，即使全文尚未截止也可能无法新投。

