"""Python 3.9+ release check, no dependency on the user's checkout."""
import random
import re
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run

sys.dont_write_bytecode = True
from review import review
from practice import exercise, variant, drill
from scale import audit

root = Path(__file__).resolve().parents[1]
assert 'name: engineering-drawing-tutor' in (root/'SKILL.md').read_text('utf8')
for f in root.rglob('*.md'):
    for link in re.findall(r'\]\(([^)]+)\)', f.read_text('utf8')):
        if '://' not in link:
            assert (f.parent/link.split('#')[0]).exists(), link
models = sorted((root/'examples').glob('*.js'))
with TemporaryDirectory() as folder:
    for model in models:
        out = Path(folder)/(model.stem+'.html')
        opts = ['--cad'] if model.stem == 'cad' else []
        cmd = [sys.executable,root/'scripts/build.py',model,out,*opts]
        run(cmd,check=True)
        page = out.read_text('utf8')
        assert '// MODEL' not in page and '// GEOMETRY' not in page
        assert '<script src' not in page and '<script>' in page
        assert run(cmd,capture_output=True).returncode != 0
    bad = Path(folder)/'invalid.js'
    bad.write_text('</SCRIPT>',encoding='utf8')
    assert run([sys.executable,root/'scripts/build.py',bad,bad.with_suffix('.html')],capture_output=True).returncode != 0
print(len(models),'offline builds, overwrite protection and relative links passed')
e = dict(number=10,status='error',location='左视孔底',issue='少线',fix='补虚线')
r = review([e,e,dict(number=2,status='ok'),dict(number=3,status='uncertain',location='槽口'),dict(e,number="4(2)")])
assert r.splitlines()==['错误题号　4(2)、10','第4(2)题　左视孔底，少线。补虚线','第10题　左视孔底，少线。补虚线','待确认　第3题 槽口']
assert review([dict(number=1,status='ok')])=='未发现明确错误'
assert '缺少' in review([])
for ch in range(1,7):
    for make in (exercise,variant):
        row=make(ch,random.Random(20))
        assert len(row)==4 and row==make(ch,random.Random(20))
        out=[]
        drill(row,lambda _: 's',out.append)
        assert out==[row[0]]
        drill(row,lambda _: 'a',out.append)
        assert out[-1]==row[-1] and len(out)==3
        out=[]
        drill(row,lambda _: '',out.append)
        assert out==list(row)
print('Review and six pairs of graded drills passed')
assert len(audit(36,72,None,[1,1],[297,210],[297,210],factor=.5)['issues'])==2
for ratio in [(2,1),(1,2),(1,1)]:
    k=ratio[0]/ratio[1]
    for space in ['layout','model']:
        sheet=(297,210)
        frame=[v/k for v in sheet] if space=='model' else sheet
        assert not audit(40,40,40*k,ratio,frame,sheet,space)['issues']
assert audit(40,40,40,[1,2])['issues']
print('Scale and frame checks passed')
