"""Private tutoring ledger. Standard library only. Run inside an installed skill."""
import argparse, datetime, json, os, sqlite3, uuid, sys
from pathlib import Path

META = (Path(__file__).resolve().parents[1]/'SKILL.md').read_text('utf-8-sig')
SUBJECT = next(s[5:].strip() for s in META.splitlines() if s.startswith('name: ')).removesuffix('-tutor')
STATES = ('queued','working','explained','assisted','independent','unmastered','review','self')
FIELDS = {'event','batch','paper','item','state','topic','reason','error','difficulty','step',
          'source','hint','method','note','next','priority','due'}
SCHEMA = """
CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, token TEXT UNIQUE, k TEXT, payload TEXT);
CREATE TABLE IF NOT EXISTS cards(k TEXT PRIMARY KEY,batch TEXT,topic TEXT,status TEXT,active INTEGER,
 mistakes INTEGER,priority INTEGER,level INTEGER,seq INTEGER,body TEXT);
CREATE INDEX IF NOT EXISTS pending ON cards(active,status,priority DESC,topic,level,seq);
CREATE INDEX IF NOT EXISTS history ON events(k,seq);
CREATE INDEX IF NOT EXISTS batches ON cards(batch,active);
"""
def ensure(ok,msg):
    if not ok:
        raise ValueError(msg)

def location():
    override=os.getenv('STUDY_DATA_HOME')
    if override:
        return Path(override).expanduser()
    home=Path.home()/'Documents'/'StudyData'
    if (home/SUBJECT/'progress.sqlite3').exists() or (home/SUBJECT/'profile.md').exists():
        return home
    for p in (Path.cwd(), *Path.cwd().parents):
        if (p/'StudyData'/SUBJECT/'profile.md').is_file():
            return p/'StudyData'
    return home

def key(obj):
    fields=[obj[x] for x in ('batch','paper','item')]
    ensure(all(type(x)==str and x.strip() for x in fields),'需要非空字符串 batch、paper、item')
    return json.dumps(fields,ensure_ascii=False)

def check(obj):
    ensure(isinstance(obj,dict) and not set(obj)-FIELDS,'事件含未知字段')
    ensure(isinstance(obj.get('event'),str) and obj['event'].strip(),'event 不能为空')
    ensure(obj.get('state') in STATES,'未知状态')
    ensure(type(obj.get('error',False))==bool,'error 必须是布尔值')
    ensure(obj.get('hint') in (None,True,False) and type(obj.get('hint')) in (bool,type(None)),'hint 必须是布尔值或 null')
    ensure(not obj.get('error') or str(obj.get('reason','')).strip(),'错因不能为空')
    ensure(obj['state']!='independent' or (obj.get('hint') is False and not obj.get('error') and obj.get('method') not in ('pending','rejected')),'独立通过须明确无提示、无错误、方法合规')
    ensure(obj['state']!='assisted' or obj.get('hint') is True,'提示完成须标示 hint')
    for field in ('difficulty','priority'):
        ensure(type(obj.get(field,3))==int and 1<=obj.get(field,3)<=5,'等级为 1 到 5')
    if obj.get('next') is not None:
        key(obj['next'])
    return key(obj)

def put(db,obj):
    k=check(obj)
    payload=json.dumps(obj,sort_keys=True,ensure_ascii=False)
    hit=db.execute('SELECT payload FROM events WHERE token=?',(obj['event'],)).fetchone()
    if hit:
        ensure(hit[0]==payload,'同一 event 内容冲突，请核对后使用新编号')
        return 0
    existing=db.execute('SELECT body,active,mistakes FROM cards WHERE k=?',(k,)).fetchone()
    ensure(not existing or existing[1],'归档批次中的题请先恢复')
    old=json.loads(existing[0]) if existing else {}
    row={x:old[x] for x in ('topic','source','priority','difficulty','reason') if x in old}
    row.update(obj)
    total=(existing[2] if existing else 0)+int(obj.get('error',False))
    seq=db.execute('INSERT INTO events(token,k,payload) VALUES(?,?,?)',(obj['event'],k,payload)).lastrowid
    db.execute('INSERT OR REPLACE INTO cards VALUES(?,?,?,?,1,?,?,?,?,?)',
        (k,row['batch'],row.get('topic',''),row['state'],total,row.get('priority',3),
         row.get('difficulty',3),seq,json.dumps(row,ensure_ascii=False)))
    return 1

