"""Format confirmed findings. Never infer a geometric fault from an unclear photo."""
import json
import sys

def review(rows):
    errors, unclear = {}, {}
    for r in rows:
        number = int(r["number"])
        if r["status"] == "ok":
            continue
        if r["status"] == "uncertain":
            unclear.setdefault(number, []).append(r["location"])
        elif r["status"] == "error":
            errors.setdefault(number, []).append(
                f"{r['location']}，{r['issue']}。{r['fix']}")
        else:
            raise ValueError("status must be ok, uncertain or error")
    lines = ["错误题号　" + "、".join(map(str, sorted(errors))) if errors else "未发现明确错误"]
    for n in sorted(errors):
        lines.append(f"第{n}题　" + " ".join(errors[n]))
    for n in sorted(unclear):
        lines.append(f"待确认　第{n}题 " + "、".join(unclear[n]))
    return "\n".join(lines)

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8-sig") as f:
        print(review(json.load(f)))
