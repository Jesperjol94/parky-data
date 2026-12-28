// Shared pipeline helpers (cities/rdt-lib.mjs). Texts are shortened from real ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { endDay, plainWholeRule, tableForTextRate, carsPermitted } from '../rdt-lib.mjs';

test('a regulation that ends at a clock time holds through that day: the line\'s end is the day after (sweep wave 1: Uppsala Geijersgatan)', () => {
  const body = 'På de delar av Geijersgatan som anges i kartan får fordon inte stannas eller\nparkeras.\n\nDessa föreskrifter träder i kraft den 5 oktober 2026 klockan 07:00 och upphör att gälla den 27\nnovember 2026 klockan 16:00.';
  assert.equal(endDay({ to: '2026-11-27', body }), '2026-11-28');
  assert.equal(endDay({ to: '2026-12-31', body: 'Dessa föreskrifter upphör att gälla den 31 december 2026 klockan 16.00.' }), '2027-01-01');
  // no clock time, midnight, or a date that is not the register's end date: the register's day
  assert.equal(endDay({ to: '2026-11-27', body: 'Dessa föreskrifter upphör att gälla den 27 november 2026.' }), '2026-11-27');
  assert.equal(endDay({ to: '2026-11-27', body: 'Dessa föreskrifter upphör att gälla den 27 november 2026 klockan 00:00.' }), '2026-11-27');
  assert.equal(endDay({ to: '2026-11-30', body: body }), '2026-11-30');
  assert.equal(endDay({ to: null, body }), null); assert.equal(endDay({ to: 'okänt', body }), null);
});

test('a tiny line is kept as fact only when its whole rule is one plain all-day ban or one plain reservation read from the text (sweep waves 1–5: turning-area bans)', () => {
  assert.equal(plainWholeRule({ rx: 1, t: 0, f: [{ a: 0, b: 1440 }] }), true); // "På vändplatsen … får fordon inte parkeras"
  assert.equal(plainWholeRule({ rx: 1, t: 0, sb: 1, f: [{ a: 0, b: 1440 }, { a: 0, b: 1440, ov: 2, to: '2027-02-28' }] }), true); // a laid-on roadworks ban does not count
  assert.equal(plainWholeRule({ rx: 1, t: 0, v: 'rörelsehindrade' }), true);
  assert.equal(plainWholeRule({ t: 0, f: [{ a: 0, b: 1440 }] }), false); // not read from the text
  assert.equal(plainWholeRule({ rx: 1, ux: 1, t: 0, f: [{ a: 0, b: 1440 }] }), false);
  assert.equal(plainWholeRule({ rx: 1, t: 0, f: [{ dt: ['vardag'], a: 0, b: 1440 }] }), false); // days
  assert.equal(plainWholeRule({ rx: 1, t: 0, f: [{ a: 0, b: 1440, m: [[11, 1], [4, 30]] }] }), false); // a season
  assert.equal(plainWholeRule({ rx: 1, t: 0, f: [{ a: 0, b: 1440 }, { w: 2, a: 480, b: 720 }] }), false);
  assert.equal(plainWholeRule({ rx: 1, t: 0, l: [{ a: 0, b: 1440, max: 15 }] }), false); // a limit
  assert.equal(plainWholeRule({ rx: 1, t: 0, v: 'motorcykel', o: [{ a: 0, b: 1440, m: [[10, 1], [3, 31]] }] }), false); // a seasonal bay
  assert.equal(plainWholeRule({ rx: 1, t: 0, v: 'rörelsehindrade', l: [{ a: 0, b: 1440, max: 180 }] }), false);
  assert.equal(plainWholeRule({ rx: 1, t: 184001, f: [{ a: 0, b: 1440 }] }), false); // a fee
  assert.equal(plainWholeRule({ rx: 1, t: null, fu: 1, v: 'rörelsehindrade' }), false);
});

test('sweep wave 3: "utan avgift" in an "Övrig tid" sentence does not make a fee regulation free (Danderyd Brovägen)', async () => {
  const { dropOtherTimeFree } = await import('../rdt-lib.mjs');
  const body = 'får fordon parkeras under högst 4 tim i följd mot avgift. Avgiftsplikten gäller under tiden vardagar klockan 09.00 - 17.00. Övrig tid är parkering tillåten utan avgift och tidsbegränsning';
  assert.equal(/utan avgift/.test(dropOtherTimeFree(body)), false); assert.equal(/mot avgift/.test(dropOtherTimeFree(body)), true);
  assert.equal(/utan avgift/.test(dropOtherTimeFree('På Storgatan får fordon parkeras utan avgift under högst 2 tim i följd.')), true);
});

test('sweep wave 2: a ban\'s season that the register put on the time limit too (Järfälla Kopparvägen)', async () => {
  const { limitSeasonFromBan } = await import('../rdt-lib.mjs');
  const m = [[11, 1], [4, 30]];
  const text = { l: [{ a: 0, b: 1440, max: 180 }], f: [{ w: 4, a: 120, b: 300, m }] };
  assert.equal(limitSeasonFromBan(text, { l: [{ a: 0, b: 1440, max: 180, m }], f: [{ w: 4, a: 120, b: 300, m }] }), true);
  assert.equal(limitSeasonFromBan(text, { l: [{ a: 0, b: 1440, max: 180, m: [[5, 1], [9, 30]] }] }), false); // another season: not the ban's
  assert.equal(limitSeasonFromBan(text, { l: [{ a: 0, b: 1440, max: 120, m }] }), false); // another limit
  assert.equal(limitSeasonFromBan({ l: [{ a: 0, b: 1440, max: 180, m }], f: text.f }, { l: [{ a: 0, b: 1440, max: 180, m }] }), false); // the text has the season itself
});

test('day types from the text for windows with the same hours (sweep findings batch 4)', async () => {
  const { dayTypesFromText } = await import('../rdt-lib.mjs');
  // "vardagar och vardag före sön- och helgdag" held as Saturdays only (Kalmar Larmgatan)
  assert.deepEqual(dayTypesFromText([{ dt: ['fore'], a: 540, b: 1080, max: 15 }], [{ dt: ['vardag', 'fore'], a: 540, b: 1080, max: 15 }]), [{ dt: ['vardag', 'fore'], a: 540, b: 1080, max: 15 }]);
  // three day types with the same hours held as the last one (Burlöv Svenshögsvägen): every day
  assert.deepEqual(dayTypesFromText([{ dt: ['helgdag'], a: 480, b: 1080, max: 240 }], [{ dt: ['vardag'], a: 480, b: 1080, max: 240 }, { dt: ['fore'], a: 480, b: 1080, max: 240 }, { dt: ['helgdag'], a: 480, b: 1080, max: 240 }]), [{ a: 480, b: 1080, max: 240 }]);
  // "vardagar, dock ej dag före … 09–18 samt dag före … 09–15" held as Saturday twice (Hagfors Uddeholmsvägen), also for a text with two places
  assert.deepEqual(dayTypesFromText([{ dt: ['fore'], a: 540, b: 1080, max: 30 }, { dt: ['fore'], a: 540, b: 900, max: 30 }], [{ dt: ['vardag'], a: 540, b: 1080, max: 30 }, { dt: ['fore'], a: 540, b: 900, max: 30 }, { dt: ['vardag'], a: 540, b: 1080, max: 30 }, { dt: ['fore'], a: 540, b: 900, max: 30 }], true),
    [{ dt: ['vardag'], a: 540, b: 1080, max: 30 }, { dt: ['fore'], a: 540, b: 900, max: 30 }]);
  // never narrower, never other hours, never a named weekday or an overlay
  assert.equal(dayTypesFromText([{ dt: ['vardag', 'fore'], a: 540, b: 1080 }], [{ dt: ['vardag'], a: 540, b: 1080 }]), null);
  assert.equal(dayTypesFromText([{ dt: ['vardag'], a: 540, b: 1020 }], [{ dt: ['vardag', 'fore'], a: 540, b: 1080 }]), null);
  assert.equal(dayTypesFromText([{ a: 0, b: 1440, ov: 1 }, { w: 2, a: 0, b: 480 }], [{ dt: ['vardag', 'fore'], a: 0, b: 1440 }]), null);
  // a text window without day words does not widen a line when a sentence is unread (Vimmerby Nybblevägen: the unread sentence names the day)
  assert.equal(dayTypesFromText([{ dt: ['fore'], a: 0, b: 1440, max: 720 }], [{ a: 0, b: 1440, max: 720 }], false, true), null);
  // two places with different days for the same hours: not decided for a text with several places
  assert.equal(dayTypesFromText([{ dt: ['vardag'], a: 540, b: 1080, max: 60 }], [{ dt: ['vardag'], a: 540, b: 1080, max: 60 }, { dt: ['vardag', 'fore'], a: 540, b: 1080, max: 60 }], true), null);
});