def resume(db):
    def find(where,params=()):
        r=db.execute('SELECT body,mistakes,k FROM cards WHERE active=1 AND '+where+' LIMIT 1',params).fetchone()
        return {**json.loads(r[0]),'mistakes':r[1]} if r else None
    last=find("status!='queued' ORDER BY seq DESC")
    current=find("status='working' ORDER BY seq DESC")
    pending="status IN ('queued','review','unmastered','assisted','explained')"
    nxt=None
    if last and last.get('next'):
        nxt=find('k=? AND '+pending,(key(last['next']),))
    if not nxt:
        nxt=find(pending+" ORDER BY CASE status WHEN 'queued' THEN 0 ELSE 1 END, "
            "CASE WHEN topic=? THEN 0 ELSE 1 END,priority DESC,topic,level,seq",
            ((last or {}).get('topic',''),))
    return dict(current=current,last=last,next=nxt)

def backup(db,folder):
    folder.mkdir(exist_ok=True)
    name=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-')+uuid.uuid4().hex[:8]+'.sqlite3'
    clone=sqlite3.connect(folder/name)
    try:
        db.backup(clone)
        ensure(clone.execute('PRAGMA quick_check').fetchone()[0]=='ok','备份校验失败')
    finally:
        clone.close()

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--home',type=Path)
    ap.add_argument('command',choices=['init','next','update','import','export','archive','restore','purge','history'])
    ap.add_argument('arg',nargs='?')
    ap.add_argument('--confirm')
    a=ap.parse_args()
    root=((a.home or location())/SUBJECT).resolve()
    package=Path(__file__).resolve().parents[1]
    ensure(not root.is_relative_to(package),'记录目录不能在技能包内')
    file=root/'progress.sqlite3'
    op=a.command
    if op=='next' and not file.exists():
        return {'root':str(root),'status':'尚未初始化'}
    ensure(op=='init' or file.exists(),'请先 init 或核对数据根目录')
    if op=='init':
        root.mkdir(exist_ok=True,parents=True)
        for n in ('profile','knowledge-gaps','review-plan'):
            p=root/(n+'.md')
            if not p.exists():
                p.write_text('# '+SUBJECT+' / '+n+'\n',encoding='utf8')
    db=sqlite3.connect(file,timeout=10,isolation_level=None)
    try:
        if op=='init':
            db.executescript(SCHEMA)
        if op in ('init','next'):
            return dict(root=str(root),**resume(db))
        ensure(a.arg,'缺少文件名或批次名')
        if op=='history':
            k=key(json.loads(a.arg))
            return [json.loads(r[0]) for r in db.execute('SELECT payload FROM events WHERE k=? ORDER BY seq',(k,))]
        if op=='export':
            p=Path(a.arg).resolve()
            ensure(not p.is_relative_to(package),'不要向技能包导出记录')
            with p.open('x',encoding='utf8') as out:
                for payload,active in db.execute('SELECT payload,active FROM events JOIN cards USING(k) ORDER BY events.seq'):
                    out.write(json.dumps({'subject':SUBJECT,'active':active,'data':json.loads(payload)},ensure_ascii=False)+'\n')
            return {'export':str(p)}
        if op=='purge':
            ensure(a.confirm=='DELETE:'+a.arg,'必须明确指定 --confirm DELETE:批次')
        db.execute('BEGIN IMMEDIATE')
        # Use a separate reader while holding the writer reservation.
        reader=sqlite3.connect(file)
        try:
            backup(reader,root/'backups')
        finally:
            reader.close()
        if op in ('update','import'):
            body=sys.stdin.read() if a.arg=='-' else Path(a.arg).read_text('utf-8-sig')
            count=0
            closed=set()
            for line in ([body] if op=='update' else body.splitlines()):
                if not line.strip():
                    continue
                row=json.loads(line)
                if 'data' in row:
                    ensure(row['subject']==SUBJECT,'学科不符')
                    if row['active']==0:
                        closed.add(check(row['data']))
                    row=row['data']
                count+=put(db,row)
            db.executemany('UPDATE cards SET active=0 WHERE k=?',[(k,) for k in closed])
        elif op=='purge':
            ensure(not db.execute('SELECT 1 FROM cards WHERE batch=? AND active=1',(a.arg,)).fetchone(),'先 archive 再清理')
            db.execute('DELETE FROM events WHERE k IN (SELECT k FROM cards WHERE batch=?)',(a.arg,))
            count=db.execute('DELETE FROM cards WHERE batch=?',(a.arg,)).rowcount
        else:
            count=db.execute('UPDATE cards SET active=? WHERE batch=?',(int(op=='restore'),a.arg)).rowcount
        db.commit()
        return dict(changed=count,**resume(db))
    finally:
        db.close()

if __name__=='__main__':
    print(json.dumps(main(),ensure_ascii=False,indent=2))
