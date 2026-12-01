CIRC='''<svg class="c" viewBox="0 0 200 200"><path d="M100 18 C150 14 186 52 184 100 C182 152 142 186 96 184 C46 182 14 144 18 96 C22 50 58 22 108 20" fill="none" stroke="#E8590C" stroke-width="10" stroke-linecap="round"/></svg>'''
def page(W,H,id):
    big=H>1500
    days=''.join(f'<span class="{"x" if n<19 else ""} {"on" if n==19 else ""}">{n}{CIRC if n==19 else ""}</span>' for n in range(1,32))
    return f'''<div class="s" id="{id}" style="width:{W}px;height:{H}px;padding:{'330px 90px 380px' if big else '80px 90px 70px'};--z:1">
<div class="k">QUALIVO · CAPTACIÓN PARA ESCUELAS</div>
<h1>YA TIENES FECHA.<br><em>¿Y ALUMNOS?</em></h1>
<div class="cal"><div class="rings">{'<i></i>'*9}</div><div class="top">INICIO DEL CURSO</div><div class="wd"><b>L</b><b>M</b><b>X</b><b>J</b><b>V</b><b>S</b><b>D</b></div><div class="g"><span></span><span></span>{days}</div>
</div>
<p>Tienes el programa, los profesores y el día de inicio. Ahora necesitas alumnos.</p>
<div class="ft"><span>Captación y ventas para escuelas de formación</span><span class="lg">qualivo<i>.</i></span></div></div>'''
css='''@font-face{font-family:A;src:url(Anton.ttf)}@font-face{font-family:M;src:url(Montserrat-600.ttf);font-weight:600}@font-face{font-family:M;src:url(Montserrat-800.ttf);font-weight:800}
*{box-sizing:border-box;margin:0}body{margin:0}.s{background:#F2EEE6;color:#0A0A0B;font-family:M;display:flex;flex-direction:column;position:relative;overflow:hidden}
.k{font-weight:800;font-size:24px;letter-spacing:4px;color:#6b6862}h1{font-family:A;font-weight:400;font-size:calc(134px*var(--z));line-height:1.04;margin-top:22px;white-space:nowrap}h1 em{font-style:normal}
.cal{align-self:center;flex-shrink:0;margin:calc(56px*var(--z)) 0 0;width:600px;zoom:var(--z);background:#fff;border-radius:10px;box-shadow:0 30px 60px rgba(40,30,10,.18),0 4px 10px rgba(40,30,10,.12);transform:rotate(-3deg);padding:0 34px 30px;position:relative}
.rings{display:flex;justify-content:space-between;padding:0 30px;height:34px;margin-top:-14px}.rings i{width:14px;height:44px;border-radius:8px;background:#0A0A0B;display:block}
.top{font-family:A;font-size:40px;letter-spacing:3px;padding:22px 0 14px;border-bottom:4px solid #0A0A0B}
.wd,.g{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}.wd b{font-size:20px;color:#8b877f;padding:14px 0 4px}.g span{position:relative;font-weight:600;font-size:28px;padding:9px 0;color:#0A0A0B}.g span.x{color:#c9c4ba;text-decoration:line-through}.g span.on{font-weight:800}
.c{position:absolute;width:76px;height:76px;left:50%;top:50%;transform:translate(-50%,-50%)}.g span.x{text-decoration:none}
p{font-weight:600;font-size:calc(36px*var(--z));line-height:1.35;margin-top:auto;max-width:880px}
.ft{display:flex;justify-content:space-between;align-items:flex-end;margin-top:34px;font-size:22px;font-weight:600;color:#6b6862}.lg{font-weight:800;font-size:44px;color:#0A0A0B}.lg i{color:#E8590C;font-style:normal}'''
open('e.html','w').write('<meta charset=utf8><style>'+css+'</style>'+page(1080,1350,'a')+page(1080,1920,'b'))