test('a season on the limit that the text does not give it (sweep findings batch 4)', async () => {
  const { limitSeasonNotInText } = await import('../rdt-lib.mjs');
  const summer = [[6, 1], [8, 31]], text = { l: [{ a: 0, b: 1440, max: 1440 }] }, line = { l: [{ a: 0, b: 1440, max: 1440, m: summer }] };
  assert.equal(limitSeasonNotInText(text, line, [{ a: 600, b: 1080, m: summer }], true), true); // the fee's season (Båstad Havsbadsvägen)
  assert.equal(limitSeasonNotInText(text, line, null, false), true); // the text names no season at all (Sotenäs Köpmansgatan)
  assert.equal(limitSeasonNotInText(text, line, null, true), false); // a season somewhere in the text that is not the fee's: not decided
  assert.equal(limitSeasonNotInText({ l: text.l, f: [{ w: 2, a: 420, b: 960, m: [[10, 2], [6, 29]] }] }, { l: [{ a: 0, b: 1440, max: 1440, m: [[6, 30], [10, 1]] }] }, null, true), true); // the season the ban is lifted in (Kiruna Porfyrvägen)
  assert.equal(limitSeasonNotInText({ l: [{ a: 0, b: 1440, max: 120 }] }, line, null, false), false); // another limit: not the same windows
});

test('the weekly twin of an n-th weekday ban is dropped (sweep findings batch 5)', async () => {
  const { nthWeekdayFromText } = await import('../rdt-lib.mjs');
  const nth = { w: 2, nw: 1, a: 480, b: 720 }, weekly = { w: 2, a: 480, b: 720 };
  assert.deepEqual(nthWeekdayFromText([weekly, nth], [nth]), [nth]); // Hässleholm Torsgatan: every Tuesday → the first Tuesday of the month
  assert.equal(nthWeekdayFromText([weekly], [nth]), null); // the line lacks the n-th window: left alone
  assert.equal(nthWeekdayFromText([weekly, nth], [nth, weekly]), null); // the text bans every Tuesday too
  assert.equal(nthWeekdayFromText([{ ...weekly, ov: 2 }, nth], [nth]), null); // overlays are never touched
  assert.equal(nthWeekdayFromText([{ w: 3, a: 480, b: 720 }, nth], [nth]), null); // another weekday
});

test('a register reservation goes only when the text plainly lets every car park and reserves nothing (sweep findings batch 6)', async () => {
  const { carsPermitted } = await import('../rdt-lib.mjs');
  const wrap = (s) => `Kommunen föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. ${s} Denna författning träder i kraft den 1 maj 2026.`;
  // Jönköping Kapellgatan 0680 2024-473 (the replaced regulation's disabled bay was still on the line), Borgholm Verdandi gränd
  assert.equal(carsPermitted(wrap('1 § På östra sidan av Kapellgatan i Jönköping får fordon parkeras mot avgift. 2 § Avgiften är enligt Taxa 1.'), 'rörelsehindrade'), true);
  assert.equal(carsPermitted(wrap('1 § På Verdandi gränd i Borgholm, på uppmärkta platser får fordon parkeras. 2 § Tillåtelsen gäller inte parkeringsplatser för rörelsehindrade.'), 'rörelsehindrade'), true);
  // Ystad Västerleden, Lerum Hedeforsvägen, Mark Boråsvägen: cars are named among the vehicles
  assert.equal(carsPermitted(wrap('1 § På Västerleden i Ystad får endast personbil klass I och motorcykel parkeras.'), 'motorcykel'), true);
  assert.equal(carsPermitted(wrap('På markerad parkeringsyta vid Kastenhofsmotet får endast motorcykel och personbil parkeras.'), 'motorcykel'), true);
  assert.equal(carsPermitted(wrap('1 § Inom ett område som utgör parkeringsplatsen öster om Boråsvägen, utom på markerade bussplatser i nordöstra hörnet får endast personbil parkeras.'), 'buss'), true);
  // real bays stay
  assert.equal(carsPermitted(wrap('På Storgatan får endast sådant fordon parkeras som används för befordran av rörelsehindrad med parkeringstillstånd.'), 'rörelsehindrade'), false);
  assert.equal(carsPermitted(wrap('På Storgatan får fordon parkeras. Två platser är reserverade för rörelsehindrade med parkeringstillstånd.'), 'rörelsehindrade'), false);
  assert.equal(carsPermitted(wrap('På särskilt markerade platser på parkeringsplats enligt kartbild får fordon parkeras. Med fordon avses endast taxi.'), 'taxi'), false);
  assert.equal(carsPermitted(wrap('På Storgatan får endast personbil klass II parkeras.'), 'husbil'), false);
  assert.equal(carsPermitted(wrap('På Storgatan får motorcykel parkeras.'), 'motorcykel'), false);
  assert.equal(carsPermitted(wrap('På Storgatan får fordon inte parkeras.'), 'buss'), false);
});

