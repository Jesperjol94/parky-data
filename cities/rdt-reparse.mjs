// Re-reads the official regulation texts (rdt/texts/<kommunkod>.jsonl.gz, fetched by rdt-texts.mjs) with the app's own
// parser (engine/regulation.js) and compares them with the published RDT segments (cities/rdt/<id>.json).
//   node cities/rdt-reparse.mjs cities/rdt [--apply] [--only id,id] [--unread N]
// Without --apply nothing is written; a report goes to cities/rdt/check/<id>-reparse.md and a summary is printed.
// With --apply, safe changes are written (hash/built recomputed; run rdt-index.mjs after):
//   - uncertain segment + text fully read + the text gives rules        → rules from the text, u cleared, rx: 1
//   - confident segment + text fully read + text stricter or equal      → rules from the text where they differ, rx: 1
//   - confident segment + text fully read + text more permissive        → the text wins too (owner's decision 18 Oct), counted as disputed
//   - regulation expired ("Upphör att gälla" in the past)              → u: 1, ex: 1 (the sign applies), reported
// Anything the parser could not read stays as it was; the unread sentences are counted (--unread N prints the top N
// patterns) so the parser can be taught the municipality's phrasing.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
const clean = (o) => { for (const k of Object.keys(o)) if (o[k] == null) delete o[k]; return o; };
import { startDay, emptyFeeTable, endDay, dropOtherTimeFree, limitSeasonFromBan, dayTypesFromText, limitSeasonNotInText, nthWeekdayFromText, carsPermitted, plainPermit, stoppingBan, reservedBesideUnread, reservedVehicleBesidePermission, ownBans, tableForTextRate, oneOffEnd, limitsFromText, permitHolderLimit, feeHourSentences, feeWeekdayAsDayType, tariffsFromText, tariffNameInText, feeDaysOnly, tariffTable, limitsOnlyInRepeal, reservationOnlyInRepeal, repealOnly , bayLimitInsideBan, lightTruckAndCar } from './rdt-lib.mjs';
const MONTH_NAME = /\b(?:januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december)\b/i;
import { parseRegulation, weekdaysAsDayTypes, utomForeOnly, expired, ruleText, samePlaceExceptions, outsideHours, dropFreeFirstHours, dropGeneralRuleQuote, datedPeriodEnd, dropRepealSentences, STOPPING, complement } from '../engine/regulation.js';

const args = process.argv.slice(2);
const dir = args[0] || 'cities/rdt';
const APPLY = args.includes('--apply');
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const UNREAD = args.includes('--unread') ? +args[args.indexOf('--unread') + 1] : 0;
const today = new Date().toISOString().slice(0, 10);

const canon = (ws) => (ws || []).map((w) => JSON.stringify({ w: w.w ?? null, dt: w.dt ? [...w.dt].sort() : null, a: w.a, b: w.b, m: w.m ?? null, p: w.p ?? null, max: w.max ?? null })).sort();
const same = (x, y) => JSON.stringify(canon(x)) === JSON.stringify(canon(y));
const minutesBanned = (ws) => (ws || []).reduce((s, w) => s + (w.b > w.a ? w.b - w.a : 1440 - w.a + w.b) * (w.w ? 1 : (w.dt || ['vardag', 'fore', 'helgdag']).length), 0);

// A text that describes several places (numbered paragraphs, several "På …" clauses, both sides) cannot be compared with
// one segment: the parser merges all its rules. Such texts are only counted, never applied.
function multiPart(body) {
  const t = dropGeneralRuleQuote(ruleText(body) || '').replace(/\b(?:Vid|Med) (?:hus)?(?:nr|nummer)\.? [\d\s,–-]+ (?:avses|gäller) (?:(?:norra|södra|östra|västra) sidan|hussidan)\.?/gi, '')
    .replace(/(?:\d+\s*§\s*)?På [^.]{3,80}? gäller (?:gatuparkering enligt )?datumparkering\.?/gi, ''); // "4 § På Korsängsvägen gäller gatuparkering enligt datumparkering": the same street's date parking, not a second place (sweep findings batch 4: Upplands-Bro)
  const paras = (t.match(/\b\d{1,2}\s*§/g) || []).length;
  const places = (t.match(/(?:^|[.;]\s*|\d\s*§\s*)På\s(?!(?:vardag(?:ar)?|dag(?:ar)? före|sön-|helgdag|måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|övriga ytor|parkeringsskiva|p-skiva|laddplats(?:en|erna)|laddningsplats(?:en|erna)|samtliga gator(?: och vägar)? inom markerat område gäller dock)\b)/g) || []).length + (t.match(/(?:^|[.;]\s*|\d\s*§\s*)Inom\s(?!tidsangivelsen\b)/g) || []).length; // "3 § Inom tidsangivelsen som anges i 2 § skall avgift erläggas" names hours, not a place (sweep wave 3: Haninge Rudsjöterrassen) // "På samtliga gator inom markerat område gäller dock förbud …" refers back to the area just named (QA 18 Nov round 37: Örebro Älvtomta 18 lines grey) // also "… 4 § På parkeringsplatsen på de platser …" after a paragraph number (QA 6 Nov: Norrtälje Rimbo, Täby Arninge merged several places' rules) // "På parkeringsskiva eller motsvarande ska klockslaget … ställas in" is how to set the disc, not a place (QA 13 Nov round 20: Täby Marknadsvägen)
  const sides = new Set((t.match(/(?<![a-zåäö])((?:syd|nord)?(?:östra|västra)|norra|södra)\s+sidan?/gi) || []).map((x) => x.toLowerCase().split(/\s/)[0])).size; // not \b: it is ASCII-only, so "\böstra" never matched after a space (and matched inside "sydöstra")
  void paras; // "1 § place, 2 § hours, 3 § fee" is one place in several paragraphs: only several places or sides make a text multi-part (18 Oct review)
  // several sides in one sentence with one rule ("västra sida …, norra sida … samt östra sida … får fordon parkeras") are one rule set (QA 22 Oct)
  const colours = new Set([...(t.match(/markerats? (?:med )?(blå|grön|röd|gul|lila|orange|svart)/gi) || []).map((x) => x.toLowerCase().split(/\s/).pop()),
    ...(t.match(/\b(blå|grön|röd|gul|lila|orange|svart)(?=-?markerad)/gi) || []).map((x) => x.toLowerCase())]).size; // also "På blåmarkerade sträckor … 2 § På rödmarkerade sträckor" (QA 4 Nov: Täby allé)
  // a ban on the street and a permission on part of it ("Trots förbudet får fordon parkeras på … sida mellan …", "Med avvikelse från
  // bestämmelserna i 1 § får fordon parkeras på anordnade platser"): two rule sets (QA 25 Oct: Täby Värtavägen, Danderyd Källvägen)
  // not "Med avvikelse från bestämmelserna i 1 § får fordon på sträckan inte parkeras …": a ban on the same stretch (QA 12 Nov round 18: Örnsköldsvik)
  const exceptionPart = /(?:inte|ej) (?:stannas eller )?parkeras/i.test(t) && /(?:trots förbudet|med avvikelse från (?:bestämmelserna|förbudet) i (?:\d+\s*§|paragraf \d+|första stycket))[^.]*får (?:(?:på|i) [^.]{3,200}? )?(?:fordon|personbil)(?![^.]*(?:inte|ej) parkeras)[^.]*parkeras?\b/i.test(body.replace(/\s+/g, ' ')); /* also "Trots förbudet i 1 § får på Näsbyvägens norra sida … fordon parkeras" (sweep findings batch 14: Täby) */ // the raw text: ruleText drops "Med avvikelse från bestämmelserna i 1 §" (QA 2 Nov: Timrå Källvägen got the street ban on its bays; "får fordon parkera", QA 3 Nov: Norrtälje Parkstigen)
  if (exceptionPart) return true;
  // "4 § Trots tillåtelsen i 1 § får fordon inte parkeras den 21:a dagen i månaden klockan 09.00 - 12.00" names no place of its own: it is a
  // rule for all the places of 1 §, not a second rule set (QA 7 Nov: Norrköping's City-P texts list many sides, ~650 lines stayed grey)
  const sameParts = samePlaceExceptions(t);
  // "Övrig tid får fordon inte parkeras" is the same place's other hours, not a second rule set (QA 8 Nov round 7: Täby Åkerbyvägen lost its night ban)
  return places > 1 || colours > 1 || (sides > 1 && (t.match(/(?<![Öö]vrig tid )får (?:fordon|endast|personbil)/g) || []).length - sameParts > 1); // places marked in several colours with different rules (Norrtälje Campus Roslagen)
}

