"""Run from any working directory, Python 3.9+."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import sys
sys.dont_write_bytecode = True
from review import review
from practice import exercise
import random

root = Path(__file__).resolve().parents[1]
assert 'name: engineering-drawing-tutor' in (root/'SKILL.md').read_text('utf8')
with TemporaryDirectory() as folder:
    for name in ['visibility','planes','views','ellipse','cad']:
        out = Path(folder)/(name+'.html')
        options = ['--cad'] if name == 'cad' else []
        run([sys.executable,root/'scripts/build.py',root/'examples'/(name+'.js'),out,*options], check=True)
        assert '// MODEL' not in out.read_text('utf8')
print('5 offline pages built')
r = review([dict(number=7,status='error',location='左视孔底',issue='少线',fix='补虚线'),
            dict(number=2,status='ok'),dict(number=3,status='uncertain',location='槽口')])
assert r.splitlines()==['错误题号　7','第7题　左视孔底，少线。补虚线','待确认　第3题 槽口']
print(r)
for chapter in range(1,7):
    assert len(exercise(chapter,random.Random(20)))==4
print('6 practice topics ready')
