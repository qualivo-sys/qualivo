#!/usr/bin/env python3
"""Cliniwin → GHL (Marín). Lee los Excel que exporta Cliniwin (Listados → Citas pendientes y Presupuestos)
y actualiza en GHL SOLO a los contactos que ya existen (los que vinieron de anuncios). Nunca crea contactos,
nunca borra, nunca toca la subcuenta de Qualivo.

  python3 cliniwin-a-ghl.py --sede torrent --citas citas.xlsx --presupuestos ppto.xlsx            # vista previa
  python3 cliniwin-a-ghl.py --sede torrent --citas citas.xlsx --presupuestos ppto.xlsx --aplicar  # escribe
  python3 cliniwin-a-ghl.py --sede torrent --citas c.xlsx --presupuestos p.xlsx --contactos demo.json  # sin red

Token e ID de la subcuenta: variables que se pasan con --env-token / --env-location
(por defecto DENTALMARIN_GHL_API_KEY / DENTALMARIN_GHL_LOCATION_ID).

Minimización (Anexo I): de cada fila solo se usan Código, teléfonos, fecha de cita, fecha/importe/estado del
presupuesto. Nombre, fecha de nacimiento, motivo, anotaciones, doctor y título se descartan al leer y no se
imprimen ni se guardan. El script no escribe ningún archivo. Borra tú los Excel al terminar.

Qué escribe en GHL (por contacto encontrado):
  · cita        → id_clinic, fecha_cita, sede · etiqueta cita-confirmada
  · presupuesto → importe_presupuesto, fecha_presupuesto, estado_presupuesto · etiqueta presupuesto-pendiente
  · aceptado    → estado_presupuesto = Aceptado · etiqueta aceptado
Las etiquetas disparan los workflows que mueven la oportunidad de etapa (chrome-workflows.md, 4.7 y 4.8).
Cruce: teléfono (de citas) → contacto de GHL; Código de Cliniwin → id_clinic → presupuestos.
"""
import argparse, datetime, json, os, re, sys, time, urllib.request, urllib.error

API = 'https://services.leadconnectorhq.com'
QUALIVO = 'bHGMuZEGUESZmVoNv9HT'


def norm_tel(v):
    d = re.sub(r'\D', '', str(v or ''))
    if d.startswith('0034'): d = d[4:]
    if d.startswith('34') and len(d) == 11: d = d[2:]
    return d if len(d) == 9 and d[0] in '6789' else None


def fecha(v):
    if isinstance(v, (datetime.datetime, datetime.date)): return v.strftime('%Y-%m-%d')
    m = re.match(r'(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})', str(v or '').strip())
    if not m: return None
    d, mo, y = m.groups(); y = ('20' + y) if len(y) == 2 else y
    return f'{y}-{int(mo):02d}-{int(d):02d}'


def hora(v, aparte=None):
    """Hora de la cita: de una columna «Hora» o de la propia fecha («18/12/2026 11:00» o un datetime)."""
    for x in (aparte, v):
        if isinstance(x, datetime.datetime) and (x.hour or x.minute): return x.strftime('%H:%M')
        if isinstance(x, datetime.time): return x.strftime('%H:%M')
        m = re.search(r'(\d{1,2})[:.h](\d{2})', str(x or ''))
        if m and int(m.group(1)) < 24: return f'{int(m.group(1)):02d}:{m.group(2)}'
    return None


def importe(v):
    if isinstance(v, (int, float)): return round(float(v), 2)
    s = re.sub(r'[^\d,.-]', '', str(v or ''))
    if not s: return None
    if ',' in s: s = s.replace('.', '').replace(',', '.')
    try: return round(float(s), 2)
    except ValueError: return None


def si(v):
    return str(v or '').strip().lower() in ('sí', 'si', 's', 'x', '1', 'true', 'aceptado', 'yes')


OPCIONALES = {'Hora', 'Móvil', 'Teléfono', 'Fecha Aceptado'}