// Rules the text gives, in segment form
function fromText(r) {
  const o = {};
  if (r.bans.length) o.f = dedupe(r.bans);
  if (r.limits.length) o.l = dedupe(r.limits);
  if (r.allowOnly.length) o.aw = dedupe(r.allowOnly);
  if (r.dp && r.dp.length) o.dp = dedupe(r.dp);
  if (r.reserved) o.v = r.reservedFor || 'reserverad';
  if (r.reserved && r.reservedFor === 'rörelsehindrade' && r.reservedLimit && !o.l) o.l = [{ a: 0, b: 1440, max: r.reservedLimit }]; // the permit holders' longest stay (QA 10 Dec: Sala)
  if (r.purpose.length) { o.v = o.v || 'lastning'; o.k = r.purpose; if (r.otherAllowed) o.ko = 1; }
  if (r.reserved && !r.purpose.length && (r.otherAllowed || r.reservedOpenOutside) && !r.reservedSeason && r.reservedWindows.length && (o.v !== 'rörelsehindrade' || r.reservedOpenOutside /* a disabled bay only when the text says "Övrig tid får fordon parkeras" in so many words (sweep findings batch 6) */)) { const oh = outsideHours(r.reservedWindows); if (oh && oh.length) o.o = oh; } // reserved only at the stated hours; other times open to all (QA 11 Nov round 14: Tyresö Radiovägen)
  // reserved in a season only ("får endast motorcykel och moped parkeras under tiden 1 april - 30 september"): open to all the rest of the year, as the
  // engine does for Stockholm (sweep findings batch 5: Vänersborg, Simrishamn, Upplands-Bro motorcycle and motorhome bays were reserved all year)
  if (r.reserved && !r.purpose.length && r.otherAllowed && r.reservedSeason && o.v !== 'rörelsehindrade' && !r.limits.length && !r.allowOnly.length) o.o = [{ a: 0, b: 1440, m: r.openSeason || complement(r.reservedSeason) }];
  return o;
}
const hasRules = (o) => !!(o.f || o.l || o.aw || o.v || o.k || o.dp);

// Compare two rule sets on a sampled week (weekday × day type × 15 min): at every instant the stricter set bans at least
// as much and allows at most as long. Seasons and week parity are ignored (a window with them counts as active).
const CTX = [[1, 'vardag'], [2, 'vardag'], [3, 'vardag'], [4, 'vardag'], [5, 'vardag'], [5, 'fore'], [6, 'fore'], [7, 'helgdag'], [1, 'helgdag']];
const active = (w, wd, dt, min) => (w.w ? w.w === wd : w.dt ? w.dt.includes(dt) : true) && (w.a <= w.b ? min >= w.a && min < w.b : min >= w.a || min < w.b);
function stateAt(r, wd, dt, min) {
  const banned = (r.f || []).some((w) => active(w, wd, dt, min)) || ((r.aw || []).length > 0 && !(r.aw || []).some((w) => active(w, wd, dt, min)));
  const max = Math.min(Infinity, ...(r.l || []).filter((w) => active(w, wd, dt, min)).map((w) => w.max));
  return { banned, max };
}
// 'equal' | 'stricter' (text at least as strict everywhere) | 'looser' | 'mixed'
function compare(t, s) {
  let ge = true, le = true;
  for (const [wd, dt] of CTX) for (let min = 0; min < 1440; min += 15) {
    const a = stateAt(t, wd, dt, min), b = stateAt(s, wd, dt, min);
    if (!a.banned && b.banned) ge = false; if (a.banned && !b.banned) le = false;
    if (!a.banned && !b.banned) { if (a.max > b.max) ge = false; if (a.max < b.max) le = false; }
  }
  return ge && le ? 'equal' : ge ? 'stricter' : le ? 'looser' : 'mixed';
}
const dedupe = (ws) => { const seen = new Set(); return ws.filter((w) => { const k = JSON.stringify(w); if (seen.has(k)) return false; seen.add(k); return true; }); };

const unread = new Map();
const dtTally = new Map();
const plainAllDay = (w) => w.a === 0 && w.b === 1440 && !w.w && !w.dt && !w.m && !w.nw && !w.dm && !w.p && !w.wk;
const unreadExemptionOnly = (r, s, multi) => !multi && !s.u && !s.v && r.bans.length === 1 && plainAllDay(r.bans[0]) && !r.limits.length && !r.allowOnly.length && !r.reserved && r.unread.length > 0
  && r.unread.every((u) => /^(?:förbudet gäller (?:inte|ej)\b|under tiden [^.]*får fordon dock parkeras)/i.test(u) && /(?:klockan|kl\.?)\s*\d|\b(?:måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december)/i.test(u)
    && !/\bparkering|plats|högst|\bmax\b/i.test(u)) // an exemption for marked bays ("Förbudet gäller inte markerade parkeringsplatser där parkering är tillåten högst 30 min") is the bay's own rule: the line is right
  && (s.f || []).some((w) => !w.ov) && !(s.f || []).some((w) => !w.ov && plainAllDay(w));
const pattern = (s) => s.toLowerCase().replace(/\d{1,2}[.:]\d{2}/g, 'HH.MM').replace(/\b\d+\b/g, 'N').replace(/\b[A-ZÅÄÖ][a-zåäö]+(?:gatan|vägen|gränd|plan|torget|stigen|gången|leden|backen)\b/gi, 'GATAN').slice(0, 140);

