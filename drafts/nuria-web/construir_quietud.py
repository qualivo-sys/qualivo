# Construye quietud.html (nuriaroure.com/quietud) con el diseño de la portada: mismo menú, barra del test, colores, letras y pie.
# Textos de la versión del 27-nov (sin fecha de inicio ni testimonios). Para pegar en un widget HTML de Elementor («Lienzo de Elementor»).
import re, os, importlib.util as iu
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'construir.py'), encoding='utf-8').read()
w = open(os.path.join(D, 'home-widget-original.html'), encoding='utf-8').read()
FUENTES = re.search(r"FUENTES = '(.*?)\\n'", src).group(1) + '\n'
extra = re.search(r'^extra = """(.*?)"""', src, re.S | re.M).group(1)
estilo = w[:w.find('</style>') + 8]
cuerpo = w[w.find('</style>') + 8:]
arriba = cuerpo[cuerpo.find('<div class="nr">'):cuerpo.find('<section class="hero">')]
pie = cuerpo[cuerpo.find('<footer class="foot">'):cuerpo.find('</footer>') + 9]
s1 = cuerpo.find('<script>\n  // Menú en móvil')
scripts = cuerpo[s1:cuerpo.find('</script>', s1) + 9]
sp = iu.spec_from_file_location('cab', os.path.join(D, 'construir_cabecera.py')); cab = iu.module_from_spec(sp); sp.loader.exec_module(cab)
arriba = re.sub(r'<ul class="nav-links" id="nrMenu">.*?</ul>', cab.menu_html(), arriba, flags=re.S)
def sin_lazy(h): return re.sub(r'src="data:image/svg\+xml[^"]*"([^>]*?)data-src="([^"]+)"', r'src="\2"\1', h).replace(' perfmatters-lazy', '')

FL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
PAGO = 'https://dranuriaroure.thrivecart.com/quietud/'

css = """<style>
  .qt-top{background:var(--navy-deep);border-bottom:1px solid rgba(255,255,255,.08)}
  .qt-top .wrap{display:flex;align-items:center;justify-content:space-between;height:72px}
  .qt-marca{font-family:'Oswald',sans-serif;font-weight:500;font-size:22px;letter-spacing:.04em;color:#fff;text-decoration:none}
  .qt-marca span{color:var(--coral)}
  .qt-top-btn{height:42px;font-size:13.5px;padding:0 18px;box-shadow:none}
  .qt-hero{padding:80px 0 90px;background:linear-gradient(160deg,#1F2840 0%,#283249 60%,#2d3a55 100%);color:#fff;position:relative;overflow:hidden}
  .qt-hero::before{content:"";position:absolute;top:-160px;right:-120px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,187,50,.18),rgba(255,187,50,0) 65%);pointer-events:none}
  .qt-hero .eyebrow{color:var(--coral)}
  .qt-hero h1{color:#fff!important}
  .qt-hero h1 em{color:var(--coral)!important}
  .qt-hero .lead{color:rgba(255,255,255,.8)!important}
  .qt-hero .nota{color:rgba(255,255,255,.6)!important}
  .qt-hero .qt-badge{background:var(--coral);color:var(--navy)}
  .qt-hero .qt-badge b{color:var(--navy)}
  .qt-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center;max-width:1180px;margin:0 auto}
  .qt-hero h1{font-family:'Oswald',sans-serif;font-weight:600;font-size:clamp(38px,5.5vw,64px);line-height:1.04;color:var(--navy);margin:0 0 20px;letter-spacing:-.008em;text-wrap:balance}
  .qt-hero h1 em{font-style:normal;color:var(--coral-dark)}
  .qt-hero .lead{font-size:19px;color:var(--muted);max-width:540px;margin:0 0 28px}
  .qt-hero .nota{font-size:14px;color:var(--muted);margin:16px 0 0}
  .qt-foto{position:relative;max-width:440px;justify-self:center;width:100%}
  .qt-foto img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:top;border-radius:22px;box-shadow:0 40px 70px -35px rgba(40,50,73,.45)}
  .qt-badge{position:absolute;left:-18px;bottom:28px;background:var(--navy);color:#fff;border-radius:14px;padding:16px 20px;box-shadow:0 20px 40px -18px rgba(31,40,64,.6)}
  .qt-badge b{display:block;font-family:'Oswald',sans-serif;font-weight:600;font-size:30px;color:var(--coral);line-height:1}
  .qt-badge span{font-size:13.5px;opacity:.85}
  .qt-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;max-width:1140px;margin:0 auto}
  .qt-num{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:900px;margin:0 auto 28px}
  .qt-num div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:24px;text-align:center}
  .qt-num b{display:block;font-family:'Oswald',sans-serif;font-weight:600;font-size:46px;line-height:1;color:var(--coral-dark);margin-bottom:6px}
  .qt-num span{color:var(--muted);font-size:15px}
  .qt-chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:0 auto 26px;max-width:900px}
  .qt-chips span{background:#fff;border:1px solid var(--line);border-radius:999px;padding:9px 16px;font-size:14.5px;font-weight:600;color:var(--navy)}
  .qt-ritmo{max-width:760px;margin:0 auto;text-align:center;color:var(--muted);font-size:17px}
  .qt-lista{list-style:none;padding:0;margin:0 auto;max-width:860px;display:grid;grid-template-columns:1fr 1fr;gap:12px 28px}
  .qt-lista li{display:flex;gap:14px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px;font-size:16.5px;font-weight:500}
  .qt-lista li i{flex:0 0 30px;height:30px;border-radius:50%;background:var(--coral);color:var(--navy);font-style:normal;font-family:'Oswald',sans-serif;font-weight:600;display:flex;align-items:center;justify-content:center;font-size:15px}
  .qt-center{text-align:center;margin-top:36px}
  .qt-oscura{background:var(--navy);color:#fff}
  .qt-oscura .h2,.qt-oscura h2{color:#fff}
  .qt-oscura .h2 em{color:var(--coral)}
  .qt-oscura .eyebrow{color:var(--coral)}
  .qt-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:900px;margin:0 auto}
  .qt-pills div{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);border-radius:14px;padding:22px;text-align:center;font-weight:600;font-size:16.5px}
  .qt-res{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;max-width:900px;margin:40px auto 0}
  .qt-res div{background:var(--navy);color:#fff;border-radius:14px;padding:24px;text-align:center}
  .qt-res b{display:block;font-family:'Oswald',sans-serif;font-weight:600;font-size:42px;line-height:1;color:var(--coral);margin-bottom:8px}
  .qt-res span{font-size:14.5px;opacity:.85}
  .qt-fijo{position:fixed;left:0;right:0;bottom:0;z-index:60;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:rgba(254,250,243,.96);border-top:1px solid var(--line);transform:translateY(110%);transition:transform .25s;display:none}
  .qt-fijo.on{transform:none}
  .qt-fijo .btn{width:100%;justify-content:center}
  @media (max-width:880px){
    .qt-top .wrap{height:60px}.qt-marca{font-size:18px}.qt-top-btn{display:none}
    .qt-hero{padding:40px 0 50px}
    .qt-grid{grid-template-columns:1fr;gap:34px}
    .qt-foto{max-width:420px;margin:0 auto}.qt-badge{left:12px;bottom:14px}
    .qt-cards{grid-template-columns:1fr 1fr}
    .qt-num,.qt-pills,.qt-res{grid-template-columns:1fr}
    .qt-num b{font-size:40px}
    .qt-lista{grid-template-columns:1fr}
    .qt-fijo{display:block}
    .qt-hero .btn,.qt-center .btn{width:100%;justify-content:center}
  }
</style>
"""

