#!/usr/bin/env python3
"""Collect the cutouts this site uses.

Usage: python3 scripts/build-art.py <medieval-manuscript-assets> <medieval-manuscript-assets-png>
Needs Pillow. Output is committed (public/art, src/data/art.json, src/data/credits.json).
Each line of PICKS: name  asset-id  facing (R/L, for things that move)
"""
import hashlib, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

PICKS = """
cloud cloud-maciejowski-bible-1 256
rider horse-bayeux-tapestry-6 R
keep castle-arms-and-armour-in-medieval-mini-4
tourney tent-maciejowski-bible-1
city castle-bnf-francais-356-guiron-le-court-1
forge castle-tacuinum-sanitatis-1
outlands house-tacuinum-sanitatis-casanatense-4-2
hall castle-shields-in-art-2
dovecote house-codex-manesse-1
house1 house-maciejowski-bible-5
house2 house-maciejowski-bible-8
house3 house-maciejowski-bible-9
house4 church-maciejowski-bible-5
house5 castle-chronicon-pictum-4
house6 church-codex-manesse-1
house7 castle-maciejowski-bible-6
house8 castle-historiated-initials-2
tower1 tower-bayeux-tapestry-3
tower2 tower-bayeux-tapestry-4
tower3 tower-arms-and-armour-in-medieval-mini-2
cat1 church-catalan-atlas-1
cat2 church-catalan-atlas-11
cat4 church-catalan-atlas-8
her1 castle-hereford-mappa-mundi-5
her2 castle-hereford-mappa-mundi-9
her3 tower-hereford-mappa-mundi-8
ruin1 castle-chronicon-pictum-3
ruin2 castle-shields-in-art-1
ruin3 castle-romance-of-alexander-ms-bodley-2-2
ruin5 castle-chronicon-pictum-1
sun sun-ashmole-bestiary-bodleian-ms-ash-1
dragon dragon-harley-bestiary-1236-c-1250-bl-h-1 L
griffin griffin-aberdeen-bestiary-1 L
snail snail-der-naturen-bloeme-kb-ka-16-1
snail2 snail-bestiaries-2
rabbit rabbit-romance-alexander-oxford-1 L
hare rabbit-jousting-and-juggling-1
fox fox-royal-ms-10-e-iv-1
owl owl-aberdeen-bestiary-1
imp monster-luttrell-psalter-2
bird bird-a-magpie-1 R
flyer eagle-aberdeen-bestiary-10 L
p_friar figure-codex-manesse-34 R
p_lute figure-codex-of-the-musicians-4 R
p_horn figure-bayeux-tapestry-64 R
p_king figure-maciejowski-bible-326 L
p_lord figure-maciejowski-bible-407 R
p_smith figure-maciejowski-bible-218 R
p_farmer figure-tacuinum-sanitatis-6 L
p_guard figure-bayeux-tapestry-102 R
p_keeper figure-codex-manesse-52 R
p_scribe figure-historiated-initials-83 R
r_crown crown-arms-and-armour-in-medieval-mini-4
r_helm helmet-arms-and-armour-in-medieval-mini-2
r_sword sword-14th-century-manuscript-unidenti-1
r_key key-chronicon-pictum-3
r_shield shield-arms-and-armour-in-medieval-mini-2
r_arms coat-of-arms-codex-manesse-1
r_wheel wheel-maciejowski-bible-12
r_quill quill-aberdeen-bestiary-3
r_hammer hammer-bnf-francais-356-guiron-le-court-1
r_barrel barrel-tacuinum-sanitatis-casanatense-4-1
r_banner banner-aberdeen-bestiary-2
r_door door-codex-manesse-3
r_ship ship-bayeux-tapestry-1 R
r_horses horse-bayeux-tapestry-27 R
r_tower tower-bayeux-tapestry-5
cathedral castle-chronicon-pictum-2
playhouse castle-codex-manesse-1
bluehall church-maciejowski-bible-7
market tower-maciejowski-bible-18
arch1 arch-maciejowski-bible-5
arch2 arch-maciejowski-bible-6
arch3 arch-maciejowski-bible-1
c_blue2 tower-maciejowski-bible-9
c_red1 tower-maciejowski-bible-10
c_red3 tower-codex-manesse-4
c_red4 tower-weltchronik-3
c_tall1 house-maciejowski-bible-2
c_tall2 house-maciejowski-bible-4
c_wood2 castle-maciejowski-bible-13
c_pale1 tower-weltchronik-1
c_green2 tower-chronicon-pictum-5
c_gold2 tower-tacuinum-sanitatis-casanatense-4-1
c_rose1 tower-romance-of-alexander-ms-bodley-2-2
c_rose2 castle-historiated-initials-4
c_old1 castle-catalan-atlas-1
c_old2 castle-catalan-atlas-24
c_old3 church-catalan-atlas-13
c_old4 tower-catalan-atlas-5
book shield-codex-manesse-34
i_s initial-letter-codex-of-the-musicians-4
i_a initial-letter-aberdeen-bestiary-16
i_f initial-letter-a-phoenix-2
i_l initial-letter-codex-of-the-musicians-2
i_d initial-letter-a-night-heron-3
i_t initial-letter-14th-century-manuscript-unidenti-2
i_p initial-letter-initial-e-an-equestrian-duel-bet-2
i_e initial-letter-an-elephant-carrying-three-soldi-1
o_flourish initial-letter-luttrell-psalter-9
f_blue ornamental-frame-bestiaries-5
f_stripe ornamental-frame-codex-manesse-12
f_gold ornamental-frame-bestiaries-8
f_red ornamental-frame-codex-manesse-16
"""

