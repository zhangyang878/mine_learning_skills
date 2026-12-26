"""Check measured model and paper lengths. Never alters a drawing."""
import argparse
import math


def audit(actual, measured, paper, ratio, frame=None, sheet=None, space="layout", factor=1):
    if space not in {"layout", "model"} or len(ratio) != 2:
        raise ValueError("布局或模型直出，比例按图纸长度与实长输入")
    if (frame is None) != (sheet is None) or any(len(a) != 2 for a in (frame, sheet) if a is not None):
        raise ValueError("外边界和纸幅须成对提供宽与高")
    values = [actual, measured, *ratio, factor, *(frame or []), *(sheet or [])]
    if paper is not None:
        values.append(paper)
    if not all(math.isfinite(v) and v > 0 for v in values):
        raise ValueError("请提供有限正数。负标注因子需结合空间另查")
    k = ratio[0] / ratio[1]
    result = {"model": actual, "paper": actual*k, "linear_display": measured*factor}
    issues = []
    if frame:
        want = [v if space == "layout" else v/k for v in sheet]
        result["frame"] = want
        if not all(math.isclose(a, b) for a, b in zip(frame, want)):
            issues.append("外边界与给定纸幅或输出方式不符，先核对单位和方向")
    if not math.isclose(actual, measured):
        issues.append("模型实测与实长不同，复测第二条独立边，勿按标注字样缩放")
    if not math.isclose(factor, 1):
        issues.append("实尺模型的线性标注因子需核查，检查样式和对象替代")
    if paper is not None and not math.isclose(paper, result["paper"]):
        issues.append("纸面长度不符，查视口、出图比例及适合图纸")
    result["issues"] = issues
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="普通毫米实尺模型，输入 DIST 数值。布局传纸空间外边界，模型直出传模型外边界")
    p.add_argument("--actual", type=float, required=True)
    p.add_argument("--measured", type=float, required=True)
    p.add_argument("--ratio", type=float, nargs=2, default=[1, 1])
    p.add_argument("--space", choices=["layout", "model"], default="layout")
    p.add_argument("--factor", type=float, default=1)
    p.add_argument("--paper", type=float)
    for k in ["frame","sheet"]:
        p.add_argument("--"+k, type=float, nargs=2)
    try:
        r = audit(**vars(p.parse_args()))
    except ValueError as exc:
        p.error(str(exc))
    print("模型应长", r["model"], "纸面应长", r["paper"], "按给定因子预期线性读数", r["linear_display"])
    if "frame" in r:
        print("对应外边界", *r["frame"])
    print(*r["issues"] or ["所给数据自洽，未实测的项目仍待查"], sep="\n")
