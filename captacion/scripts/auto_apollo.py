#!/usr/bin/env python3
"""Carga automatica de leads con la API de Apollo (sin el aviso del conector).

Uso: cd $S && SP=$S python3 bin/auto_apollo.py <smartlead_key> [objetivo=100] [max_creditos=250] [--dry]

Flujo:
 1. organizations/search (Espana, 5-50 empleados, con pixel de anuncios) rotando
    familias de palabras clave y paginas; guarda lo visto en apollo_orgs_vistas.json
    para que cada dia salgan empresas nuevas.
 2. Descarta antes de gastar: dominios ya contactados (enviados_reales.json),
    ya revelados y nombres fuera de ICP.
 3. mixed_people/api_search (gratis) sobre esas empresas: 1 decisor por empresa.
 4. people/bulk_match de 10 en 10 (1 credito por match), hasta el tope.
 5. Filtros fijos (verificado, mismo dominio, <=50 empleados, no contactado) y
    carga con carga_senal_v2.py: formacion -> Meta formacion v2, resto -> Google Ads.
La clave de Apollo se lee de $S/.apollo_key; nunca se imprime.
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error

S = os.environ.get("SP") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = open(os.path.join(S, ".apollo_key")).read().strip()
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
# 19-nov: "facebook_custom_audiences" no existe en Apollo (0 resultados) y "facebook_widget" es el botón social, no anuncios.
# El píxel de Meta real es "facebook_pixel".
ADS = ["google_adwords_conversion", "google_ads", "google_remarketing", "facebook_pixel", "linkedin_ads", "bing_ads", "doubleclick_conversion"]
FAMILIAS = [
    ["formacion", "escuela", "academia", "cursos", "master", "e-learning", "training", "oposiciones"],
    ["consultoria", "asesoria", "asesoria fiscal", "gestoria", "financial advisory", "business consulting"],
    ["coaching", "idiomas", "language school", "escuela de negocios", "business school", "formacion para empresas"],
    ["consultoria de recursos humanos", "franquicias", "mentoring", "consultoria estrategica", "marketing training"],
    # 30-nov: Apollo agotado con las 4 familias anteriores. Más servicios de venta consultiva que invierten en anuncios.
    ["reformas integrales", "reformas", "interiorismo", "arquitectura", "diseño de interiores", "cocinas a medida"],
    ["energia solar", "placas solares", "instalaciones fotovoltaicas", "aerotermia", "climatizacion", "eficiencia energetica"],
    ["correduria de seguros", "seguros", "planificacion financiera", "gestion patrimonial", "hipotecas", "intermediacion financiera"],
    ["piscinas", "carpinteria", "cerramientos", "toldos", "ventanas", "domotica"],
    ["organizacion de eventos", "bodas", "viajes a medida", "catering", "team building", "incentivos"],
    ["prevencion de riesgos", "proteccion de datos", "ciberseguridad", "consultoria it", "traducciones", "certificaciones iso"],
]
# Modo --edu (Maikel 19-nov: «atacar a todas las escuelas de formación online de España»):
# solo formación/educación, todo a Meta formación v2, más páginas por búsqueda.
EDU = [
    ["formacion online", "cursos online", "e-learning", "elearning", "online education", "online courses", "educacion online", "formacion a distancia"],
    ["academia online", "escuela online", "master online", "postgrado", "formacion profesional", "fp online", "certificaciones", "titulos propios"],
    ["oposiciones", "preparacion oposiciones", "academia de oposiciones", "idiomas online", "ingles online", "clases online", "academia de idiomas"],
    ["formacion para empresas", "formacion bonificada", "fundae", "formacion continua", "escuela de negocios", "business school", "formacion tecnica"],
    ["escuela de diseño", "bootcamp", "escuela de marketing", "escuela de fotografia", "escuela de cocina", "escuela de musica", "escuela de danza", "escuela de yoga"],
    ["academia", "escuela", "formacion", "training", "education", "cursos", "masters", "educacion"],
]
ONLINE = re.compile(r"online|e-?learning|virtual|a distancia|distance learning|campus|digital|remot|elearning|cursos en linea|formacion en linea", re.I)


def es_online(nombre, dom, industria, claves=""):
    """Escuela de formación ONLINE (Maikel 25-nov). Academias presenciales fuera salvo que Apollo las marque e-learning."""
    elearn = re.search(r"e-learning|elearning", industria or "", re.I)
    if re.search(r"academ", f"{nombre} {dom}", re.I) and not elearn:
        return False
    # las palabras clave de Apollo son demasiado laxas (salían drones, coaches, cátedras): solo sector o nombre/dominio
    if re.search(r"universi|catedra|cátedra|drone|coach", f"{nombre} {dom}", re.I):
        return False
    # 26-nov: «Psicología Online» (mental health care) y una agencia de Kit Digital pasaron por llevar «online/digital» en el nombre.
    # Si Apollo da un sector y no es educativo, fuera.
    if industria and not re.search(r"education|e-learning|elearning|training|higher|educaci|formaci", industria, re.I):
        return False
    return bool(elearn or ONLINE.search(f"{nombre} {dom}"))


NO_ICP = re.compile(r"abogad|legal|law|asociaci|federaci|gremi|fundaci|colegio|universidad|universitat|ayuntamiento|camara|"
                    r"agencia|marketing digital|software|seleccion|recruit|staffing|talent|empleo|inmobiliaria|clinica|dental|university|autoescuela", re.I)


def api(path, body):
    req = urllib.request.Request("https://api.apollo.io/api/v1/" + path, data=json.dumps(body).encode(),
                                 headers={"X-Api-Key": KEY, "Content-Type": "application/json", "User-Agent": UA})
    for i in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=90))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(20 * (i + 1)); continue
            raise SystemExit(f"Apollo {path} -> HTTP {e.code}: {e.read()[:200]!r}")
    raise SystemExit("Apollo: demasiados 429")


def load(name, default):
    p = os.path.join(S, name)
    return json.load(open(p)) if os.path.exists(p) else default


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sl_key = args[0]
    objetivo = int(args[1]) if len(args) > 1 else 100
    max_cred = int(args[2]) if len(args) > 2 else 250
    dry = "--dry" in sys.argv
    edu = "--edu" in sys.argv
    global FAMILIAS, NO_ICP
    pref, npag, mult = ("e", 10, 6) if edu else ("", 3, 3)
    # --micro (Maikel 25-nov «avanza con todo»): academias de 1-4 personas con anuncios. Va con --edu.
    micro = "--micro" in sys.argv
    rangos = ["1,4"] if micro else ["5,10", "11,50"]
    if micro:
        pref = "m"
    # --presencial (Maikel 11-dic «Sí, amplíalo»): academias presenciales de más de 15 personas con anuncios. Va con --edu.
    pres = "--presencial" in sys.argv
    if pres:
        pref, rangos, mult = "p", ["11,20", "21,50", "51,200"], 8
    # 16-dic (Maikel: «cualquier recarga de leads, hazla automáticamente»): academias presenciales pequeñas (6-15)
    pres_min = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--pres-min=")), "16"))
    if pres and pres_min < 11:
        pref, rangos = "q", ["5,10", "11,20"]
    # --grande (16-dic): servicios de venta consultiva de 51-200 personas → Google Ads
    grande = "--grande" in sys.argv
    if grande:
        pref, rangos = "g", ["51,200"]
    # --sinads (17-dic, idea de Maikel): formación SIN píxel de anuncios, con CRM, 11-200 personas → campaña 4864156.
    # Va con --edu --presencial (reutiliza los filtros de presencial: sector de formación y exclusiones).
    sinads = "--sinads" in sys.argv
    if sinads:
        pref, rangos, pres_min = "s", ["11,20", "21,50", "51,200"], 11
    TECH = ["hubspot", "salesforce", "zoho_crm", "pipedrive", "clientify", "activecampaign", "odoo"] if sinads else ADS
    # --sincrm (18-dic): el universo con CRM se agotó en 2 días; sin filtro de tecnología (sigue exigiendo sector formación y 11-200)
    if sinads and "--sincrm" in sys.argv:
        TECH, pref = None, "t"
    FUERA_P = re.compile(r"autoescuela|auto escuela|guarder|infantil|escuela infantil|colegio|universidad|universitat|gimnasio|gym|"
                         r"crossfit|dental|clinica|danza|baile|musica|conservatori|surf|equitaci|golf|tenis|padel|natacion|nataci|"
                         # 11-dic, revisión a mano de la primera tanda: cámaras, fondos públicos, editoriales y colegios fuera
                         r"c[aá]mara|fondo|publicaci|editorial|cuadernos|british school|international school|agraria|centro integrado|"
                         r"energ|diversidad|col[·.]?legi|salesian|fundaci|menjador|comedor|american school|british|college|fab ?lab|erasmus|desarrollo econ|servicios p[uú]blicos|silicosis|centro educativo", re.I)
    if edu:
        FAMILIAS = EDU
        NO_ICP = re.compile(NO_ICP.pattern.replace("|empleo", ""), re.I)

    env = set(json.load(open(os.path.join(S, "enviados_reales.json")))["correos"])
    env_dom = {e.split("@")[1] for e in env if "@" in e}
    estado = load("apollo_orgs_vistas.json", {"vistas": [], "pagina": {}})
    vistas = set(estado["vistas"])
    vistas_p = set(estado.get("vistas_p", []))
    cred = 0
    import glob
    rev_dom = set()
    for g in glob.glob(os.path.join(S, "*revelados*.json")):
        try:
            for x in json.load(open(g)):
                d = (x.get("dom") or (x.get("email") or "@").split("@")[1] or "").lower()
                if d: rev_dom.add(d)
        except Exception:
            pass

    # 1-2. empresas nuevas
    orgs = {}
    # --dominios=FICHERO (26-nov): lista JSON de dominios ya revisados a mano (o la de Growth). Se salta la búsqueda de empresas.
    dlist = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--dominios=")), None)
    if dlist:
        for d in json.load(open(os.path.join(S, dlist))):
            d = (d if isinstance(d, str) else d["dom"]).lower()
            if d not in env_dom: orgs[d] = d
        print(f"dominios de la lista {dlist}: {len(orgs)}")
    # Modo --edu: primero el ranking por volumen probable de leads (bin/universo_edu.py), de arriba abajo.
    rank_p = os.path.join(S, "edu_universo.json")
    if edu and not micro and not pres and not dlist and os.path.exists(rank_p):
        minp = int(os.environ.get("EDU_MIN_PUNTOS", "3"))
        # Del ranking no se descarta por "vista" (antes se buscaba solo CEO/fundador): se descarta lo ya revelado.
        import glob
        rev_dom = set()
        for g in glob.glob(os.path.join(S, "*revelados*.json")) + glob.glob(os.path.join(S, "*", "*revelados*.json")):
            try:
                for x in json.load(open(g)):
                    d = (x.get("dom") or (x.get("email") or "@").split("@")[1] or "").lower()
                    if d: rev_dom.add(d)
            except Exception:
                pass
        for f in json.load(open(rank_p)):
            if len(orgs) >= objetivo * mult: break
            if f["puntos"] < minp or f["dom"] in env_dom or f["dom"] in rev_dom or NO_ICP.search(f["name"] or "") \
                    or not es_online(f["name"] or "", f["dom"], f.get("industry") or ""):
                continue
            orgs[f["id"]] = f["dom"]; vistas.add(f["id"])
        print(f"del ranking de volumen (>= {minp} puntos): {len(orgs)}")
    for fi, fam in enumerate(FAMILIAS):
        if dlist or len(orgs) >= objetivo * mult:
            break
        pag = estado["pagina"].get(pref + str(fi), 1)
        for _ in range(npag):
            cuerpo = {"organization_locations": ["Spain"], "organization_num_employees_ranges": rangos,
                      "q_organization_keyword_tags": fam, "per_page": 100, "page": pag}
            if TECH:
                cuerpo["currently_using_any_of_technology_uids"] = TECH
            r = api("organizations/search", cuerpo)
            cred += 1
            lista = (r.get("organizations") or []) + (r.get("accounts") or [])
            pag += 1
            for o in lista:
                oid = o.get("organization_id") or o.get("id")
                dom = (o.get("primary_domain") or o.get("domain") or "").lower()
                es_escuela = re.search(r"education|e-learning|elearning|training|coaching|higher|educaci|formaci", o.get("industry") or "", re.I) or \
                    re.search(r"escuela|escola|academ|formaci|master|oposic|school|campus|institut|curso|learning|training|educa|idioma|language|bootcamp|estudios", (o.get("name") or "") + " " + dom, re.I)
                claves = " ".join(o.get("keywords") or [])
                if pres:
                    # las vistas de antes se descartaron por no ser online: aquí solo cuentan las de este modo
                    # 15-dic: en presencial el sector de Apollo tiene que ser de formación (el nombre solo no basta)
                    edu_ind = re.search(r"education|e-learning|elearning|training|educaci|formaci", o.get("industry") or "", re.I)
                    malo = (not oid or not dom or oid in vistas_p or dom in env_dom or dom in rev_dom or not edu_ind
                            or NO_ICP.search(o.get("name") or "") or FUERA_P.search((o.get("name") or "") + " " + dom)
                            or (o.get("estimated_num_employees") or 0) < pres_min
                            # 14-dic: colegios, investigación, organismos públicos y ONG entraban por el nombre
                            or re.search(r"primary|secondary|research|utilities|information technology|government|non-profit|nonprofit|"
                                         r"civic|public policy|international affairs", o.get("industry") or "", re.I))
                    if malo:
                        vistas_p.add(oid); continue
                    orgs[oid] = dom; vistas_p.add(oid); continue
                # 17-dic: en --grande solo sectores de venta consultiva (el 51-200 sin filtro traía industria, clubes, farma, ONG)
                if grande and not re.search(r"management consulting|marketing|advertising|financial services|insurance|real estate|construction|"
                                            r"renewables|environmental services|professional training|education|e-learning|legal services|"
                                            r"accounting|hospitality|events services|health, wellness|individual & family|consumer services|"
                                            r"architecture|building materials|leisure|travel|human resources|wholesale", o.get("industry") or "", re.I):
                    vistas.add(oid); continue
                if not oid or not dom or oid in vistas or dom in env_dom or NO_ICP.search(o.get("name") or "") or (micro and not es_escuela) \
                        or (edu and not es_online(o.get("name") or "", dom, o.get("industry") or "", claves)):
                    vistas.add(oid); continue
                orgs[oid] = dom; vistas.add(oid)
            if not lista:
                pag = 1; break
            if len(orgs) >= objetivo * mult:
                break
        estado["pagina"][pref + str(fi)] = pag
        if len(orgs) >= objetivo * mult:
            break
    print(f"empresas nuevas candidatas: {len(orgs)}")

    # 3. decisores (gratis)
    ids, ya = [], set()
    oids = list(orgs)
    paso = 10 if dlist else 50
    for i in range(0, len(oids), paso):
        if dlist:
            # En escuelas pequeñas Apollo casi nunca rellena el «seniority» ni el estado del correo en la búsqueda:
            # se filtra por cargo y la verificación la da people/bulk_match (y después los filtros de siempre).
            r = api("mixed_people/api_search", {"q_organization_domains_list": oids[i:i + paso], "per_page": 100})
            DEC = re.compile(r"\bceo\b|founder|fundador|director general|directora general|gerente|owner|propietari|socio|president|"
                             r"managing director|director acad|directora acad|head of marketing|director de marketing|directora de marketing|"
                             r"\bcmo\b|marketing manager|responsable de marketing|^director$|^directora$", re.I)
            r["people"] = [p for p in r.get("people") or [] if DEC.search(p.get("title") or "")]
        else:
            r = api("mixed_people/api_search", {"organization_ids": oids[i:i + 50], "person_seniorities": ["owner", "founder", "c_suite"] + (["director", "head"] if edu else []),
                                                "contact_email_status": ["verified"], "person_locations": ["Spain"], "per_page": 100})
        rank = lambda t: 0 if re.search(r"ceo|founder|fundador|director general|directora general|gerente|owner|propietari|socio|director acad|directora acad|director de la escuela|directora de la escuela", (t or "").lower()) else 1
        for p in sorted(r.get("people") or [], key=lambda p: rank(p.get("title"))):
            on = (p.get("organization") or {}).get("name")
            if pres and re.search(r"recruit|mechanic|technical|rr\.? ?hh|m[eé]dico|product|content|social media|communic|careers|empleabil|"
                                  r"teacher|course director|data|administraci[oó]n en|events", (p.get("title") or "").lower()):
                continue
            if not p.get("has_email") or on in ya or re.search(r"\bcto\b|technology|sistemas|financ|rrhh|recursos humanos|human resources|it\b|ingenier", (p.get("title") or "").lower()):
                continue
            ya.add(on); ids.append(p["id"])
    print(f"decisores con email verificado: {len(ids)}")

    # 4. revelar
    filas = []
    tope = min(len(ids), max_cred - cred, int(objetivo * 1.8))
    for i in range(0, tope, 10):
        r = api("people/bulk_match", {"details": [{"id": x} for x in ids[i:i + 10]]})
        cred += r.get("credits_consumed") or 0
        for m in r.get("matches") or []:
            if not m: continue
            o = m.get("organization") or {}
            filas.append(dict(email=m.get("email"), email_status=m.get("email_status"), catchall=bool(m.get("email_domain_catchall")),
                              dom=o.get("primary_domain"), country=m.get("country"), industry=o.get("industry"),
                              emp=o.get("estimated_num_employees"), first_name=m.get("first_name"), last_name=m.get("last_name"),
                              company_name=o.get("name"), title=m.get("title")))
    hoy = time.strftime("%Y%m%d")
    json.dump(filas, open(os.path.join(S, f"auto_revelados_{hoy}_{time.strftime('%H%M')}.json"), "w"), ensure_ascii=False, indent=1)

    # 5. filtros y carga
    ok, caidas = [], {}
    for r in filas:
        e = (r["email"] or "").lower(); por = None
        if not e: por = "sin email"
        elif r["email_status"] != "verified": por = "no verificado"
        elif e.split("@")[1] != (r["dom"] or "").lower(): por = "dominio cruzado"
        elif (r["emp"] or 0) > (200 if pres or grande else 50): por = "demasiado grande"
        elif e in env: por = "ya contactado"
        else:
            # 26-nov: enviados_reales no tiene los cargados antes de que existiera; Smartlead es la verdad
            try:
                req = urllib.request.Request(f"https://server.smartlead.ai/api/v1/leads/?api_key={sl_key}&email={e}", headers={"User-Agent": UA})
                d0 = json.load(urllib.request.urlopen(req, timeout=30))
                if d0 and d0.get("lead_campaign_data"): por = "ya en Smartlead"
            except Exception:
                por = "sin comprobar en Smartlead"
        if por: caidas[por] = caidas.get(por, 0) + 1; continue
        r = dict(r); r.pop("emp")
        r["puerta"] = "edu_sinads" if sinads else "meta_ads" if edu or re.search(r"education|e-learning|training|higher", r["industry"] or "") else "google_ads"
        ok.append(r)
    fich = os.path.join(S, (f"auto_edu_{hoy}_{time.strftime('%H%M')}_ok.json" if edu else f"auto_{hoy}_ok.json"))
    json.dump(ok, open(fich, "w"), ensure_ascii=False, indent=1)
    estado["vistas"] = sorted(vistas)
    estado["vistas_p"] = sorted(vistas_p)
    json.dump(estado, open(os.path.join(S, "apollo_orgs_vistas.json"), "w"))
    print(f"revelados: {len(filas)} | pasan filtros: {len(ok)} | caidas: {caidas} | creditos: {cred}")
    if not ok:
        return
    cmd = ["python3", os.path.join(S, "bin", "carga_senal_v2.py"), sl_key, os.path.basename(fich)] + (["--dry"] if dry else [])
    out = subprocess.run(cmd, cwd=S, env=dict(os.environ, SP=S), capture_output=True, text=True, timeout=600)
    print("\n".join(l[:220] for l in out.stdout.strip().splitlines()[-6:]))
    if not dry:
        # registrar los que de verdad entraron
        cargados = 0
        for r in ok:
            try:
                req = urllib.request.Request(f"https://server.smartlead.ai/api/v1/leads/?api_key={sl_key}&email={r['email']}", headers={"User-Agent": UA})
                d = json.load(urllib.request.urlopen(req, timeout=30))
                if d and any(c.get("campaign_id") in (3963336, 4635534, 4864156) for c in d.get("lead_campaign_data", [])):
                    env.add(r["email"].lower()); cargados += 1
            except Exception:
                pass
        p = os.path.join(S, "enviados_reales.json"); d = json.load(open(p)); d["correos"] = sorted(env); json.dump(d, open(p, "w"))
        print(f"CARGADOS: {cargados}")


if __name__ == "__main__":
    main()