test('sweep findings batch 7: a plain permission stays plain beside words that only look like conditions', async () => {
  const { plainPermit } = await import('../rdt-lib.mjs');
  const wrap = (s) => `Kommunen föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. ${s} Denna författning träder i kraft den 1 maj 2026.`;
  // "Kl" in a place name is not "kl" (Svedala ×22, Uppsala Klövergatan, Mölndal Kläppegatan)
  assert.equal(plainPermit(wrap('På Lindesborgsvägens östra sida i Klågerup, på särskilt anordnad parkeringsplats, 30 platser, får fordon parkeras.')), true);
  // where to stand (Lund ×12, Skurup, Sala, Sölvesborg, Eslöv)
  assert.equal(plainPermit(wrap('På Postiljonsgatan får fordon parkeras endast på särskilt markerade platser. Tillåtelsen ger inte rätt att stanna eller parkera där det är förbjudet att stanna eller parkera enligt trafikförordningen (1998:1276).')), true);
  assert.equal(plainPermit(wrap('På östra sidan av Stattenagatan enligt kartbild får fordon parkeras. Parkering är endast tillåten inom markerade platser.')), true);
  assert.equal(plainPermit(wrap('1 § På östra sidan av Östra Storgatan får fordon parkeras 2 § Tillåtelsen gäller endast på markerade platser.')), true);
  assert.equal(plainPermit(wrap('Inom ett område som definieras som Karlsrobadets parkering enligt kartbilaga, och endast på markerade platser får fordon parkeras.')), true);
  // "endast mot avgift" is a fee (Trelleborg ×35)
  assert.equal(plainPermit(wrap('1 § På norra sidan av Hamngatan i Trelleborg ( enligt kartbilaga ) får fordon parkeras endast mot avgift. 2 § Avgift ska betalas för parkering enligt röd taxa. Avgiftsplikten gäller vardagar klockan 09.00 - 18.00.')), true);
  // the boilerplate glued to the permission, "3 kap." as a sentence end, other regulations' and properties' numbers (Söderköping, Åstorp, Eskilstuna, Mariestad)
  assert.equal(plainPermit(wrap('1 § På markerade parkeringsplatser mitt emot Storängsparken 7 får fordon stannas eller parkeras Tillåtelsen ger inte rätt att stanna eller parkera där det är förbjudet att stanna eller parkera enligt trafikförordningen (1998:1276).')), true);
  assert.equal(plainPermit(wrap('På norra sidan av Västra Storgatan på särskilt anordnad parkeringsplats får fordon med avvikelse från 3 kap. 55 § 3 trafikförordningen (1998:1276) parkeras.')), true);
  assert.equal(plainPermit(wrap('1 § På östra sidan av Törnerosgatan (i särskilt anlagda fickor, med avvikelse från 3 kap. 52§ trafikförordningen (1998:1276) och kommunens lokala trafikföreskrifter 0484 2008:0408) får fordon parkeras.')), true);
  assert.equal(plainPermit(wrap('På markerad parkeringsyta på fastigheten MARIESTAD FÅGELÖ 4:13 enligt kartbild får fordon parkeras mot avgift.')), true);
  assert.equal(plainPermit(wrap('1 § På den del av Stenkilsgatan som anges i kartan får fordon parkeras. Tillåtelsen gäller även parkering närmare korsningen med Lagmansgatan än vad som annars inte är tillåtet enligt 3 kap. 53 § trafikförordningen.')), true);
  assert.equal(plainPermit(wrap('1 § På den del av Råbyvägen som anges i kartan parkeras.')), true);
  // real conditions keep the line grey: hours, a length without "högst", a group, a permit, a real clock time, a ban
  assert.equal(plainPermit(wrap('På de delar av Långnäsvägen som anges i kartan får fordon parkeras mellan klockan 05.00 - 23.00.')), false);
  assert.equal(plainPermit(wrap('På Allbotorget får fordon parkeras 24 tim i följd.')), false);
  assert.equal(plainPermit(wrap('På Vikingagatan enligt kartbild får fordon parkeras. Tillåtelsen gäller endast fordon som används av boende i området och för vilka särskilt tillstånd utfärdats.')), false);
  assert.equal(plainPermit(wrap('1 § På Östra Esplanaden får fordon parkeras. 2 § Tillstånd erfordras under vardagar 8.00-16.00.')), false);
  assert.equal(plainPermit(wrap('På Storgatan får fordon parkeras endast på markerade platser och endast vardagar.')), false);
  assert.equal(plainPermit(wrap('På Storgatan får endast personbilar parkeras.')), false);
  assert.equal(plainPermit(wrap('På Storgatan får fordon inte parkeras.')), false);
  assert.equal(plainPermit(wrap('På Klågerupsvägen får fordon parkeras kl 8-18.')), false);
});

// ---- sweep findings batch 8 (26 Nov 2026) ----
import { stoppingBan, reservedBesideUnread, reservedVehicleBesidePermission, ownBans } from '../rdt-lib.mjs';
import { parseRegulation as parseB8, ruleText as ruleTextB8 } from '../../engine/regulation.js';
const wrapB8 = (s, title = '') => `Gävle kommuns lokala trafikföreskrifter ${title};\nbeslutade den 1 december 2023.\nGävle kommun föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande.\n${s}\nDenna författning träder i kraft den 14 december 2023 då Gävle kommuns lokala trafikföreskrifter (2180 2023:17) om förbud mot att stanna eller parkera på en del av Glaciärvägen ska upphöra att gälla.`;

test('sweep findings batch 8: a stopping ban is judged on the operative text, not on the title or the repealed regulation', () => {
  const sb = (s, title) => { const b = wrapB8(s, title); return stoppingBan(b, ruleTextB8(b)); };
  // Gävle Glaciärvägen, Eskilstuna Munktellsgatan: plain parking bans under a "stanna eller parkera" title
  assert.equal(sb('1 § På Glaciärvägens Södra sida framför sopstationen enligt markering på kartbild får fordon inte parkeras.', 'om förbud att stanna eller parkera på Glaciärvägen'), false);
  assert.equal(sb('På Torbornavägen enligt markeringar i kartbild får fordon inte parkeras. Förbudet ger inte rätt att stanna där det är förbjudet att stanna eller parkera enligt trafikförordningen (1998:1276).'), false);
  // the boilerplate in other wordings (Helsingborg, Hedemora)
  assert.equal(sb('På nordvästra sidan av Domaregatan får fordon inte parkeras under tiden vardag klockan 07.00 - 18.00. Föreskriften innebär inte tillåtelse att stanna där det är förbjudet att stanna eller parkera enligt trafikförordningen.'), false);
  assert.equal(sb('1 § På samtliga gator inom det område som anges i kartbilaga får fordon inte parkeras. Förbudet ger inte rätt stanna där det är förbjudet att stanna eller parkera enligt trafikförordningen (1998:1276).'), false);
  // the title of the regulation a permission departs from (Falun, Sigtuna)
  assert.equal(sb('På markerade platser får personbil, med avvikelse från kommunens lokala trafikföreskrifter 0114 2015-00019 om förbud att stanna och parkera, parkeras mot avgift. Parkering är dock förbjuden under tiden onsdag klockan 08.00 - 12.00.'), false);
  // real stopping bans
  assert.equal(sb('1 § På Linnégatan i Växjö, västra körbanan, från Sandgärdsgatan till Norra Järnvägsgatan får inte fordon stannas.'), true);
  assert.equal(sb('På Flädervägen får fordon parkeras mot avgift. Stannande eller parkering är dock förbjuden under tiden onsdag klockan 08.00 - 16.00.'), true);
  assert.equal(sb('På Lyckebyvägen i Lyckeby får fordon inte stannas eller parkeras.'), true);
  // no operative text to cut out: the whole body decides, as before
  assert.equal(stoppingBan('På X-gatan får fordon inte stannas eller parkeras.', null), true);
});

