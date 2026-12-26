"""Install only the four tutoring skills. No network, no external commands."""
import argparse, datetime, hashlib, json, os, re, shutil, uuid
from contextlib import ExitStack
from pathlib import Path

NAMES=('linear-algebra-tutor','engineering-drawing-tutor','c-language-tutor','calculus-tutor')
SRC=Path(__file__).resolve().parent
def ensure(ok,reason):
    if not ok: raise RuntimeError(reason)

def plain(path):
    for entry in (path,*path.parents):
        ensure(not entry.is_symlink() and not getattr(entry,'is_junction',lambda:False)(),
               '请使用真实目录，拒绝链接 '+str(entry))

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def manifest(folder):
    plain(folder)
    out={}
    for file in folder.rglob('*'):
        plain(file)
        if file.is_file():
            out[file.relative_to(folder).as_posix()]=digest(file)
    return out

def save(path,obj):
    path.parent.mkdir(exist_ok=True,parents=True)
    tmp=path.with_name(path.name+'.'+uuid.uuid4().hex+'.tmp')
    with tmp.open('x',encoding='utf8') as f:
        json.dump(obj,f,ensure_ascii=False,indent=2)
    tmp.replace(path)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--home',type=Path,default=Path.home(),help='user home, not the skills directory')
    p.add_argument('--profiles',type=Path,help='copy three private Markdown files for each subject only if absent')
    p.add_argument('skills',nargs='*')
    args=p.parse_args()
    home=args.home.absolute()
    target=home/'.agents'/'skills'
    manager=home/'Documents'/'SkillManager'
    settings=manager/'config'/'settings.json'
    managed=settings.is_file() and (manager/'Update.bat').is_file()
    archive=(manager/'backups') if managed else home/'.agents'/'study-backups'
    token=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-')+uuid.uuid4().hex[:8]
    chosen=args.skills or [n for n in NAMES if (SRC/n/'SKILL.md').is_file()]
    ensure(chosen and len(set(chosen))==len(chosen) and all(n in NAMES for n in chosen),'没有可安装的学科或名称不符')
    plain(target);plain(archive)
    target.mkdir(exist_ok=True,parents=True)
    with ExitStack() as stack:
        config={}
        if managed:
            plain(settings);plain(manager/'manager.lock')
            if os.name=='nt':
                import msvcrt
                f=stack.enter_context((manager/'manager.lock').open('a+b'))
                f.seek(0)
                msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
            config=json.loads(settings.read_text('utf-8-sig'))
            ensure(isinstance(config.get('skills'),list) and isinstance(config.get('keep'),list),'未知管理器格式')
        plans=[]
        job=archive/'install'/token
        for n in chosen:
            source=SRC/n
            dest=target/n
            plain(dest)
            files=manifest(source)
            files={k:v for k,v in files.items() if '__pycache__' not in k and not k.endswith('.pyc')}
            ensure('SKILL.md' in files and all(k in files for k in ('scripts/study.py','scripts/paper.py','references/records.md')),'安装文件不完整 '+n)
            for folder in ([source,dest] if dest.exists() else [source]):
                ensure(re.search('^name: '+re.escape(n)+'$',(folder/'SKILL.md').read_text('utf-8-sig'),re.M),'技能名不符 '+n)
            prior=manifest(dest)
            track=manager/'installed'/(n+'.json') if managed else archive/'installed'/(n+'.json')
            plain(track)
            prev=json.loads(track.read_text('utf-8-sig')) if track.exists() else {}
            stage=job/n
            stage.mkdir(parents=True)
            if dest.exists():
                shutil.copytree(dest,stage,dirs_exist_ok=True)
            protected=set()
            for k,v in files.items():
                if k in prior and k!='SKILL.md' and any(x.casefold() in k.casefold() for x in config.get('keep',[])):
                    protected.add(k)
                    continue
                ensure(k not in prior or k not in prev or prior[k] in (prev[k],v),'有手工改动，保留原文件，请先合并 '+n+'/'+k)
                output=stage/k
                output.parent.mkdir(exist_ok=True,parents=True)
                shutil.copy2(source/k,output)
            active={k:v for k,v in files.items() if k not in protected}
            expected={**prior,**active}
            ensure(manifest(stage)==expected,'暂存校验失败 '+n)
            plans.append((n,dest,stage,track,active,prior,expected))
        # Back up control files before changing the installation.
        for path in ([settings] if managed else [])+[row[3] for row in plans]:
            if path.is_file():shutil.copy2(path,job/path.name)
        switched=[]
        def restore_file(path):
            old=job/path.name
            if old.exists():
                shutil.copy2(old,path)
            elif path.exists():
                path.rename(job/('failed-'+path.name))
        try:
            for n,dest,stage,track,active,prior,expected in plans:
                if expected!=prior:
                    ensure(manifest(dest)==prior,'安装期间目录已改变 '+n)
                    backup=archive/n/token
                    backup.parent.mkdir(exist_ok=True,parents=True)
                    if dest.exists():dest.rename(backup)
                    switched.append((dest,backup,stage))
                    stage.rename(dest)
                    ensure(manifest(dest)==expected,'安装后校验失败 '+n)
                save(track,active)
                if managed and n not in config['skills']:config['skills'].append(n)
            if managed:save(settings,config)
        except Exception:
            for dest,backup,stage in reversed(switched):
                if dest.exists():dest.rename(stage)
                if backup.exists():backup.rename(dest)
            for path in ([settings] if managed else [])+[row[3] for row in plans]:
                restore_file(path)
            raise
    for n in chosen:
        print('OK',target/n)
    print('Backup',archive,token)
    if args.profiles:
        for n in chosen:
            topic=n.removesuffix('-tutor')
            folder=home/'Documents'/'StudyData'/topic
            plain(folder)
            folder.mkdir(exist_ok=True,parents=True)
            for md in ('profile.md','knowledge-gaps.md','review-plan.md'):
                private=args.profiles/topic/md
                out=folder/md
                if private.is_file() and not out.exists():
                    with out.open('xb') as f:f.write(private.read_bytes())
                    print('NEW',out)
if __name__=='__main__':
    main()
