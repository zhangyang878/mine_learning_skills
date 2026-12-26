# 中断后接着学

### 查一题

脚本仅使用 Python 3.9+ 标准库。命令从当前技能根目录运行。在学习者已经选择本地记录时初始化一次。没有许可时在当前会话讲题，不写个人资料。已有唯一进度源的项目先按该项目的规则处理，迁移必须明确选择一个主库。

```text
python scripts/study.py init
python scripts/study.py next
python scripts/study.py update event.json
python scripts/study.py import batch.jsonl
python scripts/study.py export snapshot.jsonl
python scripts/study.py archive unit-A
python scripts/study.py restore unit-A
```

数据根目录可用 `--home 目录` 或环境变量 STUDY_DATA_HOME 指定。否则先用主目录 Documents/StudyData 已有的学科库，再找当前工作目录或其父目录下带学科 profile.md 的 StudyData，最后默认 Documents/StudyData。切换工作区时用显式路径，核对 next 的 root 再写。目录名自动去掉 -tutor。不要把路径放进公开配置。

- profile.md 存教材版本、考试限制、评分约定和交互偏好。knowledge-gaps.md 仅归纳薄弱机制及判断证据。review-plan.md 写下轮目标与复测标准。只读相关部分。进度唯一依据是 progress.sqlite3 的当前卡片和增量事件。
- 有 current 先按 step 恢复正在作答的那一步。明确跳过时把未完成题记 review。否则按 next 取题。last 只用于核对上次结果。无后续时按计划安排新变式，不自行重开已结批次。只有题号时按 source 查原件，缺失须说明，切勿把重建题冒充原题。
- 新卷核原题后用 import 导入，每行一个 queued 事件。一个题键由 batch、paper、item 三个字符串组成，item 要带大题和小题。每次实际尝试分配唯一 event 并在重试时复用。下一步需要精确指定时传 next 对象，含同样三个键且须已入库。默认优先未做，同考点内同优先级从易到难。日期 due 仅供复盘选题参考，不会自动提醒。

### 增量示例

```json
{"batch":"unit-A","paper":"sample","item":"II-3","event":"unit-A-sample-II-3-1","topic":"条件辨析","state":"assisted","step":"独立重试","hint":true,"error":true,"reason":"逆向推理缺少条件","difficulty":2,"priority":4,"source":"本地索引 III","method":"verified"}
```

state 取 queued 待做、working 进行中、explained 已讲、assisted 提示后完成、independent 独立通过、unmastered 尚未掌握、review 待复测、self 自评会。hint 为 true、false 或 null。即使只透露分类也算提示。只对一次真实错误提交一次 error=true 并写原因。补充说明或重试写入不重复计错。method 可取 verified、pending、rejected，note 记录原思路、必要订正或本地依据。不要把已讲自动提升为掌握。

`update -` 可从 UTF-8 标准输入读单个对象。每次重要批改后写入并执行 next 回读。用 history 加仅含三个题键的 JSON 字符串核查单题。写入失败停在当前题，明确未保存，交付本次 JSON 增量。导入失败整批回滚。备份是独立 SQLite 文件，恢复前关闭连接，将新旧库分别另存并校验后再切换。

### 结课与隐私

归档可逆。仅当明确要求清理具体题目时，先归纳匿名薄弱点，再 archive，确认范围后才用 `purge unit-A --confirm DELETE:unit-A`。只清该学科已归档批次的活动数据库内容，历史备份及外部导出仍在，不能称为安全抹除。独立备份默认保存在 backups，每次写操作前一份。空间不足时先说明，按授权另行整理。导出为逐行事件，可 import 至同科空库，恢复标记与次序。数据未加密，放在自己控制的目录中，注意同步盘权限。技能不包含后台进程，不保证自动加载或跨设备同步。