test('sweep findings batch 8: a bay read as reserved is added beside an unread sentence, unless that sentence may open the place', () => {
  const w = (s) => parseB8(`Ängelholms kommun föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. ${s} Denna författning träder i kraft den 1 maj 2024.`);
  // Ängelholm Klittervägen and Valhallsvägen (motorhome bays), Kungsbacka Parkeringshus Linden (charging bays)
  for (const t of ['På rödmarkerad sträcka på Klittervägens parkeringsplatsmarkerade enligt kartbild får personbil klass II parkeras under högst 24 tim i följd. Dygnstaxa avläggs om 150 kr alla dagar i veckan. De 3 första parkeringstimmarna är avgifsfria med parkeringsskiva eller motsvarande.',
    'På markerad sträcka på Valhallsvägen enligt kartbild får endast personbil klass II parkeras. Avgift enligt taxa zon 4. Tillåtelsen att parkera sker mot att avgift erläggs eller högst 3 timmar i följd mot användande av parkeringsskiva eller motsvarande.',
    '1 § Särskilt uppmärkta parkeringsplatser på plan 2 och plan 3 i Parkeringshus Linden skall vara laddplats. 2 § Mellan klockan 8 och 22 på vardagar är det tillåtet att parkera mot att avgift betalas.']) {
    const r = w(t); assert.ok(r.unread.length > 0, t); assert.equal(reservedBesideUnread(r), true, t);
  }
  // fully read: nothing to add here (the ordinary comparison handles it); a seasonal bay, or an unread sentence about other hours or other parking: left alone
  assert.equal(reservedBesideUnread(w('På markerad sträcka på Valhallsvägen enligt kartbild får endast personbil klass II parkeras.')), false);
  assert.equal(reservedBesideUnread({ reserved: true, reservedFor: 'husbil', unread: ['För övrig parkering gäller ingen tidsbegränsning.'], purpose: [], reservedWindows: [], bans: [], allowOnly: [] }), false);
  assert.equal(reservedBesideUnread({ reserved: true, reservedFor: 'buss', unread: ['Övrig tid får fordon parkeras under högst 2 tim i följd.'], purpose: [], reservedWindows: [], bans: [], allowOnly: [] }), false);
  assert.equal(reservedBesideUnread({ reserved: true, reservedFor: 'buss', reservedSeason: [[6, 1], [8, 31]], unread: ['Avgift tas ut.'], purpose: [], reservedWindows: [], bans: [], allowOnly: [] }), false);
  assert.equal(reservedBesideUnread({ reserved: true, reservedFor: 'laddning', permitted: true, unread: ['Avgift tas ut.'], purpose: [], reservedWindows: [], bans: [], allowOnly: [] }), false);
});

test('sweep findings batch 8: bans laid on a line from roadworks or an area regulation are not the line\'s own rule set', () => {
  // Västervik Skeppsbron: two of ten lines carried a roadworks ban, so the text counted as "several rule sets" and its 10-day limit was never applied
  assert.deepEqual(ownBans({ f: [{ a: 0, b: 1440, ov: 2, to: '2027-05-20' }] }), []);
  assert.deepEqual(ownBans({ f: [{ w: 4, a: 420, b: 960 }, { a: 0, b: 1440, ov: 1 }] }), [{ w: 4, a: 420, b: 960 }]);
  assert.deepEqual(ownBans({}), []);
});

test('sweep findings batch 8: a text whose every part is a plain permission is a plain permission (Svedala\'s car parks stayed grey)', async () => {
  const { plainPermit } = await import('../rdt-lib.mjs');
  const w = (s) => `Svedala kommun föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. ${s} Denna författning träder i kraft den 1 juli 2008.`;
  const two = w('På Vinbärsgatans norra sida vid Värbyvägen, på särskilt anordnad parkeringsplats, 18 platser, får fordon parkeras. 2 § På Vinbärsgatans södra sida, på särskilt anordnad parkeringsplats, 13 platser, får fordon parkeras.');
  assert.equal(plainPermit(two), true);
  const r = parseB8(two); assert.equal(!!r.permitted, true); assert.deepEqual([r.bans, r.limits, r.allowOnly, r.unread], [[], [], [], []]); assert.equal(r.reserved, false);
  // one part with hours or a limit: not plain, stays grey
  assert.equal(plainPermit(w('På Vinbärsgatans norra sida får fordon parkeras. 2 § På Vinbärsgatans södra sida får fordon parkeras vardagar klockan 08.00 - 18.00.')), false);
});

test('tableForTextRate: the rate the text states picks the register table with that rate and day cap (QA 27 Nov: Skövde)', () => {
  const taxa = { 1496001: { periods: [{ start: 0, end: 1440, price: 20 }] }, 1496002: { periods: [{ start: 480, end: 1080, price: 5 }], dayCap: 40 }, 1496005: { periods: [{ start: 480, end: 1080, price: 5 }] }, 149600101: { periods: [{ start: 480, end: 1080, price: 20 }] } };
  const body = 'Avgift ska betalas för parkering enligt beslutad taxa 5kr/timme och 40kr/dygn. Avgiftsplikten gäller …';
  assert.equal(tableForTextRate(body, taxa, 149600101), 1496002);
  assert.equal(tableForTextRate('Avgift enligt taxa 5 kr/timme.', taxa, 1496001), 1496005);
  assert.equal(tableForTextRate(body, taxa, 1496002), null); // already that rate
  assert.equal(tableForTextRate('Avgift enligt taxa 3.', taxa, 1496001), null); // no rate in the text
  assert.equal(tableForTextRate('Avgift enligt taxa 7 kr/timme.', taxa, 1496001), null); // no table with that rate
});

test('sweep findings batch 10: a ban on named weekdays and dates of the regulation\'s own year is a one-off', async () => {
  const { oneOffEnd } = await import('../rdt-lib.mjs');
  assert.equal(oneOffEnd('0126 2020-105', [{ w: 5, a: 0, b: 1440, m: [[12, 11], [12, 11]] }]), '2020-12-11'); // Friday 11 December 2020
  assert.equal(oneOffEnd('0486 2025-180', [{ w: 4, a: 1140, b: 360, m: [[9, 18], [9, 19]] }, { w: 5, a: 1140, b: 360, m: [[9, 18], [9, 19]] }]), '2025-09-19');
  assert.equal(oneOffEnd('0486 2024-1', [{ w: 3, a: 0, b: 1440, m: [[11, 1], [11, 7]] }]), null); // every Wednesday in a week-long season: not a one-off
  assert.equal(oneOffEnd('0486 2025-1', [{ w: 5, a: 480, b: 720, m: [[11, 1], [5, 15]] }]), null); // a winter cleaning day
  assert.equal(oneOffEnd('0486 2025-1', [{ w: 1, a: 0, b: 1440, m: [[9, 18], [9, 18]] }]), null); // 18 Sep 2025 and 2026 are no Mondays
  assert.equal(oneOffEnd('0486 2025-1', [{ a: 0, b: 1440, m: [[9, 18], [9, 18]] }]), null); // no weekday named: read as that date every year
});