lista = lambda items, marca=None: '\n'.join('        <li><i>' + (marca or str(i + 1)) + '</i><span>' + t + '</span></li>' for i, t in enumerate(items))
tarjeta = lambda t, d: '        <div class="sm-card"><b>' + t + '</b><span>' + d + '</span></div>'

contenido = f"""
  <section class="qt-hero">
    <div class="wrap qt-grid">
      <div>
        <span class="eyebrow">Para alumnas de Nuria Roure</span>
        <h1>Recupera tu <em>quietud mental</em></h1>
        <p class="lead">Deja atrás la rumiación y la ansiedad y cambia la forma en la que te relacionas con tu mente.</p>
        <a class="btn btn-lg" href="{PAGO}">Quiero Quietud {FL}</a>
        <p class="nota">Puedes empezar cualquier mes · 6 meses de acompañamiento</p>
      </div>
      <div class="qt-foto">
        <img width="640" height="853" src="https://nuriaroure.com/wp-content/uploads/2026/05/nuria-portrait-suit.webp" alt="Dra. Nuria Roure">
        <div class="qt-badge"><b>6 meses</b><span>de acompañamiento contigo</span></div>
      </div>
    </div>
  </section>

  <section class="sm-sec alt">
    <div class="wrap">
      <div class="sm-head">
        <span class="eyebrow">Qué es Quietud</span>
        <h2 class="h2">No es un curso ni una terapia puntual: es un <em>acompañamiento de 6 meses</em></h2>
        <p>Para vivir con más calma mental sin dejar de hacer tu vida. Para personas que quieren dejar de sobrepensar, de exigirse tanto y de no disfrutar del presente, y tratarse con más amabilidad.</p>
      </div>
      <div class="qt-cards">
{tarjeta('Encuentros en directo', 'Una sesión online cada mes, con un tema profundo.')}
{tarjeta('Prácticas guiadas', 'Ejercicios y meditaciones para cada semana.')}
{tarjeta('Acompañamiento', 'Entre sesiones, en el grupo privado.')}
{tarjeta('Un entorno que sostiene', 'Para que el cambio se mantenga en el tiempo.')}
      </div>
    </div>
  </section>

  <section class="sm-sec">
    <div class="wrap">
      <div class="sm-head">
        <span class="eyebrow">Cómo es el programa</span>
        <h2 class="h2">Del ruido mental a la <em>calma interior</em></h2>
      </div>
      <div class="qt-num">
        <div><b>6</b><span>meses desde tu inscripción</span></div>
        <div><b>6</b><span>sesiones mensuales online</span></div>
        <div><b>1</b><span>grupo privado de Telegram</span></div>
      </div>
      <div class="qt-chips"><span>Grabaciones de las sesiones</span><span>Ejercicios prácticos</span><span>Meditaciones</span><span>Entras cualquier mes</span></div>
      <p class="qt-ritmo">Cada sesión abre un tema profundo (calma mental, miedos, autoexigencia, autoestima, límites…) y el tiempo entre encuentros sirve para llevarlo a tu vida diaria, con acompañamiento. Un ritmo pensado para integrar, no para acumular información.</p>
    </div>
  </section>

  <section class="sm-sec alt">
    <div class="wrap">
      <div class="sm-head">
        <span class="eyebrow">Qué se trabaja</span>
        <h2 class="h2">No se trata de cambiar quién eres, sino de <em>dejar de vivir en lucha contigo</em></h2>
      </div>
      <ol class="qt-lista">
{lista(['Reducir la rumiación mental', 'Calmar la mente sin luchar contra ella', 'Gestionar miedos, dudas e inseguridades', 'Soltar la autoexigencia y el perfeccionismo', 'Fortalecer la autoestima desde el ser', 'Poner y ponerte límites más saludables', 'Integrar la calma en la vida cotidiana, sin dejar de hacer'])}
      </ol>
      <div class="qt-center"><a class="btn btn-lg" href="{PAGO}">Quiero Quietud {FL}</a></div>
    </div>
  </section>

  <section class="sm-sec qt-oscura">
    <div class="wrap">
      <div class="sm-head">
        <span class="eyebrow">Grupo privado de Telegram</span>
        <h2 class="h2">Un espacio <em>cuidado y respetuoso</em> durante todo el programa</h2>
      </div>
      <div class="qt-pills"><div>Compartir, si te apetece</div><div>Sentirte acompañada</div><div>Normalizar lo que te pasa</div></div>
    </div>
  </section>

  <section class="sm-sec">
    <div class="wrap">
      <div class="sm-head">
        <span class="eyebrow">Es para ti si…</span>
        <h2 class="h2">Quieres cambiar cómo te relacionas con <em>tu mente y contigo misma</em></h2>
      </div>
      <ul class="qt-lista">
{lista(['Sientes la mente muy activa y cansada', 'Te exiges mucho y te cuesta parar', 'Quieres vivir con más calma sin dejar de hacer', 'Sabes que el acompañamiento marca la diferencia', 'Buscas un proceso profundo, pero amable'], '✓')}
      </ul>
      <div class="qt-res">
        <div><b>70 %</b><span>de las personas renuevan</span></div>
        <div><b>100 %</b><span>lo recomendaría</span></div>
        <div><b>95 %</b><span>dice que las técnicas son fáciles de aplicar en su día a día</span></div>
      </div>
    </div>
  </section>

  <section class="sm-sec alt">
    <div class="wrap">
      <p class="sm-quote">«Mi presencia en el grupo es constante y cercana: acompaño como psicóloga, oriento y <em>sostengo el proceso contigo</em> durante los 6 meses.»</p>
      <p style="text-align:center;margin:-20px 0 0;font-weight:600;color:var(--muted)">— Dra. Nuria Roure</p>
    </div>
  </section>

  <section class="sm-cta">
    <div class="wrap">
      <span class="eyebrow">Quietud</span>
      <h2 class="h2">Aprende a tratarte mejor y a vivir con <em>más calma interior</em></h2>
      <p>Puedes empezar cualquier mes. Tus 6 meses cuentan desde tu inscripción.</p>
      <div class="btns"><a class="btn btn-lg" href="{PAGO}">Quiero Quietud {FL}</a></div>
    </div>
  </section>
  <div class="qt-fijo" id="qtFijo"><a class="btn" href="{PAGO}">Quiero Quietud {FL}</a></div>
"""

