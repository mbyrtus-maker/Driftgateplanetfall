#!/usr/bin/env python3
"""Ctrl+C in the galaxy server's window saves the galaxy before it stops (PLANETFALL_DESIGN.md, "Ctrl+C always saves first").
A real Ctrl+C on a real console: on Windows a console event to every program on the server's console, as a key press sends
it; elsewhere the character typed into a terminal. Uses its own temporary galaxy, never a real save. Two cases: while the
galaxy runs (the save must hold the play since the last one), and while the server is loading a new build.
usage (from anywhere, after `python3 tools/build.py --persist`; NODE_PATH = Playwright's node_modules, or server/ set up):
  python3 tools/tests/persist_server_ctrlc.py [CHROME_PATH] [SERVER_JS]"""
import json, os, re, shutil, subprocess, sys, tempfile, time
WIN = os.name == 'nt'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

if len(sys.argv) > 2 and sys.argv[1] == '--send':   # a process of its own: it has to join the server's console to press Ctrl+C there
    import ctypes
    k = ctypes.windll.kernel32
    k.FreeConsole()
    if not k.AttachConsole(int(sys.argv[2])): sys.exit('AttachConsole failed')
    k.SetConsoleCtrlHandler(None, True)
    sys.exit(0 if k.GenerateConsoleCtrlEvent(0, 0) else 'GenerateConsoleCtrlEvent failed')

CHROME = sys.argv[1] if len(sys.argv) > 1 else ''
SERVER = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, 'server', 'server.js')
PORT = 9427
fails = 0
def ok(c, m):
    global fails
    print(('PASS ' if c else 'FAIL ') + m, flush=True); fails += not c

class Server:
    def __init__(self, tag, *extra):
        self.dir = tempfile.mkdtemp(prefix='pfctrlc-')
        self.page = os.path.join(self.dir, 'index.html'); shutil.copy(os.path.join(ROOT, 'test', 'index.html'), self.page)
        self.code = 'pfctrlc' + tag + format(int(time.time()), 'x')
        self.save = os.path.join(self.dir, 'data', self.code, 'latest.json')
        self.logf = os.path.join(self.dir, 'log.txt'); self.tty = None
        a = ['node', SERVER, '--galaxy', self.code, '--game', self.page, '--data', os.path.join(self.dir, 'data'), '--pick', 'no',
             '--sig', f'ws://127.0.0.1:{PORT}/', '--mqtt', 'ws://127.0.0.1:9/', '--ice', 'none', '--backup-mins', '600', *extra]
        if CHROME: a += ['--chrome', CHROME]
        out = open(self.logf, 'wb')
        if WIN:
            self.p = subprocess.Popen(a, stdout=out, stderr=out, creationflags=subprocess.CREATE_NEW_CONSOLE)
        else:
            import fcntl, pty, termios
            self.tty, sl = pty.openpty()
            self.p = subprocess.Popen(a, stdin=sl, stdout=out, stderr=out, start_new_session=True, preexec_fn=lambda: fcntl.ioctl(0, termios.TIOCSCTTY, 0))
            os.close(sl)
    def log(self): return open(self.logf, encoding='utf8', errors='replace').read()
    def wait(self, rx, n=1, secs=300):
        t = time.time()
        while time.time() - t < secs:
            if len(re.findall(rx, self.log())) >= n: return True
            if self.p.poll() is not None: return False
            time.sleep(.05)
        return False
    def ctrl_c(self):
        if WIN: subprocess.run([sys.executable, os.path.abspath(__file__), '--send', str(self.p.pid)], check=True)
        else: os.write(self.tty, b'\x03')
        try: return self.p.wait(120)
        except subprocess.TimeoutExpired: self.p.kill(); return 'still running after 120 s'
    def T(self): return json.load(open(self.save, encoding='utf8'))['T']
    def show(self):
        for l in self.log().splitlines():
            if 'page error' not in l and l.strip(): print('  srv| ' + l[:200].encode('ascii', 'replace').decode(), flush=True)

sig = subprocess.Popen(['node', os.path.join(HERE, 'sigserver.js'), str(PORT)], stdout=subprocess.DEVNULL)
try:
    s = Server('a', '--update-mins', '0')
    ok(s.wait(r'Saved the galaxy \(started'), 'the server hosts a test galaxy'); t0 = s.T(); time.sleep(20)
    c = s.ctrl_c(); s.show(); t1 = s.T()
    ok(c == 0 and 'Server stopped.' in s.log(), f'Ctrl+C stops the server cleanly (exit {c})')
    ok('Saved the galaxy (shutting down' in s.log() and 'Backup failed' not in s.log(), 'the final save worked')
    ok(t1 > t0 + 5, f'the save holds the play since the last one (game time {t0:.0f} s, then {t1:.0f} s)')

    s = Server('b', '--update-mins', '0.05')
    ok(s.wait(r'Saved the galaxy \(started'), 'a second test galaxy is hosted'); time.sleep(8)
    with open(s.page, 'a') as f: f.write('\n<!-- a new build -->\n')
    ok(s.wait(r'Loading the game from', 2), 'it restarts on a new build'); t0 = s.T(); time.sleep(.3)
    c = s.ctrl_c(); s.show(); l = s.log()
    ok(c == 0 and 'Server stopped.' in l, f'Ctrl+C while the new build loads stops it cleanly (exit {c})')
    ok('Backup failed' not in l and 'nothing new to save. The last save' in l, 'it says the save from before the restart is kept')
    ok('Saved the galaxy (before restart' in l and s.T() == t0, 'and that save is whole and untouched')
finally:
    sig.kill()
print(f'{fails} FAILED' if fails else 'ALL PASS'); sys.exit(1 if fails else 0)