test('sweep findings batch 10: the text\'s hours and days replace a wider copy of the same limit, never a different one', async () => {
  const { limitsFromText } = await import('../rdt-lib.mjs');
  const text = [{ dt: ['vardag'], a: 480, b: 1080, max: 120 }, { dt: ['fore'], a: 480, b: 900, max: 120 }];
  // an all-day twin beside the windows (Vellinge Stortorget)
  assert.deepEqual(limitsFromText([{ a: 0, b: 1440, max: 120 }, ...text], text), text);
  // a window without its day type (Sjöbo Gamla Torg)
  assert.deepEqual(limitsFromText([{ a: 480, b: 1080, max: 120 }, { dt: ['fore'], a: 480, b: 900, max: 120 }], text), text);
  // the days without the hours (Timrå Källvägen)
  assert.deepEqual(limitsFromText([{ dt: ['vardag'], a: 0, b: 1440, max: 120 }], [{ dt: ['vardag'], a: 480, b: 1080, max: 120 }]), [{ dt: ['vardag'], a: 480, b: 1080, max: 120 }]);
  // the same already, another length on the line, two lengths in the text, an all-day limit in the text, a text window the line does not cover, another season
  assert.equal(limitsFromText(text, text), null);
  assert.equal(limitsFromText([{ a: 0, b: 1440, max: 60 }, ...text], text), null);
  assert.equal(limitsFromText([{ a: 0, b: 1440, max: 120 }], [...text, { a: 0, b: 1440, max: 1440 }]), null);
  assert.equal(limitsFromText([{ a: 0, b: 1440, max: 120 }, ...text], [...text, { a: 0, b: 1440, max: 120 }]), null);
  assert.equal(limitsFromText([{ dt: ['vardag'], a: 540, b: 1020, max: 120 }], [{ dt: ['vardag'], a: 480, b: 1080, max: 120 }]), null);
  assert.equal(limitsFromText([{ a: 0, b: 1440, max: 120 }], [{ a: 480, b: 1080, max: 120, m: [[6, 1], [8, 31]] }]), null);
  // the text's window twice is one window
  assert.deepEqual(limitsFromText([{ a: 0, b: 1440, max: 60 }], [{ a: 360, b: 1320, max: 60 }, { a: 360, b: 1320, max: 60 }]), [{ a: 360, b: 1320, max: 60 }]);
});

import { permitsWithTimedBans } from '../rdt-lib.mjs';
test('permitsWithTimedBans: a street permission with a cleaning-day ban takes no area-wide ban (sweep findings batch 11)', () => {
  const w = (t) => `Kommunen föreskriver följande. ${t} Denna författning träder i kraft den 1 november 2025.`;
  assert.equal(permitsWithTimedBans(w('På markerad sträcka på Eriksvägens sydvästra sida enligt kartbild får fordon parkeras. Parkering är dock förbjuden under tiden fredag klockan 08.00 - 12.00 under tiden 1 november - 15 maj.')), true);
  assert.equal(permitsWithTimedBans(w('På markerade sträckor på Magasinsgatan enligt kartbild får fordon, med avvikelse från Falu kommuns lokala trafikföreskrifter 2080 2025:00418 om förbud att parkera område, parkeras. Parkering är dock förbjuden under tiden torsdag klockan 09.00 - 15.00 under tiden 15 december - 30 april.')), true);
  // a timed stopping ban of its own is no permission: the area ban still holds beside it (Linköping Storgatan, Nacka Kadettvägen)
  assert.equal(permitsWithTimedBans(w('På markerade sträckor på Storgatans norra sida enligt kartbild får fordon inte stannas eller parkeras. Förbudet gäller under tiden klockan 20.00 - 04.00.')), false);
  // a plain ban, and a plain permission without a ban of its own (it has no ban line for the overlay to add to)
  assert.equal(permitsWithTimedBans(w('På Helgavägen från vägens början i söder och ca 100 m norrut får fordon inte parkeras.')), false);
  assert.equal(permitsWithTimedBans(w('På markerad sträcka på Helgavägen enligt kartbild får fordon parkeras.')), false);
  // a street ban with a permission for one side keeps its all-day ban
  assert.equal(permitsWithTimedBans(w('1 § På Grindtorpsvägen får fordon inte parkeras. 2 § Trots förbudet i 1 § får fordon parkeras på sidan med jämna adressnummer. Parkering är dock förbjuden onsdag klockan 08.00 - 12.00.')), false);
});

test('a longest stay for permit holders that deviates from the signed time is the permit holders\' (Landskrona, Kungsbacka)', async () => {
  const { permitHolderLimit } = await import('../rdt-lib.mjs');
  assert.equal(permitHolderLimit('Ett fordon med för platsen gällande boendeparkeringstillstånd får med avvikelse från gällande tidsangivelse på platsen parkeras högst 7 dygn i följd.'), 7 * 1440);
  assert.equal(permitHolderLimit('Fordon med för platsen gällande tillstånd får, med avvikelse från gällande tidsbegränsning på platsen om denna har tillägget -L- efter boende, parkeras högst 14 dygn i följd.'), 14 * 1440);
  // a plain limit for every car, or a bay reserved for permit holders, is not this shape
  assert.equal(permitHolderLimit('På Storgatan får fordon parkeras högst 2 timmar i följd.'), 0);
  assert.equal(permitHolderLimit('får endast fordon med tillstånd parkeras under högst 24 tim.'), 0);
});

test('a start date far in the future is a slip, not a regulation waiting to start (Gävle Valbovägen "3010-03-10")', async () => {
  const { startDay } = await import('../rdt-lib.mjs');
  assert.equal(startDay('3010-03-10', '2026-11-28'), null);
  assert.equal(startDay('2026-12-15', '2026-11-28'), '2026-12-15'); // a real start next month stays
  assert.equal(startDay('2027-06-01', '2026-11-28'), '2027-06-01');
  assert.equal(startDay('2026-11-01', '2026-11-28'), null); // already in force
  assert.equal(startDay(null, '2026-11-28'), null);
});

test('a fee table without periods is "fee – see the sign", not free (Kalmar Bjelkegatan)', async () => {
  const { emptyFeeTable } = await import('../rdt-lib.mjs');
  const taxa = { 880009: { periods: [], label: 'avgift eller 600 kr/månad' }, 1481001: { periods: [], label: 'avgift, övrig tid 1 kr/tim', otherTime: 1 }, 880001: { periods: [{ days: ['vardag'], start: 540, end: 1080, price: 10 }], label: '10 kr/tim' } };
  assert.equal(emptyFeeTable(taxa, 880009), true);
  assert.equal(emptyFeeTable(taxa, 1481001), false); // an "other time" rate is a fee at all hours
  assert.equal(emptyFeeTable(taxa, 880001), false);
  assert.equal(emptyFeeTable(taxa, 0), false); assert.equal(emptyFeeTable(taxa, null), false);
});

test('fee-hour sentences are counted per paragraph, also when a paragraph has lost its full stop (Vaxholm Rådhusgatan)', async () => {
  const { feeHourSentences } = await import('../rdt-lib.mjs');
  const body = '3 § För parkering på Rådhusgatans nordvästra sida ska\navgift erläggas årligen under perioden 1 juni - 31 augusti.\n\n4 § Avgiftsplikten gäller vardagar utom vardag före sön- och helgdag mellan klockan 8 och\n18 och vardagar före sön- och helgdag mellan klockan 8 och 15.\n\n5 § Avgiften är enligt taxa A\n\n6 § Fordon får dock inte parkeras onsdag mellan klockan 0 och klockan 8 under perioden 1\nnovember - 15 maj.';
  assert.equal(feeHourSentences(body), 1); // the cleaning ban's hours in 6 § are not a second fee rule
  assert.equal(feeHourSentences('2 § Avgiftsplikten gäller vardag klockan 08.00 - 18.00. 3 § Avgiftsplikten gäller sön- och helgdag klockan 10.00 - 14.00.'), 2);
});