cabeza = f"""  <header class="qt-top"><div class="wrap">
    <a class="qt-marca" href="https://nuriaroure.com/">Nuria Roure <span>· Quietud</span></a>
    <a class="btn qt-top-btn" href="{PAGO}">Quiero Quietud {FL}</a>
  </div></header>
"""
fijo = """<script>
(function(){var f=document.getElementById('qtFijo'),h=document.querySelector('.qt-hero');if(!f||!h||!('IntersectionObserver' in window))return;
new IntersectionObserver(function(e){f.classList.toggle('on',!e[0].isIntersecting)},{threshold:0}).observe(h);})();
</script>
"""
h = ('<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8" />\n<title>Quietud · Dra. Nuria Roure</title>\n'
     '<meta name="description" content="Quietud: 6 meses de acompañamiento con la Dra. Nuria Roure para calmar la mente, soltar la autoexigencia y vivir con más calma.">\n'
     '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + FUENTES + estilo + extra + css + '</head>\n<body>\n\n'
     + '<div class="nr">\n' + cabeza + contenido + '  ' + pie + '\n</div>\n' + fijo + '</body>\n</html>\n')
open(os.path.join(D, 'quietud.html'), 'w', encoding='utf-8').write(sin_lazy(h))
print('ok quietud', len(h))
