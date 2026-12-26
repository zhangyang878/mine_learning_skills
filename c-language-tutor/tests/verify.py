"""Build and run the bundled, trusted examples only. Python 3.9+."""
from pathlib import Path
import argparse, os, subprocess, sys, tempfile, shutil

def run(source, cc, asan=False, extended=True):
    msvc = Path(cc).stem.lower() == 'cl'
    failed = False
    modes = ['strict', 'release'] + (['asan'] if asan else [])
    for mode in modes:
        with tempfile.TemporaryDirectory() as tmp:
            exe = Path(tmp) / ('run.exe' if os.name == 'nt' else 'run')
            if msvc:
                cmd = [cc, '/nologo','/TC','/std:c11','/utf-8','/W4','/WX',
                       str(source),'/Fe:'+str(exe)]
                if mode == 'release': cmd.extend(['/O2','/DNDEBUG'])
                if mode == 'asan': cmd.extend(['/fsanitize=address','/Zi'])
            else:
                cmd = [cc,'-std=c11','-Wall','-Wextra','-Wpedantic','-Werror',
                       str(source),'-o',str(exe),'-lm']
                if mode == 'release': cmd.extend(['-O2','-DNDEBUG'])
                if mode == 'asan': cmd.extend(['-fsanitize=address,undefined',
                    '-fno-sanitize-recover=all','-fno-omit-frame-pointer','-g'])
            if extended: cmd.insert(1,('/D' if msvc else '-D')+'EXTENDED')
            print(mode, ' '.join(cmd), flush=True)
            try:
                subprocess.run(cmd, cwd=tmp, check=True,timeout=90)
                subprocess.run([str(exe)],cwd=tmp,check=True,timeout=25)
            except (OSError,subprocess.SubprocessError) as err:
                print(mode,'FAILED',err,flush=True)
                failed=True
    return int(failed)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--cc',default='cl' if shutil.which('cl') else 'cc')
    ap.add_argument('--asan', action='store_true')
    args=ap.parse_args()
    sys.exit(run(Path(__file__).with_name('regression.c').resolve(),args.cc,args.asan))
