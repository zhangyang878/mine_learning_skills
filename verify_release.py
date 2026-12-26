"""Static portability checks, run from the complete repository."""
from pathlib import Path
import re,ast,json
root=Path(__file__).resolve().parent
names=['linear-algebra-tutor','engineering-drawing-tutor','c-language-tutor','calculus-tutor']
for path in ('scripts/study.py','scripts/paper.py','references/records.md','references/papers.md','tests/portable.py'):
    if len({(root/n/path).read_bytes() for n in names})!=1:raise ValueError(path)
for n in names:
    skill=root/n
    if ('name: '+n+'\n') not in (skill/'SKILL.md').read_text('utf8'):raise ValueError(n)
    if '$'+n not in (skill/'agents/openai.yaml').read_text('utf8'):raise ValueError(n)
    json.loads((skill/'examples/bank.json').read_text('utf8'))
for p in [root/'README.md',root/'CHANGELOG.md',root/'install.py',*(x for n in names for x in (root/n).rglob('*') if x.is_file())]:
    if p.suffix=='.py':ast.parse(p.read_text('utf-8-sig'))
    if p.suffix=='.md':
        for link in re.findall(r'\]\(([^)\n]+)\)',p.read_text('utf-8-sig')):
            if ('.' in link or '/' in link) and '://' not in link and not (p.parent/link.split('#')[0]).exists():raise ValueError((p.name,link))
print('4 packages: shared files, names, references, banks, Python syntax OK')