const idx = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
const tot = { cities: 0, segs: 0, withText: 0, noText: 0, err: 0, expired: 0, fullyRead: 0, partlyRead: 0, uFilled: 0, verified: 0, strictened: 0, disputed: 0, uStill: 0, textNoRule: 0, multi: 0 };
fs.mkdirSync(path.join(dir, 'check'), { recursive: true });
for (const row of idx.cities) {
  if (only && !only.has(row.id)) continue;
  const cacheFile = path.join('rdt/texts', `${row.kommunkod}.jsonl.gz`);
  if (!fs.existsSync(cacheFile)) continue;
  const texts = new Map();
  for (const l of zlib.gunzipSync(fs.readFileSync(cacheFile)).toString().split('\n')) if (l) { const r = JSON.parse(l); texts.set(r.c, r); }
  const file = path.join(dir, `${row.id}.json`);
  const c = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the municipality's tariff regulation, when one text in force states its named tariffs (tariffsFromText); two such texts: none is used
  let tariffs = null; { let n = 0; for (const rec of texts.values()) { if (!rec.body || rec.err || expired(rec, today)) continue; const t = tariffsFromText(ruleText(rec.body) || ''); if (t) { tariffs = t; n++; } } if (n !== 1) tariffs = null; }
  const st = { segs: c.segments.length, withText: 0, noText: 0, err: 0, expired: 0, fullyRead: 0, partlyRead: 0, uFilled: 0, verified: 0, strictened: 0, disputed: 0, uStill: 0, textNoRule: 0, multi: 0 };
  const lines = [];
  let changed = 0;
  { // exact duplicates (same citation, geometry and rules): Pelle's converter repeats some (Ljungby: 7,419 copies of 50 disabled bays)
    const seen = new Set(); const keep = [];
    for (const s of c.segments) { const k = s.c + JSON.stringify(s.g) + JSON.stringify([s.f, s.l, s.v, s.aw, s.t, s.k]); if (seen.has(k)) { changed++; continue; } seen.add(k); keep.push(s); }
    st.dupes = c.segments.length - keep.length; if (APPLY) c.segments = keep;
  }
  const parsed = new Map();
  const ruleSets = new Map(); // citation -> number of distinct rule sets among its segments (Pelle split one text into parts)
  { const m = new Map(); for (const s of c.segments) { if (!m.has(s.c)) m.set(s.c, new Set()); m.get(s.c).add(JSON.stringify([canon(ownBans(s)), canon(s.l), canon(s.aw), s.v || null])); } for (const [k, v] of m) ruleSets.set(k, v.size); }
  for (const s of c.segments) {
    const rec = texts.get(s.c);
    if (!rec) { st.noText++; continue; }
    if (rec.err || !rec.body) { st.err++; continue; }
    st.withText++;
    // A regulation that only ends another one ("… (1781 2000 : 228) om parkering max 10 min på Nya Kyrkogatan ska upphöra att gälla.") carries no rule: its line ends the
    // day it took effect, and rdt-temp drops it like any ended regulation (sweep findings batch 14: Kristinehamn Nya Kyrkogatan showed the repealed 10 minutes)
    if (repealOnly(rec.body) && rec.from && rec.from < today) { st.repealOnly = (st.repealOnly || 0) + 1; if (APPLY && s.to !== rec.from) { s.to = rec.from; changed++; } continue; }
    const periodEnd = datedPeriodEnd(rec.body); // a temporary rule whose dated periods have all ended (QA 14 Nov round 24)
    const pEnd = periodEnd || oneOffEnd(s.c, parseRegulation(rec.body).bans); // a ban on named weekdays and dates without a year: the dates of the regulation's own year
    if ((endDay(rec) !== rec.to ? endDay(rec) <= today : expired(rec, today)) || (pEnd && pEnd < today)) {
      st.expired++;
      lines.push(`| ${s.c} | ${s.n} | expired ${rec.to || pEnd} | ${s.u ? 'already uncertain' : 'now uncertain'} |`);
      // A ban for dated days that are all over ("Förbudet gäller 18 juli 2019 – 21 juli 2019", "fredag 11 december - 11 december" of the regulation's year) and nothing
      // else in the text (no permission, limit, fee or bay that could outlive the dates): the line gets the last day as its end, and rdt-temp drops it like any
      // ended regulation instead of leaving it grey for good (sweep findings batch 10: Kalix Älvängsvägen ×3, Helsingborg Folkskolegatan, Västervik, Simrishamn)
      if (APPLY && pEnd && pEnd < today && !(s.to && s.to <= pEnd)) { const r0 = parseRegulation(rec.body); if (!r0.permitted && !r0.limits.length && !r0.reserved && !r0.feeWindows && !r0.taxa && !r0.allowOnly.length && !r0.dp.length && !s.t && !s.l && !s.v && !/avgift|taxa/i.test(ruleText(rec.body) || '')) { /* a fee or a bay beside the dated ban stays (Solna Jungfrudansen) */ s.to = pEnd; changed++; st.datedOver = (st.datedOver || 0) + 1; } }
      if (APPLY && !s.u) { s.u = 1; s.ex = 1; changed++; }
      continue;
    }
    // Facts read straight from the text, independent of how much of it the parser understands (18 Oct review):
    if (APPLY) {
      const body = rec.body.replace(/\s+/g, ' ').replace(/med avvikelse från [^,.]*?trafikföreskrifter[^,.]*? om [^,.]*,/gi, ' ').replace(/(?:ger|ge) (?:inte|ej) rätt att[^.]*/gi, '').replace(/där det (?:enligt [^.]*?)?är förbjudet att stanna (?:eller|och) parkera[^.]*/gi, ''); // boilerplate about other bans
      // validity: a regulation not yet in force, or one that ends later, is dated on the segment (the app honours fr/to)
      const fr = startDay(rec.from, today); // not a start date far in the future: a slip (Gävle 2180 2010-577 "3010")
      const to = endDay(rec);
      if ((s.fr || null) !== fr) { if (fr) s.fr = fr; else delete s.fr; changed++; }
      if ((s.to || null) !== to) { if (to) s.to = to; else delete s.to; changed++; }
      // fee: "mot avgift" in the text and no fee table known → unknown fee (orange "see sign"), never free
      // a fee named only in the sentence that repeals the old regulation ("… (0780 2009:00663) om parkering utan avgift på Trädgårdsgatan ska
      // upphöra att gälla") is not a fee here (QA 17 Nov round 32: Växjö Trädgårdsgatan 5 min bay drawn "fee – see the sign")
      const feeBody = dropRepealSentences(body);
      if (s.fu && !s.t && /avgift/i.test(body) && !/avgift/i.test(feeBody)) { delete s.fu; s.t = 0; changed++; st.feeRepealOnly = (st.feeRepealOnly || 0) + 1; }
      if (!s.t && (/avgift/i.test(feeBody) || /\benligt taxa \d+,? får fordon parkeras\b/i.test(feeBody.replace(/\s+/g, ' '))) /* "enligt kartbild och enligt taxa 1 får fordon parkeras": a fee without the word (sweep: Lidköping ×9 shown free) */ && !/utan avgift|avgiftsfri|ingen avgift|avgift(?:en)? (?:ska|skall|behöver) (?:inte|ej)(?! (?:erläggas|betalas) av (?:rörelsehindrad|boende))/i.test(dropOtherTimeFree(dropFreeFirstHours(body.replace(/[^.]*lokala trafikföreskrifter\s*\([^.]*/gi, ''))))) { if (s.t !== null) { s.t = null; changed++; } if (!s.fu) { s.fu = 1; changed++; } st.feeUnknown = (st.feeUnknown || 0) + 1; } // "Första två timmarna är avgiftsfria med e-biljett" is a discount, not free parking (QA 13 Nov round 21: Huddinge Sjödalsvägen)
      // The register drew "vardagar, utom (vardag|dag) före sön- och helgdag" as Saturdays only (it read the day after "utom"): when the
      // text names that day type only after "utom", the rule is for ordinary weekdays (Mon–Fri). A weekday before "utom" ("tisdagar, utom …")
      // can't be drawn from the register's day types, so the line goes grey (QA 19 Nov round 40: Sandviken Skogsfruvägen, Timrå, Härnösand)
      { const rs = [...(s.f || []), ...(s.l || [])], k = !s.rx && !s.u && rs.length && rs.every((w) => !w.w && w.dt && w.dt.length === 1 && w.dt[0] === 'fore') ? utomForeOnly(body) : null;
        if (k === 'weekday') { s.u = 1; s.ux = 1; changed++; st.utomGrey = (st.utomGrey || 0) + 1; }
        else if (k === 'vardag') { for (const w of rs) w.dt = ['vardag']; changed++; st.utomFore = (st.utomFore || 0) + 1; } }
      // Rules of the regulation this one REPLACES, read by the register from the sentence that names it ("… träder i kraft den 1 mars 2024, då … (0780 2020:31) om parkering
      // tillåten under högst 4 tim i följd på Arenastaden i Växjö ska upphöra att gälla"): a limit whose length stands only there, and a disabled bay named only there, are
      // not this text's (sweep findings batch 14: Växjö Arenastaden 4 h, Västra Esplanaden 15 min, Vellinge Falsterbovägen 12 h, Ystad Hamngatan 10 min beside the text's
      // 15, Åstorp Esplanaden a disabled bay with 15 min beside the text's 1 h, Täby Attundagränd and Näsbyvägen disabled bays)
      { const nl = limitsOnlyInRepeal(rec.body, s.l); if (nl) { if (nl.length) s.l = nl; else delete s.l; s.rx = 1; changed++; st.repealLimit = (st.repealLimit || 0) + 1; } }
      if (s.v && reservationOnlyInRepeal(rec.body, s.v)) { delete s.v; delete s.o; s.rx = 1; changed++; st.repealReserved = (st.repealReserved || 0) + 1; }
      // parking disc
      if (/parkeringsskiva|p-skiva/i.test(body) && !s.ps) { s.ps = 1; changed++; }
      // "personbil" is a vehicle class, not a reservation
      if (s.v === 'personbil') { delete s.v; changed++; }
      // "Tillåtelsen gäller endast lätt lastbil och personbil klass I": every car may park, the register's truck reservation goes (QA 10 Dec: Västerås)
      if (s.v === 'lastbil' && lightTruckAndCar(rec.body)) { delete s.v; delete s.o; s.rx = 1; changed++; st.lightTruckCar = (st.lightTruckCar || 0) + 1; }
      // "avgiften behöver inte erläggas av rörelsehindrad" is a fee exemption, not a reservation for disabled permit holders
      if (s.v === 'rörelsehindrade' && !/(?:endast|enbart)[^.]{0,60}rörelsehindr|reserverad/i.test(body) && /(?:behöver inte|ej|inte) (?:erläggas|betalas)[^.]{0,80}rörelsehindr|rörelsehindr[^.]{0,80}(?:behöver inte|utan avgift|avgiftsfri|inte betala)/i.test(body)) { delete s.v; changed++; st.notReserved = (st.notReserved || 0) + 1; }
      // a stopping ban ("får fordon inte stannas", "förbud att stanna") is stricter than a parking ban: the card says so
      // judged on the operative text when it can be cut out: the title ("… om förbud att stanna eller parkera på X") and the sentence about the regulation this one replaces
      // made plain parking bans ("får fordon inte parkeras") stopping bans (sweep findings batch 8: Gävle Glaciärvägen, Eskilstuna Munktellsgatan, Skellefteå, Nynäshamn, Helsingborg)
      const sbHit = stoppingBan(body, ruleText(rec.body));
      if (sbHit && s.f && s.f.some((w) => !w.ov) && !s.sb) { s.sb = 1; changed++; st.sbSet = (st.sbSet || 0) + 1; }
      if (s.sb && !sbHit) { delete s.sb; changed++; st.sbCleared = (st.sbCleared || 0) + 1; } // a parking ban the register marked as a stopping ban (QA 8 Nov: Kiruna, Linköping, Upplands Väsby, Karlstad)
    }
    if (!parsed.has(s.c)) parsed.set(s.c, { r: ((r) => { r.feeWindows = feeWeekdayAsDayType(weekdaysAsDayTypes(r.feeWindows), r.bans, r.allowOnly); return r; })(parseRegulation(rec.body)), multi: multiPart(rec.body) || ruleSets.get(s.c) > 1 }); if (parsed.get(s.c).r.bayPart) parsed.get(s.c).multi = true; // a bay for permit holders on a named part of the street: a text with several places (sweep findings batch 14: Täby centrum)
    const { r, multi } = parsed.get(s.c);
    const full = r.unread.length === 0 && ruleText(rec.body);
    // a disabled bay whose text gives the permit holders a longest stay ("får fordon som används av rörelsehindrade … parkeras under högst 2 tim i följd") and the
    // line has no limit: the limit is laid on, at all hours (adding a limit never relaxes a line; QA 10 Dec: Sala Norrbygatan 1981 2022-10, 21 bays)
    if (APPLY && r.reservedLimit && s.v === 'rörelsehindrade' && !s.l && !s.u) { s.l = [{ a: 0, b: 1440, max: r.reservedLimit }]; s.rx = 1; changed++; st.reservedLimit = (st.reservedLimit || 0) + 1; }
    // the text has a time limit whose length it never states ("Tidsbegränsningen gäller vardag … 08.00 - 16.00"): only the sign knows,
    // so a segment without a limit of its own goes grey (QA 4 Nov: Tyresö, Gävle showed free parking or a register ban)
    if (r.limitUnknown && !s.u && !s.l && !s.v) { st.limitUnknown = (st.limitUnknown || 0) + 1; lines.push(`| ${s.c} | ${s.n} | limit length not in text | now uncertain |`); if (APPLY) { s.u = 1; changed++; } }
    // "Avgift – se skylten" (fu: a fee, but the rate is in another regulation) charged around the clock in the app, although
    // the text gives the fee hours (owner 24 Oct: Norrköping Torggatan/Fleminggatan said "fee" on a Saturday night).
    // The hours become a fee entry with an unknown price (null = "see the sign"), free outside them: <kommun>999*100+n.
    if (APPLY && emptyFeeTable(c.taxa, s.t)) { s.t = null; s.fu = 1; changed++; st.emptyFeeTable = (st.emptyFeeTable || 0) + 1; } // a fee table without hours: "fee – see the sign", in the text's fee hours when it gives them (next rule)
    if (r.feeWindows && (s.t == null || Math.floor(s.t / 100) === +c.kommunkod * 1000 + 999) && s.fu && APPLY && !r.unread.some((u) => /avgift|taxa/i.test(u)) && feeHourSentences(rec.body) <= 1) { // one fee rule in the text, even for several stretches
      const fws2 = r.feeWindows.filter((w) => !w.w && !w.p && !w.dm && !w.nw && !w.dd && !w.wk).flatMap((w) => (w.a < w.b ? [w] : [{ ...w, b: 1440 }, { ...w, a: 0 }]));
      const periods = fws2.map((w) => clean({ days: w.dt || ['vardag', 'fore', 'helgdag'], start: w.a, end: w.b, price: 0, m: w.m })).map((p) => ({ ...p, price: null }));
      if (periods.length && fws2.length >= r.feeWindows.length) {
        c.taxa ||= {};
        const b0 = +c.kommunkod * 1000 + 999, sig = JSON.stringify(periods);
        let id = Object.keys(c.taxa).map(Number).find((k) => Math.floor(k / 100) === b0 && JSON.stringify(c.taxa[k].periods) === sig);
        if (!id) { let n = 1; while (c.taxa[b0 * 100 + n]) n++; id = b0 * 100 + n; c.taxa[id] = { periods, label: 'Taxa enligt skylten', otherTime: 0 }; }
        if (s.t !== id) { s.t = id; changed++; st.feeHoursSign = (st.feeHoursSign || 0) + 1; } // also re-derived when an earlier run's "see the sign" entry no longer matches the text (QA 13 Nov round 22: Nacka Tor Boijes gata)
      }
    }
    // The municipality's own tariff regulation states the named tariff's rate ("Taxa gul: 6 kronor/timma klockan 08.00 - 18.00 vardag utom dag före sön- och helgdag,
    // 2 kronor/timma övrig tid, max 40 kronor/dygn") and the street's text names that tariff ("Avgiften enligt taxa Gul eller boendekort"): the tariff is the line's
    // fee table, whole when the text gives no fee hours of its own or says the fee holds on every day ("Avgiftsplikten gäller vardag samt sön- och helgdag"), and cut
    // to the text's fee hours when it gives them. Not for grey lines, bays, a text whose fee sentence is unread, or fee days that leave a day type out (sweep
    // findings batch 13: Mölndal's "taxa gul" streets were free in the evening, at night and on Sundays; "taxa övrigt" and "taxa röd" were "fee – see the sign")
    if (APPLY && tariffs && !s.u && !s.v && !r.unread.some((u) => /avgift|taxa/i.test(u)) && !r.reserved && !r.purpose.length) {
      const rule = ruleText(rec.body) || '', tf = tariffs[tariffNameInText(rule)], fd = feeDaysOnly(rule);
      const sameW = (x, y) => x.length === y.length && x.every((w, i) => JSON.stringify([w.dt || null, w.a, w.b]) === JSON.stringify([y[i].dt || null, y[i].a, y[i].b]));
      const limitHours = r.feeWindows && r.limits.length && sameW(r.feeWindows, r.limits) && !feeHourSentences(rec.body); // the "fee hours" are only the limit's ("Villkoret gäller vardag … 07.00 - 18.00" after "högst 2 timmar"): the fee itself has no hours in the text, the tariff's hold (independent check, 1 Dec: Mölndal Toltorpsgatan)
      const wins = fd ? (fd.length === 3 ? [] : null) : (limitHours ? [] : (r.feeWindows || []));
      const tb = tf && wins && tariffTable(tf, wins);
      if (tb) {
        const b0 = +c.kommunkod * 1000 + 998, sig = JSON.stringify(tb); c.taxa ||= {};
        let id = Object.keys(c.taxa).map(Number).find((k) => Math.floor(k / 100) === b0 && JSON.stringify(c.taxa[k]) === sig);
        if (!id) { let n = 1; while (c.taxa[b0 * 100 + n]) n++; id = b0 * 100 + n; c.taxa[id] = tb; }
        if (s.t !== id || s.fu || s.pv) { s.t = id; delete s.fu; delete s.pv; changed++; st.tariff = (st.tariff || 0) + 1; }
      }
    }
    // (the block above runs before the fully-read gate: one unread sentence about something else must not keep the fee around the clock, QA 8 Nov: Sundbyberg, Östersund, Nacka)
    // a permission for one season only ("får fordon parkeras under tiden 1 oktober - 30 april") that says nothing about the rest of the year:
    // the line can't show summer as free or as banned, so it is grey (QA 14 Nov round 25: Skellefteå Hörnellgatan, Kanalgatan, Södra Järnvägsgatan)
    // the hours and days of the limit, from the text, when the line holds the same limit more widely (limitsFromText). Not for bays (the limit is the permit holders'),
    // not for grey lines, and not when an unread sentence may be about a limit or other hours
    if (APPLY && !s.u && !s.v && s.l && r.limits.length && !r.textSlip && !r.unread.some((u) => /högst|\btim|\bmin|dygn|tidsbegr|övrig|^villkor|^tillåtelsen gäller/i.test(u))) { const nl = limitsFromText(s.l, r.limits); if (nl) { s.l = nl; s.rx = 1; changed++; st.limitHours = (st.limitHours || 0) + 1; } }
    // the line's limit is the permit holders' exception to the place's own signed time, which the text does not give (permitHolderLimit): grey for an ordinary car (QA 28 Nov: Landskrona, Kungsbacka)
    { const ph = permitHolderLimit(rec.body); if (ph && !s.v && (s.l || []).length && s.l.every((l) => l.max === ph)) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.permitHolderLimitGrey = (st.permitHolderLimitGrey || 0) + 1; } if (s.u) st.uStill++; if (!full) st.partlyRead++; else st.fullyRead++; continue; } }
    if (r.textSlip && !s.v) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.slipGrey = (st.slipGrey || 0) + 1; } if (s.u) st.uStill++; st.partlyRead++; continue; } // the same day type twice with overlapping hours: a slip in the text, the line can't be trusted either way (QA 16 Nov round 30: Hässleholm Tredje Avenyen, Helsingborg Gasverksgatan)
    // a cleaning day per side in one sentence ("får fordon inte parkeras - på X sydvästra sida tisdag, och - på X nordvästra sida onsdag mellan klockan 8 och 11 under perioden
    // 1 november - 15 maj"): one line cannot hold which side has which day, and a line without the bans lets cars stand on the cleaning morning: grey "check the sign"
    // (sweep findings batch 14: Täby Nytorpsvägen had no cleaning ban at all, Attundagränd was a disabled bay from the replaced regulation)
    // hours for one of the two sides a ban names ("På X båda sidor … får fordon inte parkeras. 2 § Förbudet på X västra sida gäller vardagar … 07.00 - 17.00"): one line cannot hold
    // which side it is; with the hours on both sides the all-day side is open outside them: grey "check the sign" (project 3 batch 2: Karlskrona Fänkålsgatan, Svedala ×2)
    // several places with a limit each, named by paragraph ("Tillåtelsen i 1 § och 2 § gäller parkering i högst 30 minuter … 5 § Tillåtelsen gäller parkering i högst 1 timma"): grey
    if (r.placeLimits) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.placeLimitsGrey = (st.placeLimitsGrey || 0) + 1; } if (s.u) st.uStill++; if (!full) st.partlyRead++; else st.fullyRead++; continue; }
    if (r.sideHours) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.sideHoursGrey = (st.sideHoursGrey || 0) + 1; } if (s.u) st.uStill++; if (!full) st.partlyRead++; else st.fullyRead++; continue; }
    // a street ban whose marked bays have a limit of their own ("får fordon inte stannas eller parkeras. … Förbudet gäller inte markerade parkeringsplatser där parkering är
    // tillåten högst 30 min i följd") on a line that holds only the bays' limit: where the bays end and the ban begins is not in the data, and the line answered "30 min" for the
    // whole street: grey (project 3 batch 2: Sjöbo Norregatan, Katrineholm Stora Malmsvägen ×3)
    if (!multi && bayLimitInsideBan(r, s)) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.bayLimitGrey = (st.bayLimitGrey || 0) + 1; } if (s.u) st.uStill++; st.partlyRead++; continue; }
    if (r.sideDays) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.sideDaysGrey = (st.sideDaysGrey || 0) + 1; } if (s.u) st.uStill++; if (!full) st.partlyRead++; else st.fullyRead++; continue; }
    if (r.seasonOnly && !s.v && !(s.f || []).some((f) => f.a === 0 && f.b === 1440 && f.m && !f.w && !f.dt)) { if (APPLY && !s.u) { s.u = 1; s.ux = 1; changed++; st.seasonOnlyGrey = (st.seasonOnlyGrey || 0) + 1; } if (s.u) st.uStill++; if (!full) st.partlyRead++; else st.fullyRead++; continue; }
    if (!full) { st.partlyRead++; for (const u of r.unread) { const p = pattern(u); const e = unread.get(p) || { n: 0, ex: u.slice(0, 200), c: s.c }; e.n++; unread.set(p, e); } if (s.u) st.uStill++; 
      // a multi-part text with an unread sentence: a cleaning/market-day ban the parser did read but the line lacks can't be placed, and
      // missing it would be looser: grey, as for fully read multi-part texts (QA 14 Nov round 23: Täby Flygkårsvägen 0160 2022-76 had no Thursday ban)
      if (APPLY && multi && !s.u && !ownBans(s).some(plainAllDay) /* a line that is banned at all hours cannot be looser for lacking the cleaning day (batch 14: Täby Perrongvägen's street ban) */) { const tt = fromText(r), win = (w) => `${w.w || 0}:${w.a}-${w.b}`; if ((tt.f || []).some((w) => (w.w || w.nw || w.dm) && !(s.f || []).some((f) => !f.ov && win(f) === win(w)))) { s.u = 1; s.ux = 1; changed++; st.multiGrey = (st.multiGrey || 0) + 1; st.uStill++; } }
      // Bans the parser DID read are still added when some other sentence was unread: adding a ban never relaxes a line. Not when the
      // unread sentence qualifies a rule ("Förbudet gäller …", "Tillåtelsen …", "Tidsbegränsningen …", "Övrig tid …", "Trots …"), not for
      // multi-part texts, and never an unqualified all-day ban (QA 8 Nov: Vaxholm Hamngatan lost "Fordon får dock inte parkeras tisdag
      // 0–8" to an unread fee sentence; ~20 Täby cleaning bans were lost to "Parkering ska ske vinkelrätt mot färdriktningen")
      // The day types of windows the parser read and the line already holds with the same hours: the text's wider day types (plain "vardagar" is
      // Mon–Sat, "vardagar och vardag före sön- och helgdag", a list of all three) replace the register's. Not when an unread sentence may
      // restate that rule's days (sweep findings batch 4: Kalmar Larmgatan had its limit on Saturdays only, Burlöv Svenshögsvägen on Sundays only)
      if (APPLY && !multi && !s.u) { const nf = nthWeekdayFromText(s.f, r.bans); if (nf) { s.f = nf; s.rx = 1; changed++; st.nthWeekday = (st.nthWeekday || 0) + 1; } } // the register's weekly twin of an n-th weekday ban (sweep findings batch 5: Hässleholm)
      if (APPLY && !multi && !s.u) for (const [k, src, guard] of [['f', r.bans, /^förbudet gäller/i], ['l', r.limits, /^(?:tidsbegränsningen|villkoret|tillåtelsen) gäller/i]]) {
        if (r.unread.some((u) => guard.test(u))) continue;
        const nw = dayTypesFromText(s[k], src, false, true); if (nw) { s[k] = nw; s.rx = 1; changed++; st.dayTypes = (st.dayTypes || 0) + 1; }
      }
      // An unread sentence about the permission ("Tillåtelsen gäller inte under tiden då Storgatan är gågata", "Villkoret gäller … 06.00 - 22.00" for a
      // vehicle class) says nothing about a ban that has its own hours in its own sentence ("Parkering är dock förbjuden vardagar mellan klockan
      // 06.00 – 09.00"): such a ban is added too; an all-day ban is not (sweep findings batch 4: Borgholm Storgatan, Öckerö Lappesandsvägen were free then)
      const softUnread = r.unread.some((u) => /^(?:tillåtelse|tidsbegränsning|villkor)/i.test(u));
      if (APPLY && !multi && !s.u && !s.v && r.bans.length && !r.unread.some((u) => /^(?:förbud|övrig tid|under tiden|trots)|totalvikt|bruttovikt|lastbil|tung|buss|släp|husbil|klass (?:ii|2)/i.test(u))) { // an unread sentence about heavy vehicles may be the subject of the ban (Burlöv)
        const sigB = (w) => JSON.stringify([w.w || 0, w.nw || 0, w.dm || 0, w.dt || null, w.a, w.b, w.m || null, w.p || null]); const have = new Set((s.f || []).map(sigB));
        const add = r.bans.filter((w) => !(w.a === 0 && w.b === 1440 && !w.w && !w.dt && !w.nw && !w.dm) && !(softUnread && w.a === 0 && w.b === 1440) && !have.has(sigB(w))
          && !(w.dt && w.dt.every((d) => (s.f || []).some((q) => (q.dt || ['vardag', 'fore', 'helgdag']).includes(d) && sigB({ ...q, dt: null }) === sigB({ ...w, dt: null }))))); // already held as one window per day type (Mölndal)
        if (add.length) { s.f = [...(s.f || []), ...add]; s.rx = 1; changed++; st.partialBans = (st.partialBans || 0) + 1; }
      }
      // A plain all-day ban whose exemption the parser cannot read ("Förbudet gäller inte 3:e måndagen i månaden klockan 8-18", "Under tiden onsdag
      // klockan 08-16 får fordon dock parkeras", "Förbudet gäller inte fordon på östra sidan 1 maj - 1 oktober") while the line has no all-day ban: the
      // register has made the exemption's hours the ban's, so the line is free when the text bans. Grey until the exemption is read (sweep waves
      // 13–27: Helsingborg F M Franzéns gata, Borlänge Musikanten, Ovanåker Östra Kyrkogatan)
      // A bay the parser DID read as reserved at all hours for a vehicle or a group ("får endast personbil klass II parkeras", "… skall vara laddplats") while another
      // sentence is unread (a fee detail, the same bay worded twice): reserving never relaxes a line, so the reservation is added, as read bans are. Not when an unread
      // sentence may open the place to other cars or other hours, and not when the text also lets every car park somewhere (sweep findings batch 8: Ängelholm's motorhome
      // bays on Klittervägen, Helsingborgsvägen and Valhallsvägen and Kungsbacka's charging bays in Parkeringshus Linden gave every car the bay's limit)
      if (APPLY && !multi && !s.u && !s.v && !s.f && !s.aw && reservedBesideUnread(r)) { s.v = r.reservedFor || 'reserverad'; s.rx = 1; changed++; st.partialReserved = (st.partialReserved || 0) + 1; }
      // a ban sentence qualifying the permission the parser cannot read ("Parkering är dock förbjuden under tiden udda datum klockan 06.00"): a line with no ban
      // of its own and no reservation shows parking when the text bans it, so it goes grey (QA 5 Dec: Örebro Slottsgatan 1880 2017-01216)
      if (APPLY && r.banUnread && !s.u && !s.v && !ownBans(s).length) { s.u = 1; s.ux = 1; changed++; st.banUnreadGrey = (st.banUnreadGrey || 0) + 1; st.uStill++; }
      // a group's bay whose other-time permission ("Övrig tid är parkering tillåten i högst 30 minuter") is unread: the line shows the permission all day, also in the
      // group's hours, so it goes grey (QA 8 Dec: Huddinge Byggmästarvägen 0126 2022-243)
      if (APPLY && r.reservedOtherTimeUnread && !s.u && !s.v && !ownBans(s).length) { s.u = 1; s.ux = 1; changed++; st.reservedOtherGrey = (st.reservedOtherGrey || 0) + 1; st.uStill++; }
      if (APPLY && !multi && reservedVehicleBesidePermission(r) && !s.u && !s.v && !ownBans(s).length) { s.u = 1; s.ux = 1; changed++; st.reservedPermitGrey = (st.reservedPermitGrey || 0) + 1; st.uStill++; } // a vehicle's bay beside a permission, a sentence unread (daily measure 23 Dec: Mariestad Torsö)
      if (APPLY && unreadExemptionOnly(r, s, multi)) { s.u = 1; s.ux = 1; changed++; st.exemptGrey = (st.exemptGrey || 0) + 1; st.uStill++; }
      continue; }
    st.fullyRead++;
    // Fee hours from the text ("Avgift enligt Taxa Zon 2 … vardagar … 09.00 - 18.00") narrow a fee table that charges all day:
    // a derived fee entry <taxa>*100+n (8 digits, never a register code) with the same price in those hours only
    // (QA 19 Oct: Växjö showed fees at night and on Sundays)
    // The text states the rate ("Avgift ska betalas för parkering enligt beslutad taxa 5kr/timme och 40kr/dygn") and the line's table charges another one: the
    // municipality's register table with exactly that rate (and day cap) is the line's table (QA 27 Nov: Skövde Vasagatan showed 20 kr/tim where the text says 5)
    if (s.t && APPLY) { const id = tableForTextRate(rec.body, c.taxa, s.t); if (id) { s.t = id; changed++; st.feeRate = (st.feeRate || 0) + 1; } }
    if (r.feeWindows && s.t && APPLY) {
      const b0 = s.t >= 1e7 ? Math.floor(s.t / 100) : s.t, base = c.taxa?.[b0];
      // the text's hours replace the table's when the table has one price (all day, or hours the text narrows / gives a season to)
      const allDay = base && base.periods.length && new Set(base.periods.map((p) => p.price)).size === 1;
      const split = (ws) => ws.flatMap((w) => (w.a < w.b ? [w] : [{ ...w, b: 1440 }, { ...w, a: 0 }])); // an overnight window (18.30 - 06.30) as two (QA 8 Nov: Haninge Vega allé, Solna)
      const fws = split(r.feeWindows.filter((w) => !w.w && !w.p && !w.dm));
      let periods = fws.map((w) => clean({ days: w.dt || ['vardag', 'fore', 'helgdag'], start: w.a, end: w.b, price: base ? Math.max(...base.periods.map((p) => p.price)) : 0, m: w.m }));
      // the text names only the fee's days ("Avgiften är enligt Taxa 2, vardag utom …"): keep the table's hours, on those days only (QA 13 Nov round 22: Värnamo)
      if (base && fws.length && fws.every((w) => w.daysOnly && w.dt && !w.m)) { const days = new Set(fws.flatMap((w) => w.dt)); periods = base.periods.map((p) => clean({ ...p, days: p.days.filter((d) => days.has(d)) })).filter((p) => p.days.length); }
      if (allDay && fws.length === split(r.feeWindows).length) {
        const sig = JSON.stringify(periods);
        let id = Object.keys(c.taxa).map(Number).find((k) => Math.floor(k / 100) === b0 && JSON.stringify(c.taxa[k].periods) === sig);
        if (!id) { let n = 1; while (c.taxa[b0 * 100 + n]) n++; id = b0 * 100 + n; c.taxa[id] = clean({ periods, label: base.label, dayCap: base.dayCap }); } // keep the day cap (QA 27 Oct: Orust)
        else if (base.dayCap != null && c.taxa[id].dayCap == null) { c.taxa[id].dayCap = base.dayCap; changed++; st.dayCapKept = (st.dayCapKept || 0) + 1; } // an entry derived before the cap was carried over (Ystad "20 kr/dygn", Skövde "högst 40 kr/dygn": shown per hour without the cap)
        if (s.t !== id) { s.t = id; changed++; st.feeHours = (st.feeHours || 0) + 1; }
      }
    }
    if (r.heavyOnly && !hasRules(fromText(r))) { // the whole text only restricts heavy vehicles: no rule for cars, even when it names several places
      st.heavyOnly = (st.heavyOnly || 0) + 1;
      if (APPLY) { for (const k of ['f', 'l', 'aw', 'v', 'k', 'ko', 'u']) delete s[k]; s.hv = 1; s.rx = 1; changed++; }
      continue;
    }
    if (multi) {
      st.multi++;
      // A text with several stretches (different rules per part): the register's rules for this piece must at least appear
      // somewhere in the text. A ban hour or a time limit the text never mentions means the piece's rules can't be trusted:
      // grey "check the sign" (u, marked ux so a later run can lift it) rather than possibly wrong colours (owner, 24 Oct).
      const tt = fromText(r), win = (w) => `${w.w || 0}:${w.a}-${w.b}`; // the weekday too: an everyday 09–12 is not the text's Thursday 09–12 (QA 8 Nov: Norrtälje Grossgärdsgatan)
      const textBans = new Set((tt.f || []).map(win)), textMax = new Set((tt.l || []).map((l) => l.max)), anyText = hasRules(tt);
      const odd = anyText && (((s.f || []).filter((w) => !w.ov).some((w) => !textBans.has(win(w)) && !(w.a === 0 && w.b === 1440 && /(?:inte|ej) (?:stannas eller )?parkeras|förbjud/i.test(rec.body)))) || (s.l || []).some((l) => !textMax.has(l.max)) || (s.v && r.permitted)
        || (!ownBans(s).some(plainAllDay) && (tt.f || []).some((w) => (w.w || w.nw || w.dm) && !(s.f || []).some((f) => !f.ov && win(f) === win(w))))
        || (s.l || []).some((l) => !(l.a === 0 && l.b === 1440) && textBans.has(win(l)) && !(tt.l || []).some((x) => win(x) === win(l)))); // a limit at exactly the hours of one of the text's bans, hours no limit of the text has: the register turned the ban into a limit, so the line would allow parking when the text forbids it (daily measure 9 Dec: Täby Centralvägen 0160 2022-30, "högst 15 minuter … Mellan klockan 7.45 och 8.15 vardagar … får fordon inte parkeras" held as a 15-minute limit at 07:45-08:15) // a cleaning/market-day ban in the text that the line lacks: which part it belongs to can't be told, and missing it would be looser (QA 8 Nov: Täby allé) // a reservation on a piece of a text that also lets ordinary cars park elsewhere: which piece is reserved can't be told (Bollebygd)
      // places marked in several colours with a limit each ("högst 24 timmar … på de platser som markerats gröna", "högst 3 timmar … markerats blå", red ones for permit
      // holders) while the line holds more than one of those limits: the line is several kinds of places at once, so it stays grey (Håbo Simhallsparkeringen: the
      // independent check of 27 Nov; the limit of the green places is read since batch 14)
      // one bay of a car park that is open to every car is the permit holders' (bayPart), and the line is drawn as their bay: whether the line is the bay or the car park
      // is not in the data (project 3 batch 2: Norrtälje Brännäset would have shown the whole car park as reserved once the bay's sentence was read as a second place)
      const bayOdd = !!r.bayPart && !!s.v && r.permitted;
      const colourMix = new Set((s.l || []).map((l) => l.max)).size > 1 && new Set((rec.body.match(/markerats? (?:med )?(?:blå|grön|röd|gul|lila|orange|svart)/gi) || []).map((x) => x.toLowerCase().split(/\s/).pop())).size > 1;
      if (APPLY) { if ((odd || colourMix || bayOdd) && !s.u) { s.u = 1; s.ux = 1; changed++; st.multiGrey = (st.multiGrey || 0) + 1; } else if (!odd && !colourMix && !bayOdd && s.ux) { delete s.u; delete s.ux; changed++; } }
      // every part of the text is a plain permission ("På X norra sida, på särskilt anordnad parkeringsplats, 18 platser, får fordon parkeras. 2 § På X södra sida … 13
      // platser, får fordon parkeras"): whichever part the line belongs to, parking is allowed, so a grey line is answered as for a one-place text (sweep findings
      // batch 8: Svedala's car parks, about 16 regulations, stayed grey)
      if (APPLY && !anyText && r.permitted && !r.heavyOnly && !r.reserved && !r.purpose.length && s.u && !s.ux && !s.ex && !s.v && !s.f && !s.l && !s.aw && plainPermit(rec.body)) { delete s.u; s.rx = 1; if (!('t' in s) || s.t === null) { if (!/avgift/i.test(rec.body)) s.t = 0; } changed++; st.permitFilled = (st.permitFilled || 0) + 1; }
      // day types for a piece whose hours the text has exactly once (sweep findings batch 4: Hagfors Uddeholmsvägen, "vardagar, dock ej dag före sön- och helgdag" held as Saturdays)
      if (APPLY && !odd && !colourMix && !bayOdd && !s.u) for (const k of ['f', 'l']) { const nw = dayTypesFromText(s[k], tt[k], true); if (nw) { s[k] = nw; s.rx = 1; changed++; st.dayTypes = (st.dayTypes || 0) + 1; } }
      if (s.u) st.uStill++; continue;
    }
    const t = fromText(r);
    // "mot att avgift betalas eller högst 1 timme med parkeringsskiva": whoever pays has no limit; the register's limit is the disc option's (QA 8 Nov: Kungsbacka Skogsallén, Ängelholm Bruksgatan)
    if (APPLY && s.l && !t.l && r.feeWindows && /mot (?:att )?avgift(?: betalas| erläggs)? eller (?:under )?högst/i.test(rec.body.replace(/\s+/g, ' '))) { delete s.l; s.rx = 1; changed++; st.payOrDisc = (st.payOrDisc || 0) + 1; }
    // a text that permits parking with no further conditions, where the register has a ban or allowed hours: the text wins (QA 22 Oct:
    // Halmstad Brogatan, Huddinge Månvägen and Uppsala Granitvägen showed the fee hours or a whole day as a ban)
    if (!hasRules(t) && r.permitted && !r.heavyOnly && (s.f || s.aw) && !s.v) { st.permitOnly = (st.permitOnly || 0) + 1; if (APPLY) { for (const k of ['f', 'l', 'aw', 'dp', 'k', 'ko']) delete s[k]; delete s.u; s.rx = 1; changed++; } continue; }
    // an uncertain segment whose fully read text only permits parking (with or without a fee) and gives no other rule: the
    // text answers it (QA 27 Oct: Uppsala Valhallagatan, Sundbyberg Bergsgatan "får fordon parkeras och mot avgift" were grey)
    if (!hasRules(t) && r.permitted && !r.heavyOnly && s.u && !s.ux && !s.ex && !s.v && !s.f && !s.l && !s.aw && plainPermit(rec.body)) { st.permitFilled = (st.permitFilled || 0) + 1; lines.push(`| ${s.c} | ${s.n} | uncertain → permitted${s.fu || s.t ? ' (fee)' : ''} | filled from text |`); if (APPLY) { delete s.u; s.rx = 1; if (!('t' in s) || s.t === null) { if (!/avgift/i.test(rec.body)) s.t = 0; } changed++; } continue; }
    // A reservation the register holds on a line whose fully read text plainly lets every car park and reserves nothing ("får fordon parkeras mot avgift", "får endast
    // personbil klass I och motorcykel parkeras", "… utom på markerade bussplatser … får endast personbil parkeras"): the text wins, as it already does when it also gives a
    // limit or a ban. A disabled reservation only when no sentence of the text reserves anything for permit holders (sweep findings batch 6: Jönköping Kapellgatan,
    // Uppsala Wallingatan, Ystad Västerleden, Simrishamn Örnahusvägen, Lerum Hedeforsvägen, Mark Boråsvägen answered NO to ordinary cars)
    if (!hasRules(t) && r.permitted && !r.heavyOnly && !r.reserved && !r.purpose.length && s.v && !s.u && !s.f && !s.aw && carsPermitted(rec.body, s.v)) { st.notReservedByText = (st.notReservedByText || 0) + 1; lines.push(`| ${s.c} | ${s.n} | reserved "${s.v}" → open | the text lets every car park |`); if (APPLY) { delete s.v; delete s.o; delete s.k; delete s.ko; s.rx = 1; changed++; } continue; }
    if (!hasRules(t)) { st.textNoRule++; if (s.u) st.uStill++; continue; } // e.g. a pure fee regulation: nothing to compare
    // the line's own bans only: windows laid on it by an area-wide ban (ov: 1, rdt-overlay) or by roadworks (ov: 2, rdt-temp)
    // are not the register's reading of this text, and made every such line "text more permissive" on every run
    const ownF = (s.f || []).filter((w) => !w.ov);
    const cur = { f: s.f && ownF.length ? ownF : s.f && !ownF.length ? undefined : s.f, l: s.l, aw: s.aw, v: s.v, k: s.k };
    // day-type convention check: when both sides have exactly one window of the same kind, tally (Pelle dt → text dt)
    for (const k of ['f', 'l']) if ((cur[k] || []).length === 1 && (t[k] || []).length === 1 && !cur[k][0].w && !t[k][0].w) {
      const key = `${k} ${JSON.stringify(cur[k][0].dt || 'all')} → ${JSON.stringify(t[k][0].dt || 'all')}`; dtTally.set(key, (dtTally.get(key) || 0) + 1);
    }
    const contradictory = (o) => (o.f || []).some((w) => w.a === 0 && w.b === 1440 && !w.dt && !w.w && !w.m && !w.p && !w.dd && !w.wk && !w.nw && !w.dm) && (o.l || []).length > 0;
    const put = () => { if (contradictory(t)) { if (!s.u) { s.u = 1; s.ux = 1; changed++; st.contradictory = (st.contradictory || 0) + 1; } return; } const newBay = !s.v && !!t.v; for (const k of ['f', 'l', 'aw', 'dp', 'v', 'k', 'ko']) { if (t[k] !== undefined) s[k] = t[k]; else delete s[k]; } if (newBay && t.o) s.o = t.o; /* the open hours of a bay reserved at stated hours go with the reservation (project 0 batch 3: Orust Södra Strandvägen became reserved around the clock on the first pass) */ delete s.rd; s.rx = 1; changed++; };
    // Pelle's v: "personbil" is not a reservation (ordinary cars, or motorhomes "klass II"): the text decides
    const pelleV = cur.v === 'personbil' ? null : cur.v || null, textV = t.v || null;
    let verdict;
    if (pelleV && textV) verdict = pelleV === textV ? 'equal' : 'mixed'; // reserved either way; a different vehicle is a dispute
    else if (textV) verdict = 'stricter'; // the text reserves the curb; cars cannot park
    else if (pelleV) verdict = 'looser'; // the text does not reserve it; never relaxed automatically
    else verdict = compare(t, { ...cur, v: undefined });
    // the same ban windows (weekday, hours) but the text carries other seasons/parities: the register mis-copied the conditions
    // and the text decides (QA 8 Nov: Örebro Norra Grev Rosengatan had both bans in May–Oct, none in winter)
    const sig = (ws) => JSON.stringify((ws || []).filter((w) => !w.ov).map((w) => [w.w || 0, w.nw || 0, w.a, w.b]).sort());
    const condOf = (ws) => JSON.stringify((ws || []).filter((w) => !w.ov).map((w) => [w.p, w.m, w.dd, w.dt, w.wk]));
    if (APPLY && !s.u && verdict !== 'equal' && !pelleV && !textV && t.f && t.f.length && sig(t.f) === sig(cur.f) && condOf(t.f) !== condOf(cur.f) && !(cur.f || []).some((w) => w.dd || w.wk) && JSON.stringify(t.l || null) === JSON.stringify(cur.l || null)) { put(); st.conditions = (st.conditions || 0) + 1; continue; }
    if (s.u) {
      st.uFilled++;
      lines.push(`| ${s.c} | ${s.n} | uncertain → ${JSON.stringify(t)} | filled from text |`);
      if (APPLY && !contradictory(t)) { put(); delete s.u; if (!('t' in s) || s.t === null) { if (!/avgift/i.test(rec.body)) s.t = 0; } } // a contradictory text (all-day ban plus a limit) keeps the line grey: put() refuses it, so u must stay (the Kiruna Vänortstorget / Norrtälje Faktorigatan flap)
    } else if (verdict === 'equal') {
      st.verified++;
      // equal at every time of a week the comparison samples, but the text says more (even weeks, a season, odd dates, the
      // nth weekday): the text's windows are more precise (QA 22 Oct: Karlstad, Solna "jämna veckor" bans every week)
      const cond = (ws) => JSON.stringify((ws || []).map((w) => [w.p, w.m, w.dd, w.nw, w.dm, w.dt, w.wk])); // wk too: week-bound bans sample equal (QA 11 Nov round 14: Rättvik Knihsgatan banned every week) // dt too: a Tuesday ban "not on days before holidays" samples equal (QA 8 Nov: Norrköping Lindövägen)
      const keys = (ws) => new Set((ws || []).flatMap((w) => ['p', 'm', 'dd', 'nw', 'dm', 'dt', 'wk'].filter((k) => w[k] != null)));
      const noLoss = (a, b) => [...keys(b)].every((k) => keys(a).has(k)); // the text's windows must keep every condition the register had (QA 8 Nov: Askersund would have lost a season)
      if (APPLY && (cond(t.f) !== cond(cur.f) || cond(t.l) !== cond(cur.l)) && noLoss(t.f, cur.f) && noLoss(t.l, cur.l) && JSON.stringify([t.f, t.l]).match(/"(?:p|m|dd|nw|dm|dt|wk)":/)) { put(); st.precise = (st.precise || 0) + 1; }
      if (APPLY && limitSeasonFromBan(t, cur)) { put(); st.limitSeason = (st.limitSeason || 0) + 1; } // the register put the ban's season on the limit too: the limit holds all year (sweep wave 2: Järfälla Kopparvägen)
      if (APPLY && limitSeasonNotInText(t, cur, r.feeWindows, MONTH_NAME.test(ruleText(rec.body) || ''))) { put(); st.limitSeason = (st.limitSeason || 0) + 1; } // the fee's season, or a season the text never gives the limit (sweep findings batch 4: Båstad Havsbadsvägen, Orust Bryggvägen, Kiruna Porfyrvägen, Sotenäs Köpmansgatan had no limit most of the year)
      if (APPLY && t.dp && t.dp.length && !(cur.dp && cur.dp.length)) { put(); st.dpAdded = (st.dpAdded || 0) + 1; } // the comparison samples one week without date parking: a text that defers to the datumparkering rules adds it (QA 8 Nov: Gävle, 4 of 480)
      if (cur.v === 'personbil' && APPLY) { delete s.v; s.rx = 1; changed++; }
      if (APPLY && pelleV && pelleV === textV && t.l && !cur.l) { s.l = t.l; s.rx = 1; changed++; st.reservedLimit = (st.reservedLimit || 0) + 1; } // a reserved bay's own "högst N" from the text: the register had the bay but not its limit (QA 16 Nov round 30: Tyresö Regnbågsgatan bus bay 30 min)
      if (APPLY && t.o && t.v && t.v === cur.v && !s.o) { s.o = t.o; s.rx = 1; changed++; st.otherHours = (st.otherHours || 0) + 1; }
      if (APPLY && s.o && !t.o && t.v && t.v === cur.v && !multi) { delete s.o; s.rx = 1; changed++; st.otherHoursGone = (st.otherHoursGone || 0) + 1; } // open hours the fully read text does not give (the hours belong to the bay's time limit: "får endast buss parkeras högst 3 timmar … Tidsbegränsningen gäller vardag 09-19"): reserved at all hours (sweep wave 1: Sollentuna Kung Agnes väg) // the reserved hours are stated: open to all outside them
    } else if (verdict === 'stricter' || (cur.v === 'personbil' && !textV && verdict !== 'mixed')) {
      st.strictened++;
      lines.push(`| ${s.c} | ${s.n} | ${JSON.stringify(cur)} → ${JSON.stringify(t)} | ${cur.v === 'personbil' && !textV ? '"personbil" was not a reservation' : 'text stricter'}: applied |`);
      if (APPLY) put();
    } else {
      st.disputed++;
      lines.push(`| ${s.c} | ${s.n} | ${JSON.stringify(cur)} → ${JSON.stringify(t)} | text ${verdict === 'looser' ? 'more permissive' : 'differs'}: text wins (owner's decision 18 Oct) |`);
      if (APPLY) put();
    }
  }
  const md = [`# ${row.name}: published rules vs official regulation texts (re-read with the app's parser)`, '',
    `Run ${today}. ${st.segs} segments: ${st.withText} with a text, ${st.noText} without a cached text, ${st.err} fetch errors.`,
    `Fully read ${st.fullyRead}, partly read ${st.partlyRead}. Verified equal ${st.verified}, filled from text ${st.uFilled}, text stricter ${st.strictened}, disputed ${st.disputed}, expired ${st.expired}, text without rules ${st.textNoRule}, multi-part texts (not compared) ${st.multi}.`, '',
    '| Citation | Street | Change | Note |', '|---|---|---|---|', ...lines.slice(0, 400)].join('\n') + '\n';
  fs.writeFileSync(path.join(dir, 'check', `${row.id}-reparse.md`), md);
  if (APPLY && changed) {
    c.built = new Date().toISOString(); delete c.hash;
    const text = JSON.stringify(c); c.hash = crypto.createHash('sha1').update(text.replace(c.built, '')).digest('hex').slice(0, 16);
    fs.writeFileSync(file, JSON.stringify(c));
  }
  tot.cities++; for (const k of Object.keys(st)) tot[k] = (tot[k] || 0) + st[k];
  console.log(`${row.id}: text ${st.withText}/${st.segs}, read ${st.fullyRead}+${st.partlyRead}, verified ${st.verified}, filled ${st.uFilled}, stricter ${st.strictened}, disputed ${st.disputed}, multi ${st.multi}, expired ${st.expired}, heavyOnly ${st.heavyOnly || 0}, dupes ${st.dupes}${APPLY ? `, changed ${changed}` : ''}`);
}
console.log(JSON.stringify(tot));
console.log('Day-type convention (Pelle → text), single-window cases:');
for (const [k, n] of [...dtTally].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`${String(n).padStart(6)}  ${k}`);
if (UNREAD) {
  const top = [...unread.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, UNREAD);
  console.log(`\nTop unread sentence patterns (${unread.size} distinct):`);
  for (const [p, e] of top) console.log(`${String(e.n).padStart(5)}  ${e.c}  ${e.ex}`);
}
