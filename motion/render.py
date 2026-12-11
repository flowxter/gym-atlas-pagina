# -*- coding: utf-8 -*-
"""Captura brujula.html cuadro por cuadro y lo une con ffmpeg."""
import os, sys, time, subprocess, shutil
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
CUADROS = os.path.join(AQUI, 'cuadros')
URL = 'http://localhost:8731/brujula.html'
FPS_CAP = int(os.environ.get('FPS_CAP', '60'))
FPS_SAL = 30
DUR = 60.0

def main():
    if os.path.isdir(CUADROS):
        shutil.rmtree(CUADROS)
    os.makedirs(CUADROS)

    total = int(DUR * FPS_CAP)
    t0 = time.time()

    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=[
            '--force-device-scale-factor=1',
            '--hide-scrollbars',
            '--disable-lcd-text',
        ])
        pag = nav.new_page(viewport={'width': 1920, 'height': 1080},
                           device_scale_factor=1)
        pag.goto(URL, wait_until='networkidle')
        pag.wait_for_function('window.listo === true', timeout=40000)
        pag.evaluate("document.getElementById('hud').style.display='none'")
        # pequeño margen para que las fuentes pinten
        pag.wait_for_timeout(600)

        for n in range(total):
            t = n / FPS_CAP
            pag.evaluate('window.seek(%.6f)' % t)
            pag.screenshot(path=os.path.join(CUADROS, 'f%05d.jpg' % n),
                           type='jpeg', quality=92)
            if n % 120 == 0:
                tr = time.time() - t0
                vel = (n + 1) / tr
                print('cuadro %d/%d  %.1f c/s  faltan ~%.0f s'
                      % (n, total, vel, (total - n) / max(vel, .01)), flush=True)
        nav.close()

    print('capturado en %.0f s, uniendo...' % (time.time() - t0), flush=True)

    salida = os.path.join(AQUI, 'brujula-1080p.mp4')
    # 60 -> 30 fps fundiendo pares de cuadros = desenfoque de movimiento
    filtro = ('tblend=all_mode=average,framestep=2,'
              'format=yuv420p') if FPS_CAP == 60 else 'format=yuv420p'
    cmd = ['ffmpeg', '-y', '-framerate', str(FPS_CAP),
           '-i', os.path.join(CUADROS, 'f%05d.jpg'),
           '-vf', filtro, '-r', str(FPS_SAL),
           '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
           '-pix_fmt', 'yuv420p', '-movflags', '+faststart', salida]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-3000:], flush=True)
        sys.exit(1)
    mb = os.path.getsize(salida) / 1048576
    print('LISTO %s  %.1f MB  (%.0f s totales)' % (salida, mb, time.time() - t0), flush=True)

main()