def leer(ruta, quiero):
    """Devuelve filas como dict SOLO con las columnas de `quiero` (resto descartado al leer)."""
    filas = []
    if ruta.lower().endswith('.csv'):
        import csv
        with open(ruta, newline='', encoding='utf-8-sig') as f:
            sep = ';' if f.readline().count(';') > 0 else ','; f.seek(0)
            raw = list(csv.reader(f, delimiter=sep))
    else:
        import openpyxl
        ws = openpyxl.load_workbook(ruta, read_only=True, data_only=True).active
        raw = [list(r) for r in ws.iter_rows(values_only=True)]
    cab = next((i for i, r in enumerate(raw) if any(str(c or '').strip().lower() == 'código' for c in r)), None)
    if cab is None: sys.exit(f'{ruta}: no encuentro la fila de cabecera (con «Código»).')
    nombres = [str(c or '').strip().lower() for c in raw[cab]]
    idx = {k: nombres.index(k.lower()) for k in quiero if k.lower() in nombres}
    falta = [k for k in quiero if k not in idx and k not in OPCIONALES]
    if falta: print(f'  aviso: {os.path.basename(ruta)} sin columnas {falta}')
    for r in raw[cab + 1:]:
        if not any(c not in (None, '') for c in r): continue
        filas.append({k: (r[i] if i < len(r) else None) for k, i in idx.items()})
    return filas


