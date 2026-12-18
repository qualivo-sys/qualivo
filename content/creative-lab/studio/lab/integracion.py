#!/usr/bin/env python3
"""Qualivo Creative Studio · laboratorio de integración de gráficos sobre planos ya generados (sin créditos).

   python3 integracion.py ring  <plano.mp4> <modelo_segmentacion.tflite> <salida.mp4>
   python3 integracion.py coche <plano.mp4> <modelo_segmentacion.tflite> <salida.mp4>
   python3 integracion.py sofa  <plano.mp4> <modelo_segmentacion.tflite> <salida.mp4>

Técnicas: máscara de personas fotograma a fotograma (MediaPipe) para que un rótulo pase POR DETRÁS de ellas,
seguimiento del fondo (OpenCV, flujo óptico + transformación afín) para que el rótulo quede pegado al espacio de la escena,
y seguimiento de un objeto (cabezas, móvil) para que una etiqueta lo acompañe. Tipografía cinética con entradas por tiempo.
Modelo de segmentación: selfie_multiclass_256x256 de MediaPipe (no se sube al repo)."""
import sys, os, subprocess, math
import numpy as np, cv2, mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
from PIL import Image, ImageDraw, ImageFont

A = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(A, '../../2027-fase-1/motor')
W, H, FPS = 720, 1280, 25
ANTON = lambda s: ImageFont.truetype(f'{F}/Anton.ttf', s); MONT = lambda s: ImageFont.truetype(f'{F}/Montserrat-800.ttf', s)
CREMA, NARANJA, NEGRO = (242, 238, 230), (255, 122, 43), (10, 10, 11)
ez = lambda x: (lambda v: v * v * (3 - 2 * v))(max(0., min(1., x)))

def leer(f, t0=0, t1=99):
    c = cv2.VideoCapture(f); fps = c.get(cv2.CAP_PROP_FPS) or 24; fr = []; i = 0
    while True:
        ok, x = c.read()
        if not ok: break
        if t0 <= i / fps < t1: fr.append(cv2.resize(x, (W, H), interpolation=cv2.INTER_CUBIC))
        i += 1
    return fr, fps

def segmentador(modelo):
    o = vision.ImageSegmenterOptions(base_options=mpp.BaseOptions(model_asset_path=modelo), output_category_mask=True)
    s = vision.ImageSegmenter.create_from_options(o)
    def f(bgr):
        r = s.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)))
        m = (r.category_mask.numpy_view() > 0).astype(np.float32)
        return cv2.GaussianBlur(cv2.resize(m, (W, H)), (0, 0), 2.2)       # 1 = persona, borde suavizado
    return f

def seguir_fondo(prev, cur, persona=None):
    """Transformación afín del fondo entre dos fotogramas (escala, giro y desplazamiento de cámara)."""
    g0, g1 = cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY), cv2.cvtColor(cur, cv2.COLOR_BGR2GRAY)
    msk = None if persona is None else ((persona < .2) * 255).astype(np.uint8)
    p0 = cv2.goodFeaturesToTrack(g0, 400, 0.01, 8, mask=msk)
    if p0 is None or len(p0) < 12: return np.eye(3)
    p1, st, _ = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None, winSize=(21, 21), maxLevel=3)
    ok = st.ravel() == 1
    if ok.sum() < 12: return np.eye(3)
    M, _ = cv2.estimateAffinePartial2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=2.0)
    return np.eye(3) if M is None else np.vstack([M, [0, 0, 1]])

def capa():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))

def texto(im, xy, s, font, color, alpha=1., ancla='la', sombra=True, espaciado=0):
    d = ImageDraw.Draw(im)
    if espaciado:
        x, y = xy; tot = sum(d.textlength(c, font=font) + espaciado for c in s) - espaciado
        if ancla[0] == 'm': x -= tot / 2
        for c in s:
            if sombra: d.text((x + 2, y + 3), c, font=font, fill=(0, 0, 0, int(150 * alpha)))
            d.text((x, y), c, font=font, fill=(*color, int(255 * alpha))); x += d.textlength(c, font=font) + espaciado
        return
    if sombra: d.text((xy[0] + 3, xy[1] + 4), s, font=font, fill=(0, 0, 0, int(140 * alpha)), anchor=ancla)
    d.text(xy, s, font=font, fill=(*color, int(255 * alpha)), anchor=ancla)

