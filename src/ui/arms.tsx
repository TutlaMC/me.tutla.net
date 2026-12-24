"use client";
import { finish, update, useSave, type Arms } from "@/game/save";
import { sound } from "@/game/audio";

export const TINCTURES = [["Gules", "#a32b23"], ["Azure", "#23408c"], ["Vert", "#2c6a48"], ["Purpure", "#5b3577"], ["Or", "#e2b84a"], ["Argent", "#efe9da"], ["Sable", "#211a16"]] as const;
const SHIELD = "M4 4H96V58C96 92 74 112 50 122C26 112 4 92 4 58Z";
export const DIVISIONS: [string, string][] = [
  ["Plain", ""], ["Per pale", "M50 0H100V125H50Z"], ["Per fess", "M0 60H100V125H0Z"], ["Per bend", "M0 0L100 112V125H0Z"], ["Quarterly", "M50 0H100V58H50ZM0 58H50V125H0Z"],
  ["Per chevron", "M0 108L50 46L100 108V125H0Z"], ["Pale", "M34 0H66V125H34Z"], ["Fess", "M0 44H100V74H0Z"], ["Barry", "M0 20H100V38H0ZM0 56H100V74H0ZM0 92H100V110H0Z"], ["Saltire", "M0 0H16L50 42L84 0H100V14L64 58L100 104V125H88L50 76L12 125H0V104L36 58L0 14Z"],
];
export const CHARGES: [string, string][] = [
  ["None", ""],
  ["Tower", "M34 40H42V47H46V40H54V47H58V40H66V54H62V84H68V92H32V84H38V54H34ZM46 92V78A4 4 0 0 1 54 78V92Z"],
  ["Star", "M50 32L56 50L75 50L60 61L66 80L50 68L34 80L40 61L25 50L44 50Z"],
  ["Cross", "M43 32H57V51H76V65H57V90H43V65H24V51H43Z"],
  ["Lozenge", "M50 30L72 60L50 90L28 60Z"],
  ["Crescent", "M62 36A27 27 0 1 0 74 72A22 22 0 1 1 62 36Z"],
  ["Fleur", "M50 28C60 40 58 52 54 62C62 60 60 48 70 48C82 48 78 66 66 66H58V72H54C56 82 58 86 62 90H38C42 86 44 82 46 72H42V66H34C22 66 18 48 30 48C40 48 38 60 46 62C42 52 40 40 50 28Z"],
  ["Sword", "M50 26L55 34V68H66V74H54V88H58V94H42V88H46V74H34V68H45V34Z"],
  ["Brackets", "M40 34V42H34V56L28 61L34 66V80H40V88H26V69L18 61L26 53V34ZM60 34H74V53L82 61L74 69V88H60V80H66V66L72 61L66 56V42H60Z"],
  ["Rings", "M50 32A16 16 0 1 0 50.1 32ZM50 39A9 9 0 1 1 49.9 39ZM34 58A16 16 0 1 0 34.1 58ZM34 65A9 9 0 1 1 33.9 65ZM66 58A16 16 0 1 0 66.1 58ZM66 65A9 9 0 1 1 65.9 65Z"],
];

export function Shield({ arms, size = 40 }: { arms: Arms; size?: number }) {
  return (
    <svg viewBox="0 0 100 126" width={size} height={size * 1.26} role="img" aria-label={blazon(arms)}>
      <clipPath id="sh"><path d={SHIELD} /></clipPath>
      <g clipPath="url(#sh)"><rect width="100" height="126" fill={TINCTURES[arms.a][1]} /><path d={DIVISIONS[arms.division][1]} fill={TINCTURES[arms.b][1]} /><path d={CHARGES[arms.charge][1]} fill={TINCTURES[arms.metal][1]} fillRule="evenodd" stroke="#1d1610" strokeWidth="1.6" /></g>
      <path d={SHIELD} fill="none" stroke="#1d1610" strokeWidth="4" />
    </svg>
  );
}
export const blazon = (a: Arms) => [a.division ? `${DIVISIONS[a.division][0]} ${TINCTURES[a.a][0]} and ${TINCTURES[a.b][0]}` : TINCTURES[a.a][0], a.charge ? `a ${CHARGES[a.charge][0].toLowerCase()} ${TINCTURES[a.metal][0]}` : ""].filter(Boolean).join(", ");

/** The same arms, as the banner carried behind the rider. */
export function drawBanner(a: Arms) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.save(); g.fillStyle = "#4a2f1a"; g.fillRect(w / 2 - 3, 0, 6, h); g.scale(w / 116, h / 160); g.translate(8, 4);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(100, 0); g.lineTo(100, 104); g.lineTo(75, 118); g.lineTo(50, 104); g.lineTo(25, 118); g.lineTo(0, 104); g.closePath(); g.clip();
    g.fillStyle = TINCTURES[a.a][1]; g.fillRect(0, 0, 100, 126); g.fillStyle = TINCTURES[a.b][1]; g.fill(new Path2D(DIVISIONS[a.division][1]));
    g.fillStyle = TINCTURES[a.metal][1]; g.fill(new Path2D(CHARGES[a.charge][1]), "evenodd"); g.strokeStyle = "#1d1610"; g.lineWidth = 7; g.stroke(new Path2D("M0 0H100V104L75 118L50 104L25 118L0 104Z")); g.restore();
  };
}

export function ArmsMaker() {
  const { arms } = useSave();
  const set = (p: Partial<Arms>) => { update({ arms: { ...arms, ...p } }); sound.play("click"); finish("arms"); };
  const swatches = (key: "a" | "b" | "metal", label: string) => (
    <fieldset><legend>{label}</legend><div className="swatches">{TINCTURES.map(([n, c], i) => <button key={n} aria-label={n} title={n} aria-pressed={arms[key] === i} style={{ background: c }} onClick={() => set({ [key]: i })} />)}</div></fieldset>
  );
  return (
    <div className="armsmaker">
      <div className="armsview"><Shield arms={arms} size={190} /><p className="blazon">{blazon(arms)}</p></div>
      <div>
        <label className="field">Your name<input maxLength={32} value={arms.name} onChange={(e) => update({ arms: { ...arms, name: e.target.value } })} /></label>
        <fieldset><legend>Division</legend><div className="chips">{DIVISIONS.map(([n], i) => <button key={n} aria-pressed={arms.division === i} onClick={() => set({ division: i })}>{n}</button>)}</div></fieldset>
        <fieldset><legend>Charge</legend><div className="chips">{CHARGES.map(([n], i) => <button key={n} aria-pressed={arms.charge === i} onClick={() => set({ charge: i })}>{n}</button>)}</div></fieldset>
        {swatches("a", "Field")}{swatches("b", "Second field")}{swatches("metal", "Charge colour")}
      </div>
    </div>
  );
}
