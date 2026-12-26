"""Aggregate reviewed UTF-8 question annotations using Python's standard library."""
import argparse
import csv
from collections import defaultdict
from decimal import Decimal, InvalidOperation

COLUMNS = 'group paper item page topic points exercise'.split()


def summarize(rows, pool=False):
    """Deduplicate per group, paper and item. Across papers count both hits and tasks."""
    seen = {}
    papers = defaultdict(set)
    topics = defaultdict(list)
    for number, raw in enumerate(rows, 2):
        if None in raw or any(raw.get(key) is None for key in COLUMNS):
            raise ValueError(f'第 {number} 行缺字段或有多余列')
        group, paper, item, page, topic, value, exercise = (raw[k].strip() for k in COLUMNS)
        if not all((group, paper, item, topic, exercise)):
            raise ValueError(f'第 {number} 行缺组别、卷号、题号、考点或同题编号')
        try:
            score = Decimal(value) if value else None
        except InvalidOperation:
            raise ValueError(f'第 {number} 行分值非数字') from None
        if score is not None and (not score.is_finite() or score < 0):
            raise ValueError(f'第 {number} 行分值异常')
        key = group, paper, item
        info = page, topic, score, exercise
        if key in seen:
            if seen[key] != info:
                raise ValueError(f'同卷同题记录冲突 {key}')
            continue
        seen[key] = info
        label = '合并样本' if pool else group
        identity = group, paper
        papers[label].add(identity)
        topics[label, topic].append((identity, exercise, score))
    if not seen:
        raise ValueError('没有题目记录')
    for (label, topic), items in sorted(topics.items()):
        hits = len({paper for paper, _, _ in items})
        unique = len({exercise for _, exercise, _ in items})
        known = [score for _, _, score in items if score is not None]
        yield (label, topic, hits, len(papers[label]), len(items), unique,
               sum(known), len(items)-len(known))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('csv')
    parser.add_argument('--pool', action='store_true')
    args = parser.parse_args()
    try:
        with open(args.csv, encoding='utf-8-sig', newline='') as stream:
            reader = csv.DictReader(stream, strict=True)
            header = reader.fieldnames or []
            if len(header) != len(set(header)):
                raise ValueError('重复表头')
            result = list(summarize(reader, args.pool))
    except (OSError, csv.Error, ValueError) as error:
        parser.error(str(error))
    print('组别 考点 命中卷 总卷 题次 独立题 已知分合计 未标分题次')
    for row in result:
        if row[4] == row[7]:
            row = (*row[:6], '未标', row[7])
        print(*row)
