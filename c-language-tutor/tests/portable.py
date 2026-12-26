"""Portable smoke test. Never opens the learner's actual database."""
import os, sys, subprocess, tempfile, json, importlib.util, sqlite3
from pathlib import Path
sys.dont_write_bytecode=True
root=Path(__file__).resolve().parents[1]
def ok(x):
    if not x: raise AssertionError(x)

with tempfile.TemporaryDirectory() as folder:
    d=Path(folder)
    def run(op,*args,data=None,home='one',fail=False):
        cmd=[sys.executable,'-X','utf8',root/'scripts/study.py','--home',d/home,op,*args]
        proc=subprocess.run(cmd,input=data,text=True,capture_output=True,encoding='utf8')
        if fail:
            ok(proc.returncode!=0)
            return
        if proc.returncode:raise RuntimeError(proc.stderr)
        return json.loads(proc.stdout)
    rec=lambda event,item,state,**kw:dict(batch='A',paper='demo',item=item,event=event,state=state,**kw)
    def add(*a,fail=False,**kw):
        return run('update','-',data=json.dumps(rec(*a,**kw)),fail=fail)
    one=Path(run('init')['root'])
    run('init',home='two')
    ok(one.parent==d/'one')
    src=d/'in.jsonl'
    src.write_text('\n'.join(json.dumps(rec(str(i),str(i),'queued',difficulty=i)) for i in (2,1)))
    ok(run('import',src)['next']['item']=='1')
    add('3','1','working',step='two')
    ok(run('next')['current']['step']=='two')
    for i in [1,0]:
        ok(add('4','1','assisted',hint=True,error=True,reason='sign')['changed']==i)
    add('4','1','self',fail=True)
    add('5','1','independent',hint=True,fail=True)
    add('5','1','independent',hint=False,method='pending',fail=True)
    add('6','1','unmastered',error=True,reason='sign')
    ok(add('7','1','independent',hint=False)['last']['mistakes']==2)
    ok(run('next')['next']['item']=='2')
    restore=sorted((one/'backups').glob('*.sqlite3'),key=lambda x:x.stat().st_mtime_ns)[-1]
    with sqlite3.connect(restore) as c:
        ok(c.execute('PRAGMA integrity_check').fetchone()[0]=='ok')
        ok(c.execute("select count(*) from events where token='7'").fetchone()[0]==0)
    c.close()
    src.write_text(json.dumps(rec('8','3','queued'))+'\n{')
    run('import',src,fail=True)
    ok(run('history',json.dumps(dict(batch='A',paper='demo',item='3')))==[])
    run('export',d/'out.jsonl')
    run('import',d/'out.jsonl',home='two')
    ok(run('next')['last']==run('next',home='two')['last'])
    run('purge','A','--confirm','DELETE:A',fail=True)
    run('archive','A')
    ok(run('next')['last'] is None)
    run('purge','A',fail=True)
    ok(run('restore','A')['changed']==2)
    run('archive','A')
    ok(run('purge','A','--confirm','DELETE:A')['changed']==2)
    ok(run('next',home='two')['next']['item']=='2')
    print('Ledger passed: separate processes, retry, duplicate, rollback, restore, purge, backup')
    if '--pdf' in sys.argv:
        sys.path.insert(0,str(root/'scripts'))
        import paper
        source=root/'examples/bank.json'
        bank=json.loads(source.read_text('utf8'))
        pool=[dict(q,id=q['id']+str(j)) for q in bank for j in range(3)]
        forms=paper.divide(pool,3)
        ok(all(len(f)==len(bank) for f in forms))
        ok(len({x['id'] for f in forms for x in f})==len(pool))
        ok(len({sum(q['load'] for q in f) for f in forms})==1)
        ok(all(set(q['topic'] for q in f)==set(x['topic'] for x in bank) for f in forms))
        paper.PageSet(source,False).output(bank,d/'check.pdf','answers',False)
        with paper.pdf.open(d/'check.pdf') as doc:
            ok(len(doc)>=2 and '参考答案' in doc[-1].get_text())
            ok('参考答案' not in doc[0].get_text())
            for i,q in enumerate(bank,1):
                ids=[s.strip() for s in doc[-1].get_text().splitlines()]
                ok((str(i)+'.' in ids)==(q['kind']!='proof'))
        print('PDF & balanced allocation passed')
