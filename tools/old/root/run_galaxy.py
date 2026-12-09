#!/usr/bin/env python3
# Galaxy run with tracking (copper, treasuries, systems, capitals built and lost, shortages).
#   python run_galaxy.py                 200 galaxies, 10 game hours each, every CPU core
#   python run_galaxy.py 100 8           100 galaxies, 8 hours
# Writes galaxy_out/galaxies.json and galaxy_out/report.txt. Send me report.txt (and galaxies.json if I ask).
import os,sys,subprocess,shutil,time
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE)
N=sys.argv[1] if len(sys.argv)>1 else '200';H=sys.argv[2] if len(sys.argv)>2 else '10';W=str(os.cpu_count() or 2)
if not shutil.which('node'):sys.exit('Node.js is not installed (or not on the PATH).')
os.makedirs('galaxy_out',exist_ok=True);PY=sys.executable
subprocess.run([PY,'tools/build.py'])
print('running %s galaxies, %s hours each, on %s cores, started %s (one line per galaxy as it finishes)'%(N,H,W,time.strftime('%H:%M')),flush=True)
subprocess.run(['node','tools/galaxyfast.js',N,H,'galaxy_out/galaxies.json','--workers',W,'--tune','tools/track_galaxy.js'])
subprocess.run([PY,'tools/galaxy_report.py','galaxy_out/galaxies.json','galaxy_out/report.txt'])
print('\nDone. Send me galaxy_out/report.txt')