def ghl(token, metodo, ruta, cuerpo=None):
    for i in range(4):
        req = urllib.request.Request(API + ruta, method=metodo, data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
                                     headers={'Authorization': 'Bearer ' + token, 'Version': '2021-07-28',
                                              'Accept': 'application/json', 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=30) as r: return json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500: time.sleep(2 * (i + 1)); continue
            raise SystemExit(f'GHL {metodo} {ruta}: {e.code} {e.read()[:300]!r}')
    raise SystemExit(f'GHL {metodo} {ruta}: sin respuesta tras 4 intentos')


def contactos_ghl(token, loc):
    """Todos los contactos de la subcuenta (id, teléfono, tags, customFields)."""
    out, page = [], 1
    while True:
        r = ghl(token, 'POST', '/contacts/search', {'locationId': loc, 'pageLimit': 100, 'page': page})
        lote = r.get('contacts', [])
        out += lote
        if len(lote) < 100: return out
        page += 1


ETAPA_CITA = 'cita agendada'


def mover_a_cita(token, loc, cid):
    """Pasa el trato del contacto a «Cita agendada» si está antes (Petición nueva o Contactado). Nunca lo mueve hacia atrás."""
    pipes = ghl(token, 'GET', f'/opportunities/pipelines?locationId={loc}').get('pipelines', [])
    pipe = next((p for p in pipes if p.get('name', '').startswith('Marín')), pipes[0] if pipes else None)
    if not pipe: print(f'  aviso: sin embudo en la subcuenta; el contacto {cid} no se mueve'); return
    orden = [st['id'] for st in pipe['stages']]
    destino = next((st['id'] for st in pipe['stages'] if st['name'].strip().lower() == ETAPA_CITA), None)
    if not destino: print('  aviso: el embudo no tiene la etapa «Cita agendada»'); return
    ops = ghl(token, 'GET', f'/opportunities/search?location_id={loc}&pipeline_id={pipe["id"]}&contact_id={cid}&status=open').get('opportunities', [])
    for o in ops:
        if o.get('pipelineStageId') in orden and orden.index(o['pipelineStageId']) < orden.index(destino):
            ghl(token, 'PUT', f'/opportunities/{o["id"]}', {'pipelineStageId': destino})
            print(f'  trato {o["id"]} → Cita agendada')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sede', required=True, choices=['patraix', 'torrent'])
    ap.add_argument('--citas'); ap.add_argument('--presupuestos')
    ap.add_argument('--aplicar', action='store_true')
    ap.add_argument('--todos', action='store_true', help='cruzar con todos los contactos, no solo los que vienen de anuncios (origen-meta)')
    ap.add_argument('--env-location-torrent', default='DENTALMARIN_TORRENT_GHL_LOCATION_ID')
    ap.add_argument('--contactos', help='JSON de contactos de prueba (sin red)')
    ap.add_argument('--env-token', default='DENTALMARIN_GHL_API_KEY')
    ap.add_argument('--env-location', default='DENTALMARIN_GHL_LOCATION_ID')
    a = ap.parse_args()
    if not (a.citas or a.presupuestos): sys.exit('Falta --citas y/o --presupuestos')

    citas = leer(a.citas, ['Fecha', 'Hora', 'Código', 'Teléfono', 'Móvil']) if a.citas else []
    pptos = leer(a.presupuestos, ['Fecha', 'Código', 'Total', 'Aceptado', 'Fecha Aceptado']) if a.presupuestos else []
    print(f'Leídas {len(citas)} citas y {len(pptos)} presupuestos (sede {a.sede}).')

    if a.contactos:
        token = loc = None
        contactos = json.load(open(a.contactos))
        if a.aplicar: sys.exit('--aplicar no se puede usar con --contactos (son de prueba).')
    else:
        token, loc = os.environ.get(a.env_token), os.environ.get(a.env_location)
        if not token or not loc: sys.exit(f'Faltan {a.env_token} / {a.env_location}.')
        if loc == QUALIVO: sys.exit('Esa es la subcuenta de Qualivo: no se toca.')
        campos = {c['fieldKey'].split('.')[-1]: c['id'] for c in ghl(token, 'GET', f'/locations/{loc}/customFields').get('customFields', [])}
        contactos = contactos_ghl(token, loc)
    if a.contactos:
        campos = {k: k for k in ['id_clinic', 'fecha_cita', 'hora_cita', 'sede', 'importe_presupuesto', 'fecha_presupuesto', 'estado_presupuesto']}
    inv = {v: k for k, v in campos.items()}

    if not a.todos:  # Solo leads de anuncios: el resto son pacientes de la clínica y no se tocan
        contactos = [c for c in contactos if 'origen-meta' in [str(t).lower() for t in (c.get('tags') or [])]]
    actual = {}  # contacto → {campo: valor actual} para no repetir cambios
    for c in contactos:
        actual[c['id']] = {inv.get(f.get('id')): str(f.get('value') or '') for f in (c.get('customFields') or []) if inv.get(f.get('id'))}
    por_tel, por_cod = {}, {}
    for c in contactos:
        t = norm_tel(c.get('phone'))
        if t: por_tel[t] = c
        for f in c.get('customFields') or []:
            if inv.get(f.get('id')) == 'id_clinic' and f.get('value'): por_cod[str(f['value']).strip()] = c

    cambios = {}  # contact id → {'campos': {...}, 'tags': set()}
    def poner(c, campos_, tags):
        x = cambios.setdefault(c['id'], {'campos': {}, 'tags': set()})
        x['campos'].update(campos_); x['tags'].update(tags)

    sin = 0
    citas_nuevas = set()
    for r in citas:
        cod = str(r.get('Código') or '').strip()
        c = next((por_tel[t] for t in (norm_tel(r.get('Móvil')), norm_tel(r.get('Teléfono'))) if t and t in por_tel), None)
        if not c: sin += 1; continue
        if cod: por_cod[cod] = c
        fc, hc = fecha(r.get('Fecha')), hora(r.get('Fecha'), r.get('Hora'))
        ya = actual.get(c['id'], {})
        if fc and ya.get('fecha_cita', '').startswith(fc) and (not hc or ya.get('hora_cita') == hc): continue  # ya estaba
        poner(c, {'id_clinic': cod, 'fecha_cita': fc, 'hora_cita': hc, 'sede': a.sede.capitalize()}, {'cita-confirmada', 'cita-cliniwin'})
        citas_nuevas.add(c['id'])
    print(f'Citas: {len(citas) - sin} cruzan con un contacto de GHL · {sin} no (pacientes que no vienen de anuncios).')

    sinp = 0
    for r in pptos:
        c = por_cod.get(str(r.get('Código') or '').strip())
        if not c: sinp += 1; continue
        ok = si(r.get('Aceptado'))
        poner(c, {'importe_presupuesto': importe(r.get('Total')), 'fecha_presupuesto': fecha(r.get('Fecha')),
                  'estado_presupuesto': 'Aceptado' if ok else 'Pendiente'},
              {'aceptado'} if ok else {'presupuesto-pendiente'})
    print(f'Presupuestos: {len(pptos) - sinp} cruzan · {sinp} no.')

    for cid, x in cambios.items():
        cf = [{'id': campos[k], 'field_value': v} for k, v in x['campos'].items() if v not in (None, '') and k in campos]
        # Sin nombres ni teléfonos en pantalla: solo el id del contacto de GHL.
        print(('+ ' if a.aplicar else '· haría: ') + f'contacto {cid}: ' + ', '.join(f'{k}={v}' for k, v in x['campos'].items() if v not in (None, ''))
              + ' · etiquetas ' + ','.join(sorted(x['tags'])))
        if a.aplicar:
            if cf: ghl(token, 'PUT', f'/contacts/{cid}', {'customFields': cf})
            ghl(token, 'POST', f'/contacts/{cid}/tags', {'tags': sorted(x['tags'])})
            if cid in citas_nuevas: mover_a_cita(token, loc, cid)
    print(f'{len(cambios)} contactos {"actualizados" if a.aplicar else "a actualizar (vista previa, no se ha escrito nada)"}.')


if __name__ == '__main__':
    main()