def mezclar(bgr, im, M=None, detras=None):
    """Compone la capa RGBA sobre el fotograma. M la pega al espacio de la escena; detras = máscara de personas que la tapa."""
    a = np.asarray(im).astype(np.float32)
    if M is not None: a = cv2.warpAffine(a, M[:2], (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    al = a[..., 3:4] / 255.
    if detras is not None: al = al * (1 - detras[..., None])
    return (bgr.astype(np.float32) * (1 - al) + a[..., 2::-1] * al).astype(np.uint8)

def escribir(frames, out):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for f in frames: p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()

def cabeza(m, x0, x1):
    """Punto más alto de la persona dentro de una franja vertical: (x, y) de la coronilla."""
    s = m[:, x0:x1] > .5; filas = np.where(s.any(axis=1))[0]
    if len(filas) == 0: return None
    y = filas[0]; cols = np.where(s[y:y + 40].any(axis=0))[0]
    return (x0 + cols.mean(), float(y))

def ring(f, modelo, out):
    fr, fps = leer(f, 0, float(os.environ.get('T1', 3.4))); seg = segmentador(modelo); M = np.eye(3); res = []; hL = hR = None; prev = None; pm = None
    for i, x in enumerate(fr):
        t = i / fps; m = seg(x)
        if prev is not None: M = seguir_fondo(prev, x, pm) @ M
        prev, pm = x, m
        # 1) «VS» gigante pegado al fondo del ring y por detrás de los dos personajes
        k = ez((t - .25) / .35); im = capa()
        if k > 0:
            texto(im, (W // 2, 470), 'VS', ANTON(int(430 * (1.25 - .25 * k))), NARANJA, .92 * k, 'mm', sombra=False)
        y = mezclar(x, im, M, detras=m)
        # 2) nombres que siguen a cada cabeza, por delante
        a, b = cabeza(m, 0, W // 2), cabeza(m, W // 2, W)
        if a: hL = a if hL is None else (hL[0] * .7 + a[0] * .3, hL[1] * .7 + a[1] * .3)
        if b: hR = b if hR is None else (hR[0] * .7 + b[0] * .3, hR[1] * .7 + b[1] * .3)
        im = capa(); d = ImageDraw.Draw(im)
        for (h, nom, dato, t0) in ((hL, 'MARKETING', '40 solicitudes', .7), (hR, 'ADMISIONES', '4 matrículas', 1.05)):
            if h is None: continue
            k = ez((t - t0) / .3)
            if k <= 0: continue
            cx = min(max(h[0], 150), W - 150); cy = max(h[1] - 120 + (1 - k) * 30, 70)
            fn = ANTON(58); w = d.textlength(nom, font=fn)
            d.rounded_rectangle((cx - w / 2 - 18, cy - 8, cx + w / 2 + 18, cy + 66), 10, fill=(*NEGRO, int(215 * k)))
            texto(im, (cx, cy + 30), nom, fn, CREMA, k, 'mm', sombra=False)
            k2 = ez((t - t0 - .35) / .3)
            if k2 > 0: texto(im, (cx, cy + 92), dato, MONT(28), NARANJA, k2, 'mm')
            d.line((cx, cy + 112, h[0], h[1] - 6), fill=(*CREMA, int(170 * k)), width=2)
        texto(im, (W // 2, 1230), 'Cifras de ejemplo', MONT(20), CREMA, .8 * ez((t - 1.1) / .3), 'mm')
        res.append(mezclar(y, im))
    escribir(res, out)

def coche(f, modelo, out):
    fr, fps = leer(f, 0, 5); M = np.eye(3); res = []; prev = None
    ET = [((150, 500), 'INVERSIÓN', 1.5, (150, 640)), ((565, 500), 'SOLICITUDES', 2.4, (560, 640)), ((360, 905), '¿MATRÍCULAS?', 3.4, (360, 800))]
    for i, x in enumerate(fr):
        t = i / fps
        if prev is not None: M = seguir_fondo(prev, x) @ M
        prev = x; im = capa(); d = ImageDraw.Draw(im)
        for (xy, s, t0, pt) in ET:
            k = ez((t - t0) / .35)
            if k <= 0: continue
            n = max(1, int(len(s) * min(1, (t - t0) / .45)))          # tipografía cinética: se escribe letra a letra
            col = NARANJA if s.startswith('¿') else CREMA
            texto(im, (xy[0], xy[1] - (1 - k) * 14), s[:n], MONT(30), col, k, 'ma', espaciado=5)
            d.line((xy[0], xy[1] + (44 if xy[1] < pt[1] else -8), pt[0], pt[1]), fill=(*col, int(150 * k)), width=2)
            d.ellipse((pt[0] - 5, pt[1] - 5, pt[0] + 5, pt[1] + 5), fill=(*col, int(230 * k)))
        res.append(mezclar(x, im, M))
    escribir(res, out)

def sofa(f, modelo, out):
    fr, fps = leer(f, 0.2, 3.3); seg = segmentador(modelo); res = []; prev = None
    pts = np.array([[[376 + dx, 816 + dy]] for dx in (-40, 0, 40) for dy in (-30, 0, 30)], np.float32); cen = pts.mean(axis=0).ravel()
    for i, x in enumerate(fr):
        t = i / fps; m = seg(x)
        if prev is not None:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY), cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), pts, None, winSize=(25, 25), maxLevel=3)
            ok = st.ravel() == 1
            if ok.sum() >= 3: pts = p1; cen = cen * .5 + np.median(p1[ok], axis=0).ravel() * .5
        prev = x; px, py = float(cen[0]), float(cen[1])
        # recorridos: salen del móvil y pasan POR DETRÁS de la persona
        im = capa(); d = ImageDraw.Draw(im)
        for (dest, col, t0) in (((110, 210), (150, 150, 155), .9), ((610, 210), NARANJA, 1.3)):
            k = ez((t - t0) / .9)
            if k <= 0: continue
            n = 40; P = [(px + (dest[0] - px) * u, py + (dest[1] - py) * u - math.sin(u * math.pi) * 120) for u in np.linspace(0, k, max(2, int(n * k)))]
            d.line(P, fill=(*col, 235), width=7, joint='curve'); d.ellipse((P[-1][0] - 11, P[-1][1] - 11, P[-1][0] + 11, P[-1][1] + 11), fill=(*col, 255))
        y = mezclar(x, im, detras=m)
        # por delante: burbuja pegada al móvil y rótulos de cada recorrido
        im = capa(); d = ImageDraw.Draw(im)
        k = ez((t - .3) / .3)
        if k > 0:
            s = 'Solicitud enviada'; fn = MONT(30); w = d.textlength(s, font=fn); bx, by = min(px + 60, 720 - w - 68), py - 110 + (1 - k) * 20
            d.rounded_rectangle((bx, by, bx + w + 44, by + 62), 20, fill=(37, 211, 102, int(240 * k))); texto(im, (bx + 22, by + 31), s, fn, NEGRO, k, 'lm', sombra=False)
            d.polygon([(bx + 14, by + 60), (bx + 40, by + 60), (px + 20, py - 20)], fill=(37, 211, 102, int(240 * k)))
        for (xy, s1, s2, col, t0) in (((36, 120), 'A', 'Nadie responde', (190, 190, 195), 1.7), ((360, 120), 'B', 'Registrada y con responsable', NARANJA, 2.1)):
            k = ez((t - t0) / .3)
            if k > 0: texto(im, xy, s1, ANTON(96), col, k); texto(im, (xy[0] + 62, xy[1] + 50), s2, MONT(26), CREMA, k)
        res.append(mezclar(y, im))
    escribir(res, out)

def coche2(f, modelo, out):
    """AD02 (maqueta de enero): plano del cuadro ya reencuadrado; tres rótulos anclados a los relojes."""
    fr, fps = leer(f, 0, 5); M = np.eye(3); res = []; prev = None
    ET = [((200, 610), 'INVERSIÓN', 1.3, (88, 760)), ((500, 610), 'SOLICITUDES', 2.1, (632, 760)), ((360, 520), 'ENTREVISTAS', 2.9, (360, 715))]
    for i, x in enumerate(fr):
        t = i / fps
        if prev is not None: M = seguir_fondo(prev, x) @ M
        prev = x; im = capa(); d = ImageDraw.Draw(im)
        for (xy, s, t0, pt) in ET:
            k = ez((t - t0) / .35)
            if k <= 0: continue
            n = max(1, int(len(s) * min(1, (t - t0) / .45)))
            texto(im, (xy[0], xy[1] - (1 - k) * 14), s[:n], MONT(30), CREMA, k, 'ma', espaciado=5)
            d.line((xy[0], xy[1] + 44, pt[0], pt[1]), fill=(*NARANJA, int(200 * k)), width=2)
            d.ellipse((pt[0] - 6, pt[1] - 6, pt[0] + 6, pt[1] + 6), fill=(*NARANJA, int(240 * k)))
        res.append(mezclar(x, im, M))
    escribir(res, out)

def sofa2(f, modelo, out):
    """AD03 (maqueta de enero): encuadre cerrado; la burbuja «Solicitud enviada» cuelga del móvil y lo sigue."""
    fr, fps = leer(f, 0.2, 4.9); res = []; prev = None
    pts = np.array([[[232 + dx, 660 + dy]] for dx in (-45, 0, 45) for dy in (-40, 0, 40)], np.float32); cen = pts.mean(axis=0).ravel()
    for i, x in enumerate(fr):
        t = i / fps
        if prev is not None:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY), cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), pts, None, winSize=(25, 25), maxLevel=3)
            ok = st.ravel() == 1
            if ok.sum() >= 3: pts = p1; cen = cen * .5 + np.median(p1[ok], axis=0).ravel() * .5
        prev = x; px, py = float(cen[0]), float(cen[1]) - 70
        im = capa(); d = ImageDraw.Draw(im); k = ez((t - .5) / .3)
        if k > 0:
            s = 'Solicitud enviada'; fn = MONT(34); w = d.textlength(s, font=fn); bx = max(28, px - 150); by = 150 + (1 - k) * 20
            d.line((bx + 60, by + 66, px, py), fill=(37, 211, 102, int(230 * k)), width=4)
            d.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(37, 211, 102, int(255 * k)))
            d.rounded_rectangle((bx, by, bx + w + 48, by + 70), 22, fill=(37, 211, 102, int(245 * k))); texto(im, (bx + 24, by + 35), s, fn, NEGRO, k, 'lm', sombra=False)
        res.append(mezclar(x, im))
    escribir(res, out)

if __name__ == '__main__':
    {'ring': ring, 'coche': coche, 'sofa': sofa, 'coche2': coche2, 'sofa2': sofa2}[sys.argv[1]](*sys.argv[2:5])
