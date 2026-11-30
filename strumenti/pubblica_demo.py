#!/usr/bin/env python3
"""
Pubblica la demo di un tema Jekyll dentro il sito, in demo/<slug>/.

Uso (dalla cartella del sito):
    python3 strumenti/pubblica_demo.py  percorso/del/tema  slug

Cosa fa:
  1. compila il tema con  jekyll build --baseurl /demo/<slug>  dentro demo/<slug>/
  2. scarica i caratteri di Google Fonts e li ospita nella demo (nessuna richiesta a Google
     quando un visitatore apre l'anteprima: coerente con la cookie policy del sito)
  3. aggiunge <meta name="robots" content="noindex"> a ogni pagina della demo
Requisiti: Jekyll installato (gem install jekyll) e le gemme del tema.
"""
import os, re, shutil, subprocess, sys, urllib.request, hashlib

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"
GF = re.compile(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2?[^"]+)"[^>]*>')
PRECONNECT = re.compile(r'<link[^>]+rel="preconnect"[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*')

def scarica(url):
    req = urllib.request.Request(url.replace("&amp;", "&"), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def localizza_font(dest, base):
    cartella = os.path.join(dest, "assets", "fonts-demo")
    cache = {}
    for radice, _, files in os.walk(dest):
        for nome in files:
            if not nome.endswith(".html"):
                continue
            p = os.path.join(radice, nome)
            html = open(p, encoding="utf-8").read()
            if "fonts.googleapis.com" not in html:
                continue
            def sostituisci(m):
                url = m.group(1)
                if url not in cache:
                    os.makedirs(cartella, exist_ok=True)
                    css = scarica(url).decode("utf-8")
                    # tiene solo i set di caratteri latini (italiano incluso): demo più leggere
                    blocchi = re.findall(r"/\*\s*([a-z-]+)\s*\*/\s*(@font-face\s*{[^}]*})", css)
                    if blocchi:
                        css = "\n".join(b for nome_set, b in blocchi if nome_set in ("latin", "latin-ext"))
                    for f in set(re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", css)):
                        fn = hashlib.sha1(f.encode()).hexdigest()[:12] + os.path.splitext(f)[1]
                        dst = os.path.join(cartella, fn)
                        if not os.path.exists(dst):
                            open(dst, "wb").write(scarica(f))
                        css = css.replace(f, fn)
                    nome_css = "font-" + hashlib.sha1(url.encode()).hexdigest()[:10] + ".css"
                    open(os.path.join(cartella, nome_css), "w", encoding="utf-8").write(css)
                    cache[url] = f"{base}/assets/fonts-demo/{nome_css}"
                return f'<link rel="stylesheet" href="{cache[url]}">'
            html = PRECONNECT.sub("", html)
            html = GF.sub(sostituisci, html)
            open(p, "w", encoding="utf-8").write(html)
    return len(cache)

def noindex(dest):
    for radice, _, files in os.walk(dest):
        for nome in files:
            if nome.endswith(".html"):
                p = os.path.join(radice, nome)
                html = open(p, encoding="utf-8").read()
                if 'name="robots"' not in html:
                    html = html.replace("<head>", '<head>\n  <meta name="robots" content="noindex, nofollow">', 1)
                    open(p, "w", encoding="utf-8").write(html)

def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sorgente, slug = os.path.abspath(sys.argv[1]), sys.argv[2]
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        sys.exit("Lo slug può contenere solo lettere minuscole, numeri e trattini.")
    sito = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    dest = os.path.join(sito, "demo", slug)
    base = f"/demo/{slug}"
    tmp = dest + ".nuova"
    shutil.rmtree(tmp, ignore_errors=True)
    cmd = ["jekyll", "build", "-s", sorgente, "-d", tmp, "--baseurl", base]
    env = dict(os.environ)
    if os.environ.get("USA_BUNDLE") and os.path.exists(os.path.join(sorgente, "Gemfile")):
        cmd = ["bundle", "exec"] + cmd          # usa le gemme indicate nel Gemfile del tema
    else:
        env["JEKYLL_NO_BUNDLER_REQUIRE"] = "true"  # evita conflitti con il Gemfile del sito
        env.pop("BUNDLE_GEMFILE", None)
    try:
        subprocess.run(cmd, check=True, cwd=sorgente, env=env)
        n = localizza_font(tmp, base)
        noindex(tmp)
    except Exception:
        shutil.rmtree(tmp, ignore_errors=True)
        sys.exit("Compilazione non riuscita: la demo precedente è rimasta invariata.")
    finally:
        shutil.rmtree(os.path.join(sorgente, ".jekyll-cache"), ignore_errors=True)
    shutil.rmtree(dest, ignore_errors=True)
    os.replace(tmp, dest)
    print(f"Demo pubblicata in demo/{slug}/  ·  fogli di caratteri localizzati: {n}")
    print(f"Ricorda di impostare  demo: \"{base}/\"  nella scheda del tema in _temi/.")

if __name__ == "__main__":
    main()