test('a fee on one named weekday is a weekday fee when the text closes the other weekdays in those hours (Nacka)', async () => {
  const { feeWeekdayAsDayType } = await import('../rdt-lib.mjs');
  const ban = (w, a, b) => ({ w, a, b });
  // "får fordon inte parkeras vardag utom … 07.00 - 19.00. Parkering är dock tillåten mot avgift under onsdag klockan 07.00 - 19.00 och vardag före … 11.00 - 17.00"
  assert.deepEqual(feeWeekdayAsDayType([{ w: 3, a: 420, b: 1140 }, { dt: ['fore'], a: 660, b: 1020 }], [1, 2, 4, 5].map((w) => ban(w, 420, 1140)), []), [{ dt: ['vardag'], a: 420, b: 1140 }, { dt: ['fore'], a: 660, b: 1020 }]);
  // "… onsdag 07–19 och vardag utom … 11–17": the other weekdays are banned 07–11 and 17–19 and charged 11–17; the inner window says nothing more
  assert.deepEqual(feeWeekdayAsDayType([{ w: 3, a: 420, b: 1140 }, { dt: ['vardag'], a: 660, b: 1020 }], [1, 2, 4, 5].flatMap((w) => [ban(w, 420, 660), ban(w, 1020, 1140)]), []), [{ dt: ['vardag'], a: 420, b: 1140 }]);
  // "får fordon inte parkeras. Parkering är dock tillåten under tiden tisdag klockan 07.00 - 19.00 mot avgift": allowed only then
  assert.deepEqual(feeWeekdayAsDayType([{ w: 2, a: 420, b: 1140 }], [], [{ w: 2, a: 420, b: 1140 }]), [{ dt: ['vardag'], a: 420, b: 1140 }]);
  // the other weekdays are open and free in those hours: the weekday window stays (and no fee table can hold it)
  const open = [{ w: 3, a: 420, b: 1140 }];
  assert.equal(feeWeekdayAsDayType(open, [ban(1, 420, 1140)], []), open);
  assert.equal(feeWeekdayAsDayType(open, [], []), open);
  // seasons and Saturdays are left alone
  const season = [{ w: 3, a: 420, b: 1140, m: [[5, 1], [9, 30]] }]; assert.equal(feeWeekdayAsDayType(season, [1, 2, 4, 5].map((w) => ban(w, 420, 1140)), []), season);
  assert.equal(feeWeekdayAsDayType(null, [], []), null);
});

test('a municipality\'s tariff regulation gives the named tariffs; a street text names one (Mölndal taxa gul, övrigt, röd)', async () => {
  const { tariffsFromText, tariffNameInText, feeDaysOnly, tariffTable } = await import('../rdt-lib.mjs');
  const t = tariffsFromText('På anvisade platser där avgift ska erläggas för parkering ska avgift erläggas enligt följande taxor.\n\nTaxa röd: 10 kronor/timma hela dygnet. Taxa gul: 6 kronor/timma klockan 08.00 -\n18.00 vardag utom dag före sön- och helgdag, 2 kronor/timma övrig tid, max 40\nkronor/dygn. Taxa övrigt: 2 kronor/timma hela dygnet, max 30 kronor/dygn.');
  assert.deepEqual(t.gul, { periods: [{ days: ['vardag'], start: 480, end: 1080, price: 6 }], otherTime: 2, dayCap: 40, label: '6 kr/tim, övrig tid 2 kr/tim, högst 40 kr/dygn' });
  assert.deepEqual(t['övrig'], { periods: [{ days: ['vardag', 'fore', 'helgdag'], start: 0, end: 1440, price: 2 }], dayCap: 30, label: '2 kr/tim, högst 30 kr/dygn' });
  assert.deepEqual(t['röd'].periods, [{ days: ['vardag', 'fore', 'helgdag'], start: 0, end: 1440, price: 10 }]);
  assert.equal(tariffsFromText('På Baazgatans södra sida får fordon parkeras mot avgift. Avgift enligt taxa gul.'), null);
  assert.equal(tariffsFromText('Taxa gul: 6 kronor/timma hela dygnet. Taxa gul: 8 kronor/timma hela dygnet.'), null); // stated twice with different rates
  // the tariff a street text names
  assert.equal(tariffNameInText('3 § Avgiften enligt taxa Gul eller boendekort.'), 'gul');
  assert.equal(tariffNameInText('Avgiften är enligt taxa övrigt samt boendekort.'), 'övrig');
  assert.equal(tariffNameInText('Avgift enligt taxa 10 kr/timma hela dygnet.'), null);
  assert.equal(tariffNameInText('Avgift enligt taxa vardagar utom dag före sön- och helgdag mellan kl 08 och 18, 4 kr/timma.'), null);
  assert.equal(tariffNameInText('Avgift enligt taxa 3.'), null);
  // the fee's days in a sentence of their own
  assert.deepEqual(feeDaysOnly('4 § … 5 § Avgiftsplikten gäller vardagar och sön- och helgdagar.'), ['vardag', 'fore', 'helgdag']);
  assert.deepEqual(feeDaysOnly('2 § Avgift ska betalas för parkering enligt 1 §. Avgiftsplikten gäller vardag samt sön- och helgdag. 3 § Avgiften enligt taxa övrig.'), ['vardag', 'fore', 'helgdag']);
  assert.deepEqual(feeDaysOnly('Avgiftsplikten gäller under tiden vardagar utom vardag före sön- och helgdag, vardagar före sön- och helgdag och sön- och helgdagar. Avgiften är enligt taxa övrigt.'), ['vardag', 'fore', 'helgdag']);
  assert.deepEqual(feeDaysOnly('Avgiftsplikten gäller vardag före sön- och helgdag.'), ['fore']); // one day type only: the reparse leaves such a line as it is
  assert.equal(feeDaysOnly('Avgiftsplikten gäller vardag klockan 08.00 - 18.00.'), null);
  assert.equal(feeDaysOnly('Avgiftsplikten gäller under tiden 15 maj - 15 september.'), null);
  assert.equal(feeDaysOnly('Avgiften enligt taxa Gul eller boendekort.'), null);
  // the whole tariff, or the tariff inside the text's own fee hours
  assert.deepEqual(tariffTable(t.gul, []), t.gul); assert.notEqual(tariffTable(t.gul, []), t.gul);
  // "Övrig tid får fordon parkeras mot avgift" beside a 15-minute limit Mon–Fri 07–18 (Dalhemsgatan): every charged hour is the tariff's other-time rate
  assert.deepEqual(tariffTable(t.gul, [{ dt: ['vardag'], a: 0, b: 420 }, { dt: ['vardag'], a: 1080, b: 1440 }, { dt: ['fore', 'helgdag'], a: 0, b: 1440 }]),
    { periods: [{ days: ['vardag'], start: 0, end: 420, price: 2 }, { days: ['vardag'], start: 1080, end: 1440, price: 2 }, { days: ['fore', 'helgdag'], start: 0, end: 1440, price: 2 }], otherTime: 0, label: '2 kr/tim, högst 40 kr/dygn', dayCap: 40 });
  // fee hours across the tariff's day rate and its other-time rate: 07–08 at 2 and 08–18 at 6 on weekdays, 2 on the other days
  assert.deepEqual(tariffTable(t.gul, [{ a: 420, b: 1080 }]).periods, [{ days: ['vardag'], start: 420, end: 480, price: 2 }, { days: ['vardag'], start: 480, end: 1080, price: 6 }, { days: ['fore', 'helgdag'], start: 420, end: 1080, price: 2 }]);
  assert.equal(tariffTable(t.gul, [{ a: 420, b: 1080 }]).label, '2–6 kr/tim, högst 40 kr/dygn');
  assert.deepEqual(tariffTable(t['övrig'], [{ dt: ['vardag'], a: 420, b: 1080 }]), { periods: [{ days: ['vardag'], start: 420, end: 1080, price: 2 }], otherTime: 0, label: '2 kr/tim, högst 30 kr/dygn', dayCap: 30 });
  // a season or a weekday on the text's fee hours: not ours to cut, the line keeps what it had
  assert.equal(tariffTable(t.gul, [{ a: 480, b: 1080, m: [[6, 1], [8, 31]] }]), null);
  assert.equal(tariffTable(t.gul, [{ w: 3, a: 480, b: 1080 }]), null);
  assert.equal(tariffTable(null, []), null);
});