def cut(job):
    name, path, target, face = job
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    big = im.copy(); big.thumbnail((640, 640), Image.LANCZOS)
    big.save(target, quality=80, method=4)
    return name, face, big.size

def main():
    src, pngs = Path(sys.argv[1]), Path(sys.argv[2])
    root = Path(__file__).resolve().parent.parent
    out = root / "public/art"; (out / "ui").mkdir(parents=True, exist_ok=True)
    lib = json.loads((src / "data/library.json").read_text())
    by_id = {a[0]: a for a in lib["assets"]}
    jobs, credits, missing = [], {}, []
    for line in PICKS.strip().splitlines():
        name, ident, *face = line.split()
        a = by_id.get(ident)
        if not a: missing.append(ident); continue
        jobs.append((name, pngs / a[1], out / "ui" / f"{name}.webp", 1 if face != ["L"] else -1))
        s = lib["sources"][a[6]]
        credits[name] = dict(id=ident, work=s["m"], date=s["d"], folio=s["f"], by=s["by"], url=s["u"], licence=s["l"])
    if missing: sys.exit("not in the pack: " + ", ".join(missing))
    # A few workers only, to leave the machine usable.
    with ProcessPoolExecutor(min(6, max(1, (os.cpu_count() or 2) // 2))) as pool: items = list(pool.map(cut, jobs))
    quill = Image.open(out / 'ui/r_quill.webp').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); quill = quill.rotate(32, expand=True, resample=Image.BICUBIC); quill = quill.crop(quill.getbbox()); quill.thumbnail((32, 32), Image.LANCZOS)
    cur = Image.new('RGBA', (32, 32)); cur.paste(quill, (0, 31 - quill.height)); cur.save(out / 'cursor.png')
    meta = {name: dict(face=face, w=w, h=h) for name, face, (w, h) in sorted(items)}
    layout = json.dumps(meta, separators=(",", ":")); (root / "src/data/art.json").write_text(layout)
    # Goes into every art address, so that a browser never keeps an old picture. check-scroll.mts verifies it.
    digest = hashlib.sha256(layout.encode())
    for f in sorted((out / "ui").glob("*.webp"), key=lambda f: f.relative_to(out).as_posix()): digest.update(f.read_bytes())
    (root / "src/data/art-version.json").write_text(json.dumps({"v": digest.hexdigest()[:10]}))
    (root / "src/data/credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1))
    print(len(items), "cutouts, licences:", {c["licence"] for c in credits.values()})

if __name__ == "__main__":
    main()
