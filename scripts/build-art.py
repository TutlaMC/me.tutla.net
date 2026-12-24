#!/usr/bin/env python3
"""Pack the cutouts this site uses into atlases.

Usage: python3 scripts/build-art.py <medieval-manuscript-assets> <medieval-manuscript-assets-png>
Needs Pillow. Output is committed (public/art, src/data/art.json, src/data/credits.json).
Each line of PICKS: name  asset-id  size  facing (R/L, for things that move)
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

PICKS = """
rider horse-bayeux-tapestry-6 400 R
keep castle-arms-and-armour-in-medieval-mini-4 420
scriptorium church-maciejowski-bible-8 400
tourney tent-maciejowski-bible-1 360
city castle-bnf-francais-356-guiron-le-court-1 420
forge castle-tacuinum-sanitatis-1 400
outlands house-tacuinum-sanitatis-casanatense-4-2 320
hall castle-shields-in-art-2 420
tavern house-maciejowski-bible-10 320
dovecote house-codex-manesse-1 320
gate gate-codex-manesse-1 300
house1 house-maciejowski-bible-5 256
house2 house-maciejowski-bible-8 256
house3 house-maciejowski-bible-9 256
house4 church-maciejowski-bible-5 256
house5 castle-chronicon-pictum-4 256
house6 church-codex-manesse-1 256
house7 castle-maciejowski-bible-6 280
house8 castle-historiated-initials-2 256
house9 castle-ancien-armorial-equestre-de-la-t-1 280
tower1 tower-bayeux-tapestry-3 256
tower2 tower-bayeux-tapestry-4 256
tower3 tower-arms-and-armour-in-medieval-mini-2 256
cat1 church-catalan-atlas-1 256
cat2 church-catalan-atlas-11 256
cat3 church-catalan-atlas-13 256
cat4 church-catalan-atlas-8 256
her1 castle-hereford-mappa-mundi-5 256
her2 castle-hereford-mappa-mundi-9 256
her3 tower-hereford-mappa-mundi-8 256
tent2 tent-maciejowski-bible-3 256
tent3 tent-tools-in-art-1 256
tent4 tent-maciejowski-bible-5 200
ruin1 castle-chronicon-pictum-3 256
ruin2 castle-shields-in-art-1 256
ruin3 castle-romance-of-alexander-ms-bodley-2-2 256
ruin4 rock-catalan-atlas-1 256
ruin5 castle-chronicon-pictum-1 256
ship1 ship-romance-of-alexander-ms-bodley-2-2 256 L
ship2 ship-historiated-initials-1 256 L
ship3 ship-tacuinum-sanitatis-2 256 L
ship4 ship-bayeux-tapestry-3 256 R
tree1 tree-maciejowski-bible-3 200
tree2 tree-maciejowski-bible-11 200
tree3 tree-maciejowski-bible-16 200
tree4 tree-tacuinum-sanitatis-2 200
tree5 tree-tacuinum-sanitatis-4 200
tree6 tree-tacuinum-sanitatis-casanatense-4-11 200
tree7 tree-tacuinum-sanitatis-casanatense-4-2 200
tree8 tree-tacuinum-sanitatis-bnf-lat9333-3 200
tree9 tree-shields-in-art-1 200
tree10 tree-shields-in-art-3 200
tree11 tree-codex-of-the-musicians-1 200
tree12 tree-13th-century-manuscript-unidenti-1 200
mount1 mountain-aberdeen-bestiary-4 256
mount2 mountain-the-creation-of-the-world-and-th-1 256
mount3 rock-codex-manesse-1 200
cloud cloud-maciejowski-bible-1 256
fire fire-maciejowski-bible-1 200
sun sun-ashmole-bestiary-bodleian-ms-ash-1 256
moon moon-catalan-atlas-1 200
rose compass-rose-catalan-atlas-3 320
dragon dragon-harley-bestiary-1236-c-1250-bl-h-1 340 L
dragon2 dragon-aberdeen-bestiary-4 256 L
wyvern griffin-a-winged-dragon-1 256 L
griffin griffin-aberdeen-bestiary-1 256 L
mermaid mermaid-luttrell-psalter-1 256
seabeast monster-queen-mary-apocalypse-bl-royal-m-1 256
snail snail-der-naturen-bloeme-kb-ka-16-1 220
snail2 snail-bestiaries-2 160
rabbit rabbit-romance-alexander-oxford-1 220 L
hare rabbit-jousting-and-juggling-1 180
fox fox-royal-ms-10-e-iv-1 200
owl owl-aberdeen-bestiary-1 200
imp monster-luttrell-psalter-2 200
boar boar-aberdeen-bestiary-1 200 L
deer deer-aberdeen-bestiary-3 220 R
sheep sheep-christ-and-a-monk-and-two-shephe-1 180 R
cow cow-bestiaries-1 200 L
dog dog-a-hunter-blowing-his-horn-while-2 180 R
donkey horse-maciejowski-bible-11 220 R
wolf wolf-aberdeen-bestiary-1 180 L
swan swan-aberdeen-bestiary-6 160 R
bird bird-a-magpie-1 150 R
flyer eagle-aberdeen-bestiary-10 180 L
p_monk figure-christ-and-a-monk-and-two-shephe-3 220 L
p_friar figure-codex-manesse-34 220 R
p_lute figure-codex-of-the-musicians-4 220 R
p_fiddle figure-tacuinum-sanitatis-casanatense-4-30 220 R
p_horn figure-bayeux-tapestry-64 200 R
p_lady figure-codex-manesse-130 220 R
p_queen figure-codex-manesse-286 220 L
p_king figure-maciejowski-bible-326 240 L
p_lord figure-maciejowski-bible-407 220 R
p_smith figure-maciejowski-bible-218 220 R
p_farmer figure-tacuinum-sanitatis-6 220 L
p_reaper figure-14th-century-manuscript-unidenti-23 200 R
p_knight figure-arms-and-armour-in-medieval-mini-22 220 L
p_guard figure-bayeux-tapestry-102 220 R
p_fencer figure-jagiellonian-ms-germ-quart-16-gl-1 240 R
p_keeper figure-codex-manesse-52 280 R
p_scribe figure-historiated-initials-83 240 R
p_inn figure-codex-manesse-168 240 R
j_you horse-arms-and-armour-in-medieval-mini-9 420 R
j_foe horse-codex-manesse-15 420 L
j_foe2 horse-chronicon-pictum-2 400 R
r_crown crown-arms-and-armour-in-medieval-mini-4 320
r_helm helmet-arms-and-armour-in-medieval-mini-2 320
r_sword sword-14th-century-manuscript-unidenti-1 320
r_lute lute-codex-manesse-2 320
r_key key-chronicon-pictum-3 320
r_shield shield-arms-and-armour-in-medieval-mini-2 320
r_arms coat-of-arms-codex-manesse-1 320
r_wheel wheel-maciejowski-bible-12 320
r_ink inkpot-aberdeen-bestiary-1 256
r_quill quill-aberdeen-bestiary-3 256
r_hammer hammer-bnf-francais-356-guiron-le-court-1 256
r_barrel barrel-tacuinum-sanitatis-casanatense-4-1 256
r_banner banner-aberdeen-bestiary-2 256
r_pennon banner-ancien-armorial-equestre-de-la-t-3 256
r_door door-codex-manesse-3 320
r_ship ship-bayeux-tapestry-1 320 R
r_horses horse-bayeux-tapestry-27 360 R
r_tower tower-bayeux-tapestry-5 280
"""
# Only shown in menus, so kept out of the world textures.
UI_ONLY = ("j_", "r_")
PAGE, PAD = 2048, 4

def cut(job):
    name, path, target, size, face = job
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    big = im.copy(); big.thumbnail((640, 640), Image.LANCZOS)
    big.save(target, quality=80, method=4)
    im.thumbnail((size, size), Image.LANCZOS)
    return name, im, face, big.size

def main():
    src, pngs = Path(sys.argv[1]), Path(sys.argv[2])
    root = Path(__file__).resolve().parent.parent
    out = root / "public/art"; (out / "ui").mkdir(parents=True, exist_ok=True)
    lib = json.loads((src / "data/library.json").read_text())
    by_id = {a[0]: a for a in lib["assets"]}
    jobs, credits, missing = [], {}, []
    for line in PICKS.strip().splitlines():
        name, ident, size, *face = line.split()
        a = by_id.get(ident)
        if not a: missing.append(ident); continue
        jobs.append((name, pngs / a[1], out / "ui" / f"{name}.webp", int(size), 1 if face != ["L"] else -1))
        s = lib["sources"][a[6]]
        credits[name] = dict(id=ident, work=s["m"], date=s["d"], folio=s["f"], by=s["by"], url=s["u"], licence=s["l"])
    if missing: sys.exit("not in the pack: " + ", ".join(missing))
    # A few workers only, to leave the machine usable.
    with ProcessPoolExecutor(min(6, max(1, (os.cpu_count() or 2) // 2))) as pool: items = list(pool.map(cut, jobs))
    quill = Image.open(out / 'ui/r_quill.webp').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); quill = quill.rotate(32, expand=True, resample=Image.BICUBIC); quill = quill.crop(quill.getbbox()); quill.thumbnail((32, 32), Image.LANCZOS)
    cur = Image.new('RGBA', (32, 32)); cur.paste(quill, (0, 31 - quill.height)); cur.save(out / 'cursor.png')
    # Shelf packing, tallest first.
    pages, meta = [], {}
    x = y = shelf = 0; page = None
    for name, im, face, big in sorted(items, key=lambda i: -i[1].height):
        meta[name] = dict(face=face, w=big[0], h=big[1])
        if name.startswith(UI_ONLY): continue
        w, h = im.width + PAD * 2, im.height + PAD * 2
        if page is None or x + w > PAGE:
            x, y, shelf = 0, y + shelf, 0
            if page is None or y + h > PAGE:
                page = Image.new("RGBA", (PAGE, PAGE)); pages.append(page); y = 0
        page.paste(im, (x + PAD, y + PAD)); shelf = max(shelf, h)
        meta[name].update(p=len(pages) - 1, uv=[round((x + PAD) / PAGE, 5), round((y + PAD) / PAGE, 5), round(im.width / PAGE, 5), round(im.height / PAGE, 5)])
        x += w
    for i, p in enumerate(pages): p.save(out / f"atlas{i}.webp", quality=82, method=6)
    (root / "src/data/art.json").write_text(json.dumps(meta, separators=(",", ":")))
    (root / "src/data/credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1))
    print(len(items), "cutouts,", len(pages), "atlas pages, licences:", {c["licence"] for c in credits.values()})

if __name__ == "__main__":
    main()