// ---- sweep findings batch 14 (1 Dec 2026): rules of the regulation a text replaces ----
import { limitsOnlyInRepeal, reservationOnlyInRepeal, repealOnly } from '../rdt-lib.mjs';
const head14 = 'Växjö kommun föreskriver med stöd av 10 kap. 1 § andra stycket 16 och 17 samt 3 § första stycket trafikförordningen (1998:1276) följande. ';

test('a limit named only in the title of the replaced regulation is not this text\'s (Växjö Arenastaden, Ystad Hamngatan, Åstorp Esplanaden)', () => {
  // Växjö Arenastaden 0780 2024-54: the text has no limit, the replaced regulation had 4 h
  const arena = head14 + '1 § På Arenastaden i Växjö, på markerade platser enligt Kartbilaga 1, får fordon parkeras. Tillåtelsen ger inte rätt att stanna eller parkera där det är förbjudet att stanna eller parkera enligt trafikförordningen (1998:1276). 2 § Avgift enligt Taxa Zon 8 alla dagar mellan klockan 00.00-24.00. Dessa föreskrifter träder i kraft den 1 mars 2024, då Växjö kommuns lokala trafikföreskrifter (0780 2020:31) om parkering tillåten under högst 4 tim i följd på Arenastaden i Växjö ska upphöra att gälla. Samhällsbyggnadsnämnden';
  assert.deepEqual(limitsOnlyInRepeal(arena, [{ a: 0, b: 1440, max: 240 }]), []);
  assert.equal(limitsOnlyInRepeal(arena, [{ a: 0, b: 1440, max: 120 }]), null); // a length the repeal sentence does not name stays
  // Ystad Hamngatan 1286 2024-55: 15 minutes in the text, 10 in the replaced one: only the 10 goes
  const ystad = head14 + '1 § På östra sidan av Hamngatan enligt markerad yta på kartan får fordon parkeras. 2 § Parkering är dock tillåten under högst 15 min i följd. Dessa föreskrifter träder i kraft den 15 april 2024, då Ystads kommuns lokala trafikföreskrifter (1286 2012:0098) om parkering tillåten högst 10 minuter på Hamngatan ska upphöra att gälla. Myndighetsnämnden';
  assert.deepEqual(limitsOnlyInRepeal(ystad, [{ a: 0, b: 1440, max: 15 }, { a: 0, b: 1440, max: 10 }]), [{ a: 0, b: 1440, max: 15 }]);
  // the same length in the text, also as a word, keeps the limit (Norrtälje Hantverkaregatan: "högst en timma" beside the replaced "högst 1 timme")
  const same = head14 + '1 § På parkeringsplatsen mellan Hantverkaregatan och Stationshuset får fordon parkeras. 2 § Tillåtelsen 1 § gäller dock parkering i högst en timma i följd. Denna författning träder i kraft den 29 oktober 2019 då Norrtälje kommuns lokala trafikföreskrifter 0188 2009:KS 09-284 om tidsbegränsad parkering till högst 1 timme på parkeringsplatsen ska upphöra att gälla.';
  assert.equal(limitsOnlyInRepeal(same, [{ a: 0, b: 1440, max: 60 }]), null);
  // no repeal sentence, or no limits: nothing
  assert.equal(limitsOnlyInRepeal(head14 + 'På Storgatan får fordon parkeras under högst 2 tim i följd. Denna författning träder i kraft den 1 maj 2020.', [{ a: 0, b: 1440, max: 120 }]), null);
  assert.equal(limitsOnlyInRepeal(arena, undefined), null);
});

test('a disabled bay named only in the title of the replaced regulation is not this text\'s (Åstorp Esplanaden, Täby Attundagränd)', () => {
  const astorp = head14 + '1 § Tillåtelsen att parkera gäller under måndag – fredag mellan klockan 08.00 – 16.00. 2 § Fordonet får endast parkeras under högst 1 timme i följd (som anges i kartan). Tidsbegränsningen gäller vardagar utom dag före sön- och helgdag.. Denna författning träder i kraft den 17 juni 2019 08.00, då Åstorps kommuns lokala trafikföreskrifter (1277 2008 : 00210) om parkering under högst 15 minuter och (1277 2008 : 00211) om parkering av rörelsehindrade ska upphöra att gälla.. Kommunstyrelsen';
  assert.equal(reservationOnlyInRepeal(astorp, 'rörelsehindrade'), true);
  assert.deepEqual(limitsOnlyInRepeal(astorp, [{ dt: ['vardag'], a: 480, b: 960, max: 60 }, { a: 0, b: 1440, max: 15 }]), [{ dt: ['vardag'], a: 480, b: 960, max: 60 }]);
  assert.equal(reservationOnlyInRepeal(astorp, 'lastbil'), false); // only the disabled reservation is judged this way
  // the text itself has a bay for permit holders (Täby Häradsgränd): the reservation may be this text's
  const bay = head14 + '1 § På Häradsgränd får fordon parkeras. 7 § Trots bestämmelser i 1 och 2 §§ får på Häradsgränds sydvästra sida fordon endast parkeras med stöd av parkeringstillstånd enligt 13 kap. 8 § trafikförordningen (1998:1276). Denna författning träder i kraft den 18 december 2023 då Täby kommuns lokala trafikföreskrifter 0160 2017:00217 om parkering för rörelsehindrade på Häradsgränd skall upphöra att gälla.';
  assert.equal(reservationOnlyInRepeal(bay, 'rörelsehindrade'), false);
  // a disabled bay whose own text says so, replacing an older disabled bay
  const own = head14 + 'På Storgatan får endast sådant fordon parkeras som används för befordran av rörelsehindrad med parkeringstillstånd. Denna författning träder i kraft den 4 maj 2011 när kommunens föreskrift om parkering för rörelsehindrad på Storgatan ska upphöra att gälla.';
  assert.equal(reservationOnlyInRepeal(own, 'rörelsehindrade'), false);
});

