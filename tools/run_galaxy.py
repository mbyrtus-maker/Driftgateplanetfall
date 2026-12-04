# The galaxy run (user, 3 Dec 2026), on the current build: whole galaxies headless, every off-screen battle decided by the live
# tables, with the tracker (copper, wire, treasuries, systems, capitals built and lost, shortages, jobs, colonies, convoys robbed, makers).
# Results are saved after every galaxy, so stopping it early keeps what has finished.
#   python tools/run_galaxy.py [games] [hours]          (from the planetfall folder; default 500 galaxies of up to 24 game hours)
import os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
G = sys.argv[1] if len(sys.argv) > 1 else '500'; H = sys.argv[2] if len(sys.argv) > 2 else '24'
W = str(max(1, (os.cpu_count() or 2) - 1)); os.makedirs('live_out', exist_ok=True)
subprocess.run([sys.executable, 'tools/build.py'], check=True)
out = 'live_out/galaxies.json'
print(f'running {G} galaxies of up to {H} game hours on {W} workers; each finished galaxy is saved to {out}', flush=True)
subprocess.run(['node', 'tools/galaxyfast.js', G, H, out, '--workers', W, '--tune', 'tools/track_galaxy.js'], check=True)
subprocess.run([sys.executable, 'tools/galaxy_report.py', out, 'live_out/galaxy_report.txt'], check=True)
print('ALL DONE: live_out/galaxy_report.txt', flush=True)
