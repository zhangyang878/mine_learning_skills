"""Render previously checked evidence. No OCR or default numerical tolerance."""
import json
import re
import sys


def review(rows):
    if not rows:
        return '缺少可核对的作答'
    errors, unclear = {}, {}
    for row in rows:
        number = str(row['number']).strip()
        if not number:
            raise ValueError('保留原题号')
        status = row['status']
        if status == 'ok':
            continue
        if status == 'uncertain':
            bucket, line = unclear, row['location']
        elif status == 'error':
            bucket = errors
            line = f"{row['location']}，{row['issue']}。{row['fix']}"
        else:
            raise ValueError("status must be ok, uncertain or error")
        if line not in bucket.setdefault(number, []):
            bucket[number].append(line)

    def key(n):
        return tuple((0,int(p)) if p.isdigit() else (1,p) for p in re.findall(r'\d+|\D+',n))

    lines = ["错误题号　" + "、".join(sorted(errors,key=key)) if errors else "未发现明确错误"]
    for n in sorted(errors,key=key):
        lines.append(f"第{n}题　" + " ".join(errors[n]))
    for n in sorted(unclear,key=key):
        lines.append(f"待确认　第{n}题 " + "、".join(unclear[n]))
    return "\n".join(lines)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8-sig") as f:
        print(review(json.load(f)))