test('a regulation that only ends another one carries no rule (Kristinehamn Nya Kyrkogatan)', () => {
  assert.equal(repealOnly('Kristinehamns kommun föreskriver med stöd av 10 kap. 1 § andra stycket 17 och 3 § första stycket trafikförordningen (1998:1276) följande. Kommunens lokala trafikföreskrifter (1781 2000 : 228) om parkering max 10 min på Nya Kyrkogatan ska upphöra att gälla. Denna författning träder i kraft den 22 februari 2012 då kommunens lokala trafikföreskrifter (1781 2000 : 228) om parkering max 10 min på Nya Kyrkogatan. Detta beslut är taget på delegation den 22 februari 2012.'), true);
  assert.equal(repealOnly(head14 + '1 § På Arenastaden får fordon parkeras. Dessa föreskrifter träder i kraft den 1 mars 2024, då Växjö kommuns lokala trafikföreskrifter (0780 2020:31) om parkering ska upphöra att gälla.'), false);
  assert.equal(repealOnly(head14 + 'På Storgatan får fordon inte parkeras. Denna författning träder i kraft den 1 maj 2020.'), false);
});

// Project 3 batch 2 (3 Dec 2026)
import { bayLimitInsideBan } from '../rdt-lib.mjs';
test('a street ban whose marked bays have their own limit, on a line that holds only that limit: grey (Sjöbo Norregatan, Katrineholm Stora Malmsvägen)', () => {
  const head = 'Sjöbo kommun föreskriver med stöd av 10 kap. 1 § andra stycket 16 och 3 § första stycket trafikförordningen (1998:1276) följande. ';
  const sjobo = parseB8(head + '1 § På västra sidan av Testgatan mellan A-gatan och B-gatan får fordon inte stannas eller parkeras. 2 § Förbudet gäller inte på- eller avstigning från 10 m söder om B-gatan till 25 m söder om B-gatan. 3 § Förbudet gäller inte markerade parkeringsplatser där parkering är tillåten högst 30 min i följd. Denna författning träder i kraft den 1 juli 2010.');
  assert.equal(bayLimitInsideBan(sjobo, { l: [{ a: 0, b: 1440, max: 30 }], t: 0 }), true);
  const katrineholm = parseB8(head + 'På Testvägen enligt kartbild får fordon inte parkeras. Förbudet gäller inte parkering på markerad sträcka söder om Testvägen under högst 4 timmar i sträck, enligt kartbild. Parkeringsskiva eller motsvarande ska användas. Förbudet gäller inte reserverade platser enligt markerad yta i kartan. Denna författning träder i kraft den 1 mars 2022.');
  assert.equal(bayLimitInsideBan(katrineholm, { l: [{ a: 0, b: 1440, max: 240 }], t: 0, ps: 1 }), true);
  // a line that holds the ban, a bay line, and a text whose exemption gives no limit are left alone
  assert.equal(bayLimitInsideBan(sjobo, { f: [{ a: 0, b: 1440 }], t: 0 }), false);
  assert.equal(bayLimitInsideBan(sjobo, { l: [{ a: 0, b: 1440, max: 30 }], v: 'rörelsehindrade' }), false);
  assert.equal(bayLimitInsideBan(sjobo, { l: [{ a: 0, b: 1440, max: 30 }], f: [{ a: 0, b: 1440, ov: 1 }] }), true); // a ban laid on from an area regulation is not the line's own
  const plain = parseB8(head + 'På Testgatan får fordon inte parkeras. Förbudet gäller inte markerade parkeringsplatser. Denna författning träder i kraft den 1 juli 2010.');
  assert.equal(bayLimitInsideBan(plain, { l: [{ a: 0, b: 1440, max: 30 }] }), false);
  const other = parseB8(head + 'På Testgatan får fordon inte parkeras. Förbudet gäller inte markerade parkeringsplatser där parkering är tillåten högst 30 min i följd. Förbudet gäller tisdag klockan 08.00 - 12.00 udda veckor och annat som inte kan läsas. Denna författning träder i kraft den 1 juli 2010.');
  assert.equal(bayLimitInsideBan(other, { l: [{ a: 0, b: 1440, max: 30 }] }), false);
});

test('"Tillåtelsen gäller endast lätt lastbil och personbil klass I" opens the bay to every car (10 Dec, Västerås Öster Mälarstrands allé)', async () => {
  const { lightTruckAndCar } = await import('../rdt-lib.mjs');
  assert.equal(lightTruckAndCar('På Öster Mälarstrands allé får fordon parkeras mot avgift. Tillåtelsen gäller endast lätt lastbil och personbil klass I. Avgift enligt blå taxa.'), true);
  assert.equal(lightTruckAndCar('På Testgatan får endast personbil klass I och lätt lastbil parkeras.'), true);
  // klass II (motorhomes) and trucks alone stay reserved
  assert.equal(lightTruckAndCar('Tillåtelsen gäller endast lätt lastbil och personbil klass II.'), false);
  assert.equal(lightTruckAndCar('Tillåtelsen gäller endast lätt lastbil.'), false);
});

test('a vehicle bay beside a permission with an unread sentence goes grey (daily measure 23 Dec: Mariestad Torsö)', () => {
  const t = 'På markerad parkeringsyta på fastigheten MARIESTAD FÅGELÖ 4:13 enligt kartbild får personbil klass II parkeras mot avgift. Parkering är dock tillåten under högst 3 dygn i följd endast mot avgift. Parkeringensregleringen avser i första hand personbil med ett karoseri som är inrett som bostadsutrymme.';
  const r = parseB8(`Mariestads kommun föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. ${t} Denna författning träder i kraft den 1 maj 2024.`); assert.equal(r.reserved, true); assert.equal(r.permitted, true); assert.ok(r.unread.length > 0);
  assert.equal(reservedBesideUnread(r), false); assert.equal(reservedVehicleBesidePermission(r), true);
  assert.equal(reservedVehicleBesidePermission({ ...r, reservedFor: 'rörelsehindrade' }), false);
  assert.equal(reservedVehicleBesidePermission({ ...r, unread: [] }), false);
  assert.equal(reservedVehicleBesidePermission({ ...r, otherAllowed: true }), false);
});

test('carsPermitted: a disabled sentence about fees with "13 kap. 8 §" inside counts as a fee note, not a reservation (weekly run 28 Dec: Uppsala Wallingatan 0380 2017-340)', () => {
  const body = 'Uppsala kommun föreskriver med stöd av 10 kap. 1 § trafikförordningen (1998:1276) följande. 1 § På markerad sträcka på Wallingatan enligt bifogad kartbild, får fordon parkeras. 2 § Avgift ska betalas för parkering enligt 1§. Avgiftsplikten gäller vardagar mellan klockan 08.00 och 24.00. 4 § För rörelsehindrad med parkeringstillstånd enligt 13 kap. 8 § trafikförordningen eller rörelsehindrad med utländskt parkeringstillstånd som ger samma rätt att parkera gäller bestämmelserna om avgifter för parkering i Uppsala kommuns lokala trafikföreskrifter (0380 2017:300) om parkeringsavgift. Denna författning träder i kraft den 1 juni 2017.';
  assert.equal(carsPermitted(body, 'rörelsehindrade'), true);
  assert.equal(carsPermitted(body.replace('För rörelsehindrad med parkeringstillstånd enligt 13 kap. 8 § trafikförordningen eller rörelsehindrad med utländskt parkeringstillstånd som ger samma rätt att parkera gäller bestämmelserna om avgifter för parkering i Uppsala kommuns lokala trafikföreskrifter (0380 2017:300) om parkeringsavgift.', 'Platsen är reserverad för rörelsehindrad med parkeringstillstånd enligt 13 kap. 8 § trafikförordningen.'), 'rörelsehindrade'), false);
});
