# Quality projects: the queue for the project runs

Why this file exists (20 Nov 2026): the daily random sample is a good thermometer but a slow broom. In three weeks the
share of correct lines stayed at 94–95 % while each run changed 15–100 of 114,000 lines. Two reports from the street
(Uppsala Österplan, Gävle Södra Rådmansgatan) led to fixes that changed 15,000 lines. So two of the three daily runs
now work through the known big groups below, one at a time, and the third keeps measuring.

How a project run uses this file:
1. Take the first project under "Queue" that is not ticked.
2. Do ONE batch of it as its entry says (normally: draw up to 240 regulations with the option given, have them read
   against the official text, fix the patterns found as general fixes with a test, apply, check, publish).
3. Add one dated line under the project's "Log" (what was read, how many were wrong and how, what was fixed, how many
   regulations the pool still holds). Add the usual line to DAILY.md too.
4. Tick the project when its pool is empty or its exit rule is met, and say so in the log line.

Draws use `node cities/rdt-qa-sample.mjs <count> <out.json> <seed> [--only a,b] [--check name] [--unread]`; its last
output line says how many unread regulations the pool still holds. Everything read is appended to `reviewed.txt`, so
no regulation is read twice, whichever run drew it.

No personal data in this file.

## Queue

### 3. [ ] Sentences the parser does not read
Regulations whose text has a sentence shape the parser skips (their register data is shown unverified):
`--unread` (1,833 unread regulations on 20 Nov). Before drawing, run `node cities/rdt-unread-scan.mjs` and note the
most common shapes: teach the parser the common ones first, then draw. A shape the parser cannot settle goes grey,
never a guess.
Exit: the pool is empty, or two batches in a row teach the parser nothing new (then the rest is one-off wording).

Log:
- 2026-12-02 · batch 1. Scan before: 2,057 lines of 1,347 regulations have an unread sentence (238 lines "no rule text"; no other shape holds more than 20 lines: a long tail). The `--unread` pool held 1 unreviewed regulation (Kristianstad 1290 2008-10195, correct), so the batch was drawn another way: every line that would change if its unread sentences said nothing (a trial copy of the parser, never applied) = 209 regulations / 325 lines, read by five reviewers against the text. Their verdicts on today's lines, line-weighted: 95 correct, 82 stricter, 64 looser, 70 grey-ok, 14 unsure (a picked set, not a sample; verdicts are leads). Ignoring every unread sentence would break as much as it mends (36 regulations get worse), so only named shapes were taught, each with a test: where a ban holds ("Förbudet gäller inte markerade parkeringsplatser", "… omfattar inte …", "Gäller båda sidor", "Förbudet gäller västra sidan", "… i båda färdriktningarna"), exemptions for vehicles on duty ("… inte servicefordon / beställd taxi / tjänstefordon till … / Räddningstjänstens fordon", "Gäller ej fordon med tillstånd"), the loading exemption written "vid av och pålastning …" with its own hours (Kristianstad), "Förbudet gäller om inget annat har föreskrivits …", how to stand or sign ("Parkering ska ske under sned vinkel …", "Vägmärke T 21-3 gäller", "Vid parkering enligt 2- 4 §§ ska parkeringsskiva … användas", "Parkeringsytans centrumkoordinater är …"), "Tillåtelsen gäller med avvikelse från trafikförordningen …", "Tillåtelsen gäller parkering mot avgift", a misspelt "Tisdbegränsningen"/"Tidsbegräsningen", and Robertsfors' "vardagar, utom lördagar, mellan klockan och 07.30 16.00". 100 regulations (173 lines) are now fully read; 33 lines of 20 regulations changed (u 23: 22 un-greyed, 1 greyed; f 10; v 5; t 3): Sollentuna Kung Agnes väg and Skövde Slingvägen ×2 get their stopping ban (were a service and a taxi bay with no ban: looser), Örnsköldsvik Skyttegatan gets its winter ban and fee hours, Eskilstuna Norra hamn loses a ban the text lifts, Robertsfors Tundalsskolan ×5 banned Mon–Fri 07.30–16 instead of all day, Åsele's two dangerous-goods bays reserved. Independent check of all 22 changed regulations: 20 confirmed, 2 not (Burlöv 1231 2015-226 and Simrishamn 1291 2010-38: a ban that leaves out disabled bays lost the reservation; that pattern was taken out, a test keeps it unread). After: 1,884 lines of 1,247 regulations unread. Pool: 0 unreviewed, but NOT ticked: this batch taught the parser 20 shapes, and `cities/qa/unread-batch1.jsonl` holds the reviewers' rows for the 189 regulations not changed (24 looser, 45 stricter as leads, each with the unread sentence and a proposed general fix). Next batch: work that file's open rows, looser first (Danderyd's residents' bays ×24 lines without the 24 h limit at weekends, Rättvik week-number ban ×4, Sjöbo, the fee-hour rows of Skövde, Kungsbacka, Jönköping, Vaxholm, Sundbyberg, Eskilstuna), then the hours sentences with a misspelt or unusual subject ("Tidsbegränsning gäller …", "Beslutet gäller vardagar …", "Föreskriften gäller vardagar (måndag-fredag) …"). The exit rule's "two batches in a row teach nothing new" decides when to tick.
- 2026-12-03 · batch 2. Scan before: 1,884 lines of 1,247 regulations with an unread sentence (still a long tail: no shape over 15 lines). Pool `--unread`: 0 unreviewed, so the batch was the open rows of `cities/qa/unread-batch1.jsonl`, looser first: 62 regulations opened and read by hand against text, parse and line (all 24 looser rows, the stricter rows of Norrtälje, Täby, Vellinge, Lilla Edet, Ånge, Orust, Örnsköldsvik, Skövde, Jönköping, Kungsbacka, Gotland, Sundbyberg, Piteå); the reviewers' verdicts held for the rows worked (of the 24 looser rows: 14 fixed or greyed, 10 left, see below). Taught, each with a test: the residents' sentence of a permit bay that other cars may use ("får fordon som disponeras av boende … och för vilka särskilt behörighetsbevis / boendeparkeringstillstånd utfärdats, parkeras under högst 7 dygn") and the permit conditions after it (Danderyd Klostervägen, Invernessvägen, Klubbvägen, August Wahlströms väg, Golfvägen: 24 lines get the other cars' 24 h on every day instead of Mon–Fri; Noragårdsvägen ×2: 4 h Mon–Fri as the text says, was every day); "högst 3 tmmar" (Örebro Lövstagatan had no limit); "Tillåtelsen 1 § gäller …" and "Tillåtelsen att parkera 1 § gäller …" without the "i" (Örnsköldsvik Trädgårdsgatan ×3: fee and limit in their hours only); "Tillåtelsen (att parkera) i/enligt 1 § och 2 § gäller …" (Norrtälje Centralvägen); "fordon med en fordonsvikt understigande 5 ton" = cars (Rättvik's lorry park ×4: banned in weeks 30–32, was Sundays all year); "Tidsbegränsningen gäller ej på plats reserverad för rörelsehindrade" (Vellinge Esplanaden ×2 were a disabled bay); "Övrig tid får endast fordon med rörelsehindrade …" after a bay for the same permit holders (Orust ×4 lines: fee in its season and on every day); how to stand, an offer to pay for more time after the limit (Söderhamn ×4), the "ger inte rätt" reminder said about several paragraphs, the parking-disc sentence with "med stöd av". New flags that grey a line one line cannot hold: `sideHours` (hours for one of the two sides a ban names: Karlskrona Fänkålsgatan ×2, Svedala ×2), `placeLimits` (places with a limit each, named by paragraph: Norrtälje Kyrkogatan), `bayPart` in more word orders (one bay of a car park for permit holders: Norrtälje Gustafsvägen, Rubingatan ×4, Köpmannagatan ×2, Hantverkaregatan were "reserved" for every car), and the pipeline rule `bayLimitInsideBan` (a street ban whose marked bays have their own limit, on a line that holds only the limit: Sjöbo Norregatan, Katrineholm Stora Malmsvägen ×3 answered "30 min / 4 h" for the whole street). Changed: 63 lines of 27 regulations in 12 municipalities (l 35, t 33, u 17 greyed, f 7, v 2); no ban removed except Rättvik's Sunday ban, which the text does not have. Independent check of all 30 changed regulations (texts and old and new lines only): 27 confirmed, 3 not (Orust 1421 2026-19, 2026-21, 2026-25: the bay's own sentence puts the fee in 16 Sep–14 May, "Avgiftsplikten gäller" in 15 May–15 Sep; the text contradicts itself, so that reading was taken out for such texts, a test keeps them half-read, data rebuilt from the committed files). After: 1,808 lines of 1,208 regulations unread. Pool: 0 unreviewed; NOT ticked (this batch taught about 15 shapes). Left in `unread-batch1.jsonl` (rows worked are marked `changed 2026-12-03`), looser: Danderyd Skeppsvägen 0162 2001-1310 (residents only Mon–Fri 09–17, shown as a fee for all), Huddinge Byggmästarvägen 0126 2022-243 (buses only in the rush hours, 30 min otherwise), Bengtsfors Gjutaregatan (two sides), Sundsvall Storgatan 2281 2018-513 and Örnsköldsvik Centralgatan 2284 2026-00094 (the verb or the hours are garbled in the text), Kiruna Torneträsk, Motala Kommunhuset (a car is banned either way), Sotenäs Hästedalsvägen (refused by the check of 1 Dec, leave), and the fee-hour rows whose text lacks a word (Jönköping Trädgårdsgatan, Skövde Richerts gata, Kungsbacka's charging bays, Gotland Fiskmåsen). Next batch: those rows; if it teaches fewer than three shapes, the exit rule's count starts.
- 2026-12-03 · batch 3. Scan before: 1,808 lines of 1,208 regulations with an unread sentence (238 lines "no rule text", no other shape over 14 lines). Pool `--unread`: 0 unreviewed, so the batch was the open rows left in `cities/qa/unread-batch1.jsonl` (17 opened) and the 30 most common unread shapes of the scan (88 more regulations opened): 105 regulations read by hand against text, parse and line. In most of them the register's line already says what the text says (the unread sentence only kept the line "unverified"); the lines that were wrong are the ones changed below. Taught, each with a test: the words "får fordon" missing from the permission sentence or caught inside its "med avvikelse från …" clause (Sundsvall Storgatan 2281 2018-513 was open with a fee in summer, when the area ban holds: looser; Jönköping Trädgårdsgatan charged around the clock instead of Mon–Fri 09–18 and Saturday 09–15; Kungsbacka Särö centrumväg, Gårdskullavägen, Uddavägen ×12 lines now read, same rule); "får fordon Parkering under högst …" (Skövde Rotegatan: 5 kr/tim Mon–Fri 08–18 instead of 20 kr around the clock, and the residents' 7 days no longer a limit for every car); "får fordonet inte parkeras" for the second side of a street (Bengtsfors Gjutaregatan: both sides' bans read, the line goes grey); "Tillåtelse i 1 § gäller under tiden …" (Tanum Resövägen: 4 h in 15 Jun–15 Aug, 24 h otherwise; was 4 h all year); "Tillåtelsen gäller endast under 3 timmar" (Örnsköldsvik Östra Dalgatan: a disabled bay with 3 h, was drawn as a ban); Ulricehamn's disabled bays with the limit as a sentence of its own, "Vardagar utom vardag före helgdag får fordon endast parkeras i tre timmar i följd mellan klockan 08.00 och 18.00. Samt vardag före helgdag …" (×5 bays get their 3 h); "Förbudet att parkera i paragraf 1 § gäller under tiden 4 juni - 30 juli" (Hudiksvall, same data); and ten sentence shapes that carry no rule ("Förbudet gäller ej om andra bestämmelser finns", "Tillåtelsen gäller endast utmärkta parkeringsplatser", "Tillåtelsen i 1 § gäller ej släpvagnar", "… gäller inte på platser med annan reglering som utmärkts med vägmärken", "Föreskriften gäller fr o m den … och skall utmärkas …", "Skyltning skall göras med skylten …", "Förbudet gäller inte fordon som parkeras på yta avsedd för parkering / markerade platser …", "Parkering endast tillåten på markerade platser", "Tillåten parkering på markerade parkeringsplatser", "Övrig tid parkering"). 59 texts read differently, 47 regulations (88 lines) are now fully read; changed: 11 lines of 11 regulations in 7 municipalities (l 9, t 3, f 2, v 1, u 1 greyed); one ban lost (Örnsköldsvik Östra Dalgatan, now the disabled bay the text describes). Independent check of all 12 changed regulations (texts and old and new lines only): 11 confirmed, 1 not (Örnsköldsvik Skogsgatan 2284 2023-00447, "Förbudet att parkera i paragraf 1 § gäller under tiden vardagar … 08.00 - 18.00": the next sentence, "… 02.00- 08.00 och jämna datum", can be read as every night or as even dates only; that reading was taken out for the hours form, a test keeps the text half-read, data rebuilt from the committed files, the line keeps its all-day ban). After: 1,720 lines of 1,161 regulations unread. Pool: 0 unreviewed; NOT ticked (this batch taught 8 slips and 10 no-rule shapes, but only 11 lines were wrong: the rest of the tail is mostly lines that are already right). Left, looser rows in `unread-batch1.jsonl`: Huddinge Byggmästarvägen 0126 2022-243 (buses only in the rush hours, 30 min otherwise: needs a reservation with hours plus a limit outside them, one line), Örnsköldsvik Centralgatan 2284 2026-00094 (garbled; shown as a taxi bay, the safe side), Kiruna Torneträsk and Motala Kommunhuset (a car is banned either way), Sotenäs Hästedalsvägen (refused on 1 Dec, leave). Also seen, not fixed: a disabled bay written "Tillåtelse i 1 § gäller parkering av fordon med stöd av parkeringstillstånd enligt 13 kap. 8 § …" (Täby Estrids torg 0160 2023-77, grey today) and Järfälla's "Fordon parkeras mot avgift enligt taxa A" (×6 lines, fee already in the data). Next batch: the shapes of 5–10 lines left in the scan that are not plain no-rule sentences ("Tidsbegränsningen gäller …" with no limit stated: Tyresö, Gävle, Norrköping, grey today; Falun's "udda/jämna veckor"); if it changes fewer than five lines, count it as the first of the exit rule's two batches.

### 4. [ ] Fee around the clock
`--check feeAllDay` (2,006 lines in 43 municipalities, 750 unread regulations on 20 Nov). Most texts give fee hours,
or point to a fee table ("taxa") whose hours are in another regulation of the same municipality. Find the general
rule per municipality (where its fee hours are written) rather than line by line. When the hours cannot be found in
any text, the line keeps "fee – see the sign" (`fu`), never a guessed table.
Exit: the pool is empty.

Log:

### 5. [ ] Two regulations on one stretch
The audit's `conflict` (a ban line and a permission line from different regulations on the same stretch, 3,039 lines)
and `dup` (the same line drawn twice from different regulations, 2,288 lines). The map shows one line and a tap
answers with either regulation. This project is design first, then small safe steps:
- Batch 1: no fixes. Draw 120 pairs from `audit.json` (`checks.conflict.rows`, `checks.dup.rows`), read BOTH texts
  of each pair, and sort them: (a) the older regulation is replaced by the newer one for the same stretch and side,
  (b) the two sides of the street, (c) a street ban plus a permission for marked bays (the permission is right where
  the bays are: usually nothing to fix), (d) a temporary and a permanent regulation (rdt-temp's job), (e) other.
  Write the shares and five examples per class here, and a short plan for the largest safe class.
- Later batches: one class per batch, as a pipeline step with tests (like `rdt-strips.mjs` and `rdt-temp.mjs`).
  For (b): move each line a few metres to its own side only when the text names the side ("norra sidan", house
  numbers on one side) and the line's direction makes the side unambiguous; otherwise leave it. For (a): drop the
  older line only when the newer text repeals it by name or covers the same stretch, side and kind of rule.
  After applying, read 30 changed pairs against both texts; under 95 % confirmed, revert and write why.
- What only the app can solve (showing both answers for one tap) is written up for the owner, not built here.
Exit: classes (a) and (b) handled or shown unsafe, with the counts before and after.

Log:

## Done

### 1. [x] The app allows more than the sign: flagged lines
The audit's "looser" leads, smallest and most harmful first. One batch per check, in this order:
`--check limitMissing` (text has "högst N tim", the line has no limit; 189 regulations on 20 Nov),
`--check weekdayBanMissing` (text names a weekday, the line has no ban that day),
`--check feeMissing`, `--check feeHoursUnread`, `--check banButPermission`.
A check's count is a lead, not an error count: many rows are right once the text is read (the weekday is an exception,
the limit belongs to another paragraph). Fix the sentence shapes behind the real ones.
Exit: every check above has an empty pool (run `node cities/rdt-audit.mjs` first so `audit.json` is current).

Log:
- 2026-12-02 · no batch could be drawn: after `node cities/rdt-audit.mjs`, `--check limitMissing`, `weekdayBanMissing`, `feeMissing`, `feeHoursUnread` and `banButPermission` each answer "0 regulations: nothing unread is left in this pool" (the sweeps of 20–27 Nov read every flagged regulation, and project 0 worked their findings). The audit still counts limitMissing 345, weekdayBanMissing 123, banButPermission 86, feeMissing 12, feeHoursUnread 4: leads on regulations already read, not unread ones. Exit rule met, ticked.

### 2. [x] Read every regulation in the towns where people use the app
Outside Stockholm, Göteborg and Malmö the live users are few and concentrated, so these towns can be read completely.
Batches of 240 with `--only`, one group at a time, in this order:
1. `uppsala,solna,sollentuna,upplands-vasby` (1,875 unread regulations on 20 Nov; read in full by sweep wave 1, 20 Nov)
2. `nacka,sundbyberg,jarfalla,huddinge,taby,danderyd,lidingo`
3. `haninge,tyreso,botkyrka,sodertalje,varmdo`
4. `vasteras,orebro,linkoping,norrkoping,helsingborg,jonkoping,lund,umea,gavle,eskilstuna,karlstad,vaxjo,halmstad,sundsvall`
The daily measuring run re-ranks this order once a week from where street taps come from; follow the order written
here when the run starts. A group is finished when its pool is empty; say so in the log with the group's result
(correct / stricter / looser / grey over all its batches).
Exit: groups 1–3 finished. Group 4 is worked only when nothing else in the queue is open.

Log:
- 2026-12-02 · no batch could be drawn: the pools of groups 1, 2 and 3 are empty (`--only` answers 0 unread for each; all were read in full by the sweep waves, whose findings were project 0). No per-group result can be given from batches of this project; the sweeps' rows are in `sweep/findings/`. Exit rule met (groups 1–3 finished), ticked. Group 4 stays the fallback when the queue is empty.

### 0. [x] Findings of the sweeps
A sweep (`sweep/README.md`) reads thousands of regulations with many readers at once and writes what it finds to
`sweep/findings/<name>.jsonl`: one line per regulation that a reader did not judge "ok" (verdict loose / strict / grey /
unsure, what the text says against what the app shows, a pattern, a short quote). A sweep fixes nothing. This project
turns its findings into fixes. While a findings file has open rows, this project comes first.

One batch:
1. Take the oldest findings file that is not listed as finished in the log below. Group its rows by pattern (the
   `pattern` and `what` fields; readers word the same thing differently, so group by meaning). Work the groups in this
   order: `loose` first (largest group first), then `grey` with `clear: true`, then `strict`, then `unsure`.
2. Take as many groups as one run can do well (normally 3–6). For each group, read the regulations again yourself
   against the text (`rdt/texts/<code>.jsonl.gz`, Stockholm: branch main `rdt/rdt.jsonl.gz`): a reader's verdict is a
   lead, not a decision. Where the reader was wrong, write that in the log and move on.
3. Fix the confirmed groups as general fixes with a test, exactly as in any project run (parser or pipeline step,
   never one street), apply, check, and publish under the publish rule. Rows from Stockholm (`"city": "stockholm"`)
   are fixed the way the weekly three-city check fixes Stockholm: a pull request against `main` with the same guard.
4. Log line: date, file, which groups (rows each) were confirmed and fixed, which were reader mistakes, how many rows
   of the file are still open. When every row of a file is fixed, refuted or written up as "cannot be settled from
   the text", write "finished: <file>" in the log.
Leads already grouped by the owner session (21 Nov), largest first; check each against the texts before fixing:
- (fixed 21 Nov, see the log) Turning-area bans greyed: plain all-day bans "På vändplatsen … får fordon inte (stannas eller) parkeras" / "I markerad
  vändplats …" whose line holds the right ban but carries `ut` (very short lines). About 330 regulations in Nacka, Täby,
  Södertälje (waves 2, 3, 5). The rule that greys short lines (rdt-tiny) should spare a line whose regulation is one
  plain all-day ban or reservation for the whole drawn area.
- Area-wide ban copied onto a cleaning street (`ov: 1` from rdt-overlay.mjs): an "on all roads in area X" ban is added
  to a street whose own regulation is a weekly or seasonal ban ("fredag 08–12, 1 nov–15 maj"). A cleaning ban only
  makes sense where parking is otherwise allowed, so the street is probably an exception to the area ban. About 15
  readers' flags (Sundbyberg, Nacka, Linköping, Björkhagsvägen, Eriksvägen, Villavägen …). This REMOVES bans: read the
  area regulation and five street texts first, and get the independent confirmation before publishing.
- "Parkering är dock tillåten under högst N tim … vardagar 08–21" on a disabled-only bay: the app keeps it reserved
  at all hours (about 15, Sundbyberg, Danderyd, Stockholm).
- Overnight fee windows split at midnight charge Monday 00–06 (Haninge taxa C, Södertälje).
- (fixed 21 Nov, see the log) A temporary ban that ends at a clock time ("… 28 februari 2027 klockan 16:00") ends at midnight before (`to` date).
- Järfälla taxa A: fee table "50 kr/dygn" is shown as 50 kr/h (display; check the table's unit).
- Seasonal fee paragraph not read ("taxa 9 … 1 juni – 31 augusti", Stockholm beach roads: Bredängs Badväg, Flatenvägen,
  Ålstens Skogsväg): FREE in summer where the text charges.
- Stockholm: an extra street-cleaning window in `s` from the ban day 16:00 to the next day 08:00 beside the text's
  08–16 ban (Bergviksvägen, Erik Tegels väg, Terriergränd, Bågvägen, Rissnavägen, Kummelvägen …): NO on the evening
  and night after. Likely from the city's servicetid record; compare with the text before trusting `s`.
- A date-parking line (`dp`, "datumparkering 02–16") answered FREE on both dates inside the window (Gävle, wave 6):
  check whether this is the both-sides rule in dpDay or a data fault.
- Stockholm loading zones: the limit in "Övrig tid får fordon parkeras under högst N tim i följd …" after the loading
  hours is not read, so the app shows unlimited parking outside them (Hans Werthéns gata, Skogsnävegränd,
  Ångermannagatan, Götalandsvägen, Ester Ellqvists Väg, Mäster Samuelsgatan …). Looser: high priority.
- A ban for some vehicles only ("cykel och moped klass II", Helsingborg Kungstorget) read as a ban for everyone.
- n-th weekday bans with "helgfria" ("1:a helgfria onsdagen") are kept as the plain n-th weekday (Jönköping, Örebro).
- Karlstad: the fee table shows "4 kr/tim" where the text names "taxa 4": check that the price is not the taxa number.
- A regulation's future end date ("upphör att gälla den 1 december 2026") is not copied to the line's `to` (Stockholm).
- The engine ignores a window's own `to` (temporary overlays `ov: 2`); harmless while the nightly build drops expired
  overlays, but the end is at 00:00 of the end date even when the text ends at a clock time.
- (22 lines fixed 21 Nov, see the log; check the rest) Bus-only (or other single-vehicle) bays where the text's hours belong to the time limit ("får endast buss parkeras
  … Tidsbegränsningen gäller 07–19"): the app reserves only in those hours and lets cars park the rest of the day
  (Linköping S:t Larsgatan, Västerås, Växjö, Helsingborg, Danderyd). Looser.
- A permission for one vehicle type read as a rule for every car ("får buss parkeras högst 5 min", motorcycle-only
  summer season turned into a summer ban for everyone; Helsingborg/Örebro "får endast personbilar parkeras" as a ban).
- (fixed 21 Nov batch 2, see the log) Växjö fee texts with fee hours given but `t` null + `fu`: PAID at all hours (Norra Esplanaden and others). Stricter.
  Measured 21 Nov: 47 lines of 27 regulations in cities/rdt/vaxjo.json; old texts "parkeras högst N dygn i följd mot
  avgift, zon X, vardagar kl 09–18 samt dag före helgdag kl 09–14" (the hours go to the limit only). Confirmed in
  waves 9–12 about 15 times: high priority.
- A stated start year typo ("3010-03-10") read literally: the ban never starts (Gävle 2180 2010-577).
- (wave 9) Stockholm: a ban sentence after a missing full stop is not read ("… 17.00 Under tiden torsdag klockan
  08–16 … får fordon inte parkeras"; Arkadvägen, Mariebergsgatan, 0180 2018-04057): FREE or PAID while the text bans.
  Looser. The same sentence with the full stop is read correctly.
- (wave 9) Stockholm "Parkering är dock tillåten …" exceptions: not read at all (ban shown at all hours), or a list of
  day types after it keeps only the first (Frejgatan: weekends shown reserved). About 6 rows. Stricter.
- (wave 9) Helsingborg: plain bans and limits on "markerat område" / "blå markerad sträcka" carry `ut` and are grey
  (about 7). Same family as the turning-area fix: extend that rule to plain all-day bans on marked areas.
- (wave 9) Västerås: "får endast fordon som används av boende i området med särskilt tillstånd parkeras" with fee
  hours is grey (6). The text says nothing about other hours; decide whether that is "reserved" or stays grey.
- (taxi, emergency vehicles, buses in regular service, chargeable cars and "Tillåtelsen gäller buss" fixed 21 Nov batch 2; the Västerås truck case is open) (wave 9) Vehicle words: "får taxi i tjänst parkeras" read as open to all (Växjö, looser); "gäller endast lätt
  lastbil och personbil" read as reserved for trucks (Västerås, stricter); "Tillåtelsen gäller buss" in its own
  paragraph not read (Sundsvall, looser).
- (wave 9) Växjö "utom dag före helgdag och helgdag" read as adding helgdag (stricter); Stockholm fee "taxa 10 kr/tim"
  with free first hours not read (looser).
- (wave 10) Typos in the text break the reading: Örebro "onddag" (the ban loses its day and applies every day,
  stricter) and "tmmar" (5 § and 6 § dropped: limit and Wednesday ban missing, looser). Tolerate common misspellings
  of day names and "timmar".
- (wave 10) A rule of the regulation this one replaced is still on the line (Arenastaden 4 h limit, Kapellgatan
  disabled-only). Stricter. Check how replaced ("upphävs") regulations are dropped.
- (wave 10) Night fee tables priced like the day table (Taxa B at the Taxa A price; Taxa D and B both 2 kr/h):
  check the fee-table prices in those towns.
- (wave 10) "får lastbil / motorcykel … parkeras" without "endast" read as a reservation (stricter); the opposite
  cases (taxi, buses) read as open. Settle the rule and apply it both ways.
- (wave 10, confirmed in the engine) The extra Stockholm servicetid window from 16:00 to 08:00 next day in `s` makes the
  app answer NO on its own (evaluate.js reads `s` as a ban), so those lines are stricter on that evening and night.
- (wave 11, confirmed in the engine) "1:a helgfria onsdagen": evaluate.js counts the plain n-th weekday (`nw`) and
  never skips a holiday. First real miss: Wednesday 6 Jan 2027 (Trettondedag jul) gets a ban that belongs to 13 Jan
  (Jönköping, Örebro). Fix before 6 Jan: a holiday-free flag on the window, read in the engine (app code: beta first).
- (wave 11) Night fee tables: Linköping 58000201 and 58000103 price every period, Taxa B 22–08 included, at the Taxa A
  price (10 and 2 kr/h). Check the town's Taxa B before changing; same question in Växjö and Norrköping notes.
- (wave 11) Dates written "15:april" drop the season (Eskilstuna Årbygatan: winter ban shown all year).
- (wave 11) Stockholm "Parkering är dock tillåten" windows stored in `s` (Rålambsvägen): part of the `s` problem above.
- (wave 13, rest of the country) A one-off dated ban held as a yearly season with no year (Piteå 20–28 July 2026,
  Linköping 28 Oct–15 Nov 2024): it comes back every year. Stricter. Carry the year into `fr`/`to`.
- (wave 13) Hours or seasons dropped so a ban or reservation holds at all times: school-day bans 07/08–16 (Forshaga,
  school yards), overnight stopping bans 20–02 (Dorotea), "1 maj – 30 november tillåtelse, övrig tid förbjuden"
  (Sundsvall), seasonal stopping bans, driving-school bays Mon–Fri. Stricter; the largest group outside the big towns.
- (wave 13) "Avgift behöver inte erläggas de N första timmarna" / free first hour with a parking disc: the app charges
  from the first minute (several towns). Stricter.
- (wave 13) Two paragraphs for different spots or sides merged into one line, so the stricter rule shows everywhere.
- (wave 13) Karlskoga and a few others: texts come through garbled; the line follows the title only (unsure).
- (wave 14) Time-limit hours read as the only hours parking is allowed (`aw`): NO in the evening and at weekends where
  the text allows free parking (Hudiksvall, several). Stricter.
- (wave 14) Per-day fees shown as per hour ("20 kr/dygn" answered 20 kr/h: Ystad, Järfälla and others). Fix in the
  fee-table unit for every town at once.
- ("laddbara fordon" fixed 21 Nov batch 2; "resande med tåg eller buss" and "endast släpvagnar" open) (wave 14) Spots for one purpose shown open to all cars: "får laddbara fordon parkeras", "resande med tåg eller buss",
  motorcycle-only, "endast släpvagnar". Looser: high priority.
- (wave 14) "enligt taxa N får fordon parkeras" not read as a fee (shown free; Lidköping and others). Looser.
- (wave 14, reading question) "Parkering är dock tillåten under högst N tim …" on a disabled bay: readers differ on
  whether it opens the bay to all cars or limits permit holders. Settle this with the independent reviewer before
  the disabled-bay fix above changes anything; until then the app keeps those bays reserved.
- (wave 15) Summer-only fees: the season is in the fee table's label ("15 kr/tim 1 juni–31 aug") but not in its
  periods, so the app charges all year (Vaxholm and about 6 others). Stricter. Skövde (1496): texts say 5 kr/h
  (40 kr/dygn), the generic table charges 20 kr/h (4 lines). Fix both in the fee tables.
- (wave 15) "torsdagar som infaller vardagar" read as `vardag` only: a Thursday before a holiday loses its ban
  (Skellefteå 2482, twice). Looser. It means vardag + fore.
- (wave 15) A ban sentence at the end of the text not read (a 21–05 stopping ban), and loading-exception hours read as
  the ban's hours (free at night under an all-day ban). Looser.
- (wave 16) Karlskoga (1883): 191 of 299 texts in rdt/texts/1883.jsonl.gz look garbled (PDF font encoding), so their
  lines follow the title only and cannot be checked. Re-extract those PDFs (another text layer or OCR), then re-read.
- (wave 16) "betala eller högst 1 tim med parkeringsskiva": only the fee is shown, the free disc hour is not (about a
  dozen across waves 13–16; Ängelholm and others). Stricter; drivers may pay when they need not.
- (wave 16) Written-out or week-number seasons not read ("mellan första november och 31 mars", "lördagen vecka 27 –
  söndagen vecka 28"); short day forms ("8-18 på vardagar och 8-15 på lördagar", Svedala) read as Mon–Fri all day.
Done: seasonal motorcycle bays without hours in the open window (main PR #8, 21 Nov). Stockholm's live data still
predates it: the city's API answered HTTP 500 on 21 Nov (nightly and a rerun), so the fix reaches the app with the
next nightly that can fetch. Sweep flags of this kind in Stockholm until then are already fixed.

Exit: every findings file is finished and no sweep is scheduled.

Log:
- 2026-11-21 · `wave1-2026-11-20.jsonl` (149 rows), first batch, with the same patterns in waves 2–8 · confirmed and fixed:
  (1) tiny lines greyed (56 grey rows here, about 600 over all waves): rdt-tiny now keeps a lone tiny line as fact when its whole rule,
  read from the text, is one plain all-day ban or one plain reservation (`plainWholeRule` in rdt-lib.mjs): 1,568 lines un-greyed (1,139 bans,
  423 reservations checked one by one against their parse; Nacka 256, Helsingborg 107, Höör 88, Södertälje 86, Mölndal 79, Täby 68); 434
  of the 664 grey findings outside Stockholm are now shown as fact; tiny lines with hours, limits or fees (664) stay grey by design.
  (2) end date with a clock time (4 loose rows, Uppsala): "upphör att gälla den 27 november 2026 klockan 16:00" now ends the line the day
  after (`endDay`), 120 lines; before, the app showed FREE on the whole last day. (3) Bus, truck and motorcycle bays whose hours belong to
  the time limit ("får endast buss parkeras högst 3 tim … Tidsbegränsningen gäller vardag 09-19", Sollentuna Kung Agnes väg, Linköping
  S:t Larsgatan: also the lead "Bus-only bays" above): stale open hours `o` removed, 22 lines reserved at all hours again. (4) "Övrig tid
  råder parkeringsförbud" after a limit on named weekdays (Solna Kristinelundsvägen): banned at night and at weekends. (5) "Förbudet gäller
  inte vid lastning och lossning (av gods)" / "för på- och avstigning" is an exemption, not an unread rule: Solna Gustav III:s boulevard
  "vardag" 09–12 now Saturdays too, Danderyd Studievägen and Skolgårdsvägen get their 07.30–08.30 stopping ban. (6) Stockholm loading
  zones, "Övrig tid får fordon parkeras under högst N tim" (5 loose rows here, the lead above): read as a limit outside the loading hours
  (13 Stockholm texts, Västerås Västra Ringvägen in the register); in main PR #9, NOT merged yet (see DAILY.md).
  Reader mistakes: 17 Uppsala rows "PAID at every hour" (fee tables 380xxxxx hold Mon–Sat 08–24 and the app is free outside them: the
  sheet tool had not loaded the table); 9 Stockholm motorcycle-season rows were fixed by main PR #8 before this run.
  Cannot be fixed here (told the owner 21 Nov, do not repeat): Stockholm's build ignores the fee hours the parser reads (taxa 9 beach
  roads, 3 loose rows: `applyRegulation` only fills `t` when it is empty) and adds the inverted 16–08 cleaning windows in `s` (5 strict
  rows): both are in main's build, outside the parser. 29 "parking disc not shown" rows are display only.
  Still open in wave 1 (about 35 rows): one-off wordings (Uppsala 2024-500 and 2025-83 "får fordon" missing, Upplands Väsby 2023-2
  "Stannande- och parkeringsförbud gäller dock …", Sollentuna 2018-440 utryckningsfordon, Uppsala 2019-646 bicycle garage shown as car
  parking, Solna "uddda veckor", Solna overnight fee hours per day type 2015-00049/-00055, Uppsala 2014-00032/2011-00021 fee days) and
  the grey Solna fee-plus-cleaning lines that are tiny. Next batch: these singles, then wave 2's loose rows.
- 2026-11-21 batch 2 · `wave1-2026-11-20.jsonl` singles, the loose rows of waves 2–3 and the same shapes in waves 9–14 · every row read again
  against its text; confirmed and fixed (parser, each with a test; 95 lines of 77 regulations in 33 municipalities changed):
  (1) a place followed straight by "parkeras" has lost "får fordon" ("På den del av X som anges i kartan parkeras under högst 4 tim"): 20 texts
  now read (Uppsala, Nacka Kvarnholmsvägen, Burlöv, Vadstena, Kumla); with "Tillåtelsen gäller 1 april - 31 oktober. Övrig tid får fordon inte
  parkeras" the rest of the year is banned (Uppsala Eriksbergsvägen, Söderhamn ×2 were free in winter). (2) "Parkeringsförbud övrig tid" /
  "Parkeringsförbud gäller övrig tid" / "Stannande- och parkeringsförbud gäller dock måndagar - fredagar …" (Täby Djursholmsvägen free 22–07,
  Nacka Diligensvägen free outside Wednesdays, Upplands Väsby 2023-2 had the ban hours as fee hours). (3) a permission for one kind of vehicle
  without "endast" is a bay for it: "får utryckningsfordon / taxi i tjänst / taxifordon / buss i linjetrafik / laddbara fordon parkeras",
  "Tillåtelsen gäller buss i linjetrafik", "Gäller alla bussar …" (Sollentuna Tingsvägen, Växjö Drottninggatan, Eslöv, Sundsvall Hamngatan, Värmdö,
  Alvesta gave every car the bay's limit; 6 grey lines became reserved). (4) a plain stopping ban "får inte fordon stannas." and "råder förbud mot
  att stanna eller parkera fordon" were never read (about 280 texts; nearly all lines already held the ban from the register, now verified), and
  "Förbudet gäller inte vid taxi i tjänst / för skolbuss och taxi / ej buss i linjetrafik" is an exemption: 10 lines the register showed as
  taxi-only at all hours now show the text's ban hours (Bräcke, Kristianstad ×3, Landskrona ×3, Markaryd, Mjölby, Solna). (5) second hour range
  keeps the weekdays of the first ("måndag - fredag 08-10 och 15-17", "klockan 7-10 samt 15-18": Upplands Väsby Ryttargatan, Lidingö Kalvhagsvägen,
  Södertälje Högåsavägen, Herrljunga). (6) hours first with their day types after a comma ("klockan 18.00 - 07.00, vardag utom …, klockan 00.00 -
  24.00, vardag före … och sön- och helgdag": Solna night-fee streets ×7 charged Mon–Fri around the clock). (7) Växjö "mot avgift, zon 2, vardagar
  utom dag före helgdag kl 09-18 samt dag före helgdag kl 09-14": the fee hours (19 texts, the lead above; fee "see the sign" in those hours,
  free outside). (8) small shapes: "uddda veckor", "högst15 min", "Övrig tid är parkeringen tillåten under högst 5 minuter" (Uppsala Götgatan),
  limit hours keep the day type the limit was stated with (Upplands Väsby Holmvägen, Hässleholm), "Övrig tid är parkering tillåten utan avgift och
  tidsbegränsning" (Danderyd Brovägen: fee and limit 09–17 only; it was shown free), a ban's season the register had put on the limit too
  (Järfälla Kopparvägen, Botkyrka Lagmansbacken ×6: `limitSeasonFromBan` in rdt-lib), Haninge Rudsjöterrassen bus bay.
  Reader mistakes or already right: Danderyd 2003-1860/-1862 (ban and limit both on the line), Täby 2015-00165 (fixed in batch 1), Solna 2022-2
  (parking is banned at all hours as the text says; one stopping flag per line). Cannot be settled from the text: Uppsala 2014-00032 / 2011-00021
  (fee days not named), Nacka 2025-00118 (text cut off). Still open in waves 1–3: Uppsala 2019-646 bicycle garage shown as car parking, Solna
  2020-00763 (fee 19–07 only, two fee tables in one sentence), Haninge 2026-319 (fee by named weekday: the fee table has no weekdays),
  Örnsköldsvik 2284 2026-00094, Alvesta 0764 2016-19 "resande med tåg eller buss", Täby multi-part 2021-00137 / 2022-98, Danderyd 2001-1310,
  and motorhome bays whose "högst N tim" hours are read as the hours the bay is reserved (Varberg 1383 2014-00190, grey: a first try gave 49
  bays a limit and broke the 20 Nov caravan test, taken out). Independent check: 60 changed lines (every one that lost or narrowed a ban, limit,
  fee or reservation), 59 confirmed; the one not confirmed (Varberg, an open-hours flap on a grey line, not from this batch) was restored.
  Next batch: the open rows above, then the strict and grey-clear rows of waves 2–3.
- 2026-11-22 batch 3 · the loose rows of ALL waves outside Stockholm (291) and the strict rows of waves 1–15 (189): 480 regulations / 678 lines read again
  against today's lines by 8 readers, then each fixed group by hand against its text · on today's data: 103 correct (44 of the loose rows and 59 of the strict
  rows were already fixed or reader mistakes), 248 looser, 121 stricter, 8 unsure · confirmed and fixed, each with a test (295 lines of 195 regulations in
  55 municipalities changed): (1) bays for one kind of vehicle or a named group that showed as a limit for every car (73 lines newly reserved, 20 of them
  were grey): "får endast släpvagn(ar) / fordon klass II / motorfordon över 3,5 ton … / personbil med tillkopplat släpvagn / båttrailer parkeras", vehicle
  lists without "endast" ("får motorcykel och moped klass I, parkeras", "får moped klass I och moped klass II", "får bussar / turistbussar (stannas eller)
  parkeras", "får elbilar"), "ska vara laddplats" as the whole sentence, "får endast fordon med tillstånd / besökare till … / fordon för
  biblioteksverksamhet parkeras", "Tillåtelsen gäller (dock) endast (för) besökare / personal …", disabled bays worded "endast sådant fordon … rörelshindrad",
  "får - under högst 2 timmar - endast sådant fordon", "får fordon parkeras högst 2 timmar för rörelsehindrade personer med tillstånd", a glued "helgdag.2 §";
  a visitors' bay with hours and "Övrig tid får fordon parkeras" is open outside them (Orust ×2); inside an area parking ban a bay's hours no longer open the
  other hours (Hudiksvall). Not touched: "motor- och släpfordon under 3,5 ton" (ordinary cars), residents' permits. (2) "Övrig tid 24 timmar." / "Övrigt tid
  2 timmar" / "Övrig tid gäller parkering max 24 timmar." / "Övrig tid är parkering tillåten under 24 timmar i följd" / "Övrig tid får fordon parkeras 24 tim":
  a second limit outside the stated hours or season (Gnesta ×3, Tanum ×2, Ronneby, Partille, Laholm, Mariestad). (3) a limit of a day or more before "mot
  avgift <hours>" ("högst 10 dygn i följd och mot avgift vardagar … 09–18", "högst 24 timmar i följd mot avgift, zon 1, …") holds at all hours, the hours are
  the fee's: 96 texts, about 180 lines (Västervik, Växjö, Kalmar, Södertälje, Borlänge, Ystad). (4) exemptions: "Förbudet gäller inte under tiden onsdag
  klockan 08–16" after an all-day ban = parking only then (Nyköping); an exemption for loading, boarding, refuse trucks or school transport with its own
  terms leaves the ban standing (Gnesta, Vetlanda, Töreboda showed N minutes of free parking; Mönsterås, Hudiksvall a ban by day only); an unread dated or
  timed exemption where the register had made the exemption's hours the ban's is grey (rdt-reparse `unreadExemptionOnly`, 7 lines: Helsingborg F M Franzéns
  gata ×3 "3:e måndagen i månaden", Borlänge Musikanten, Ovanåker, Laxå). (5) day types and small shapes: "vardagar utom sön- och helgdagar" = Mon–Sat
  (Västervik), "vardag rore sön-" (Gotland), "Förbudet gäller vardagar, mellan klockan …" (Vilhelmina), "får motordrivet fordon / motorfordon / bil parkeras"
  (Bjuv ×12, Kiruna, Mönsterås, Ulricehamn, Värnamo), Degerfors' "får fordon 3 kap. 48 § trafikförordningen (1998:1276) parkeras" and "Tidsbegränsningen och
  gäller" (17 texts), "Tidsregleringen gäller …" (Mölndal, Karlskrona, Helsingborg), "enligt kartbild och enligt taxa 1 får fordon parkeras" is a fee
  (Lidköping ×9, were free: now "fee – see the sign").
  Reader mistakes or not errors: Alvesta 0764 2016-19 "fordon med resande med tåg eller buss" (commuter parking, any car), Mjölby ×6 and Karlskrona 2015-70 (a
  stopping ban shown as a parking ban: display of `sb`, no car is let in).
  Still open among the loose rows (165 regulations, next batch, largest first): plain "vardag(ar)" kept as the register's Mon–Fri where the sentence is
  unread for another reason (Ydre, Gnosjö, Finspång, Svedala ×5 "8-18 på vardagar och 8-15 på lördagar", Burlöv, Eslöv); Mölndal "Avgiftsplikten gäller vardag
  samt sön- och helgdag" ×7 (the fee hours are in the town's taxa regulation, not in the text); "Datumparkering gäller på denna plats" (Sandviken ×5, Kiruna,
  Ludvika ×2, Upplands-Bro); seasons bound to the wrong rule (Sotenäs ×5, Orust ×4, Båstad, Lysekil, Kiruna, Luleå); "Parkering är dock förbjuden …" /
  "Fordon får dock inte parkeras onsdag …" bans not read (Borgholm ×2, Vaxholm ×2, Karlshamn, Öckerö, Karlskrona); "N:e helgfria <weekday>" (Jönköping ×3,
  app side); week-number bans (Vellinge ×2, Rättvik); exemptions with a bay limit (Lekeberg, Rättvik, Tanum 2024-4); single texts (Uppsala 2019-646 bicycle
  garage, Täby 2021-00137 / 2022-98, Haninge 2026-319, Gävle 2010-577 year 3010, Örebro 2026-01257 two periods, Kungsbacka ×4). The 121 stricter rows are
  untouched: "Parkering är dock tillåten under högst N tim" on disabled bays (about 25, the reading question above), "dock tillåten" exceptions cut out of bans,
  seasons and school days dropped, two sides merged.
  Independent check: every line that lost or narrowed a ban, limit, fee or reservation, every un-greyed line, and 28 others (62 lines): 61 confirmed, 1 not
  (Orust Södra Strandvägen was reserved around the clock on the first pass: the open hours were not carried over; fixed in rdt-reparse and confirmed on a second
  check). Rows of the files still open: about 165 loose, 563 strict (189 of them read today, 59 already right), 324 unsure, 1,328 grey outside Stockholm; Stockholm 45 loose, 69 strict.
- 2026-11-24 batch 4 · the 175 loose rows outside Stockholm whose lines had not changed since the sweep, read again by hand against their texts, largest groups first ·
  confirmed and fixed, each with a test (138 lines of 87 regulations in 45 municipalities changed; 53 of the 175 rows now differ from the swept line):
  (1) day types (about 25 rows): where the parser reads a window and the line holds the same hours, the text's wider day types replace the register's, also when
  another sentence is unread (`dayTypesFromText` in rdt-lib: plain "vardagar" = Mon–Sat, "vardagar och vardag före sön- och helgdag", three day types listed, Hagfors'
  "vardagar, dock ej dag före …" held as Saturdays; never narrower, never on a text window without day words); parser: "torsdagar som infaller vardagar" includes a
  Thursday before a holiday (Skellefteå ×5), "samt helgdag kl 00–24" is Sunday (Växjö), hours before ", vardagar och vardagar före sön- och helgdag" (Hässleholm),
  "Bestämmelserna gäller vardagar och helger samt dag före helg" (Partille), school-transport bays and plain bans worded "får inte annat fordon än skolskjuts parkeras",
  "råder parkeringsförbud vardagar kl …", "Förbud att parkera skall gälla vardagar …" (Åsele, Sunne, Ydre, Gnosjö: Saturdays were free; Sunne was banned on Saturdays
  only). (2) ban sentences not read: a ban with its own hours is now added when the only unread sentence is about the permission (Borgholm ×4 lines, Öckerö ×3 had no
  morning/night ban); "Förbud att stanna och parkera på X gäller mellan 21-05 alla dagar" (Karlshamn), "Parkeringsförbud på sträckan råder under tiden …, med undantag
  för varutransporter" (Falun), "melllan" (Vaxholm ×2: Wednesday ban Nov–May), ", under övrig tid får fordon inte parkeras" in the same sentence (Österåker),
  "Övrig tid parkeringsförbud" after "Villkoret gäller <season>" (Karlshamn), a taxi stand outside the limit's hours ("Övrig tid … ändamålsplats för … taxitrafik",
  "Övrig tid gäller Taxiplats": Kungsbacka, Skövde, Jönköping were free at night). (3) second periods: "Förbudet gäller under tiden 14 september - 5 oktober och 30
  november - 21 december" (Örebro Kungsgatan: the ban from 30 Nov was missing), "klockan … 20 augusti - 23 december samt klockan … 7 januari - 14 juni" (Stenungsund),
  "00.00 - 07.00, 09.00 - 14.00 och 17.00 - 24.00" (Kungsbacka), "16,30" (Vellinge), "8-18 på vardagar och 8-15 på lördagar" (Svedala ×5), two limits each with its
  season (Karlshamn). (4) date parking by reference: "Datumparkering gäller på denna plats", "Övrig tid gäller datumparkering", "På X gäller gatuparkering enligt
  datumparkering" (Sandviken ×8, Ludvika ×2, Upplands-Bro, Gävle: `dp` with `ref`); Kiruna's "dock längst 30 minuter" is the limit and the 00–08 hours are date parking's.
  (5) a season on the limit that the text does not give it (`limitSeasonNotInText`: the fee's season, the season a ban is lifted in, or no season in the text):
  the limit holds all year (Båstad ×2, Orust ×11 lines, Lysekil ×7, Kiruna Porfyrvägen ×4, Sotenäs Köpmansgatan); Luleå Rundgatan is banned Nov–May.
  Reader mistakes or not errors: Mjölby ×6, Trelleborg, Falun 2020-00179, Karlskrona 2015-70 (stopping ban shown as a parking ban: no car is let in), Alvesta 2016-19.
  Independent check: all 15 regulations (35 lines) where a ban, a limit or grey was narrowed or lifted: 15 confirmed. Of 12 stricter ones checked as well, 8 confirmed;
  the reviewer's 4 remarks are about wording, not about letting a car in (a taxi stand shown as "no parking" ×2, Österåker's parking ban at night flagged as a stopping
  ban, Örnsköldsvik "… klockan 02.00- 08.00 och udda datum" may also mean every day): kept, all four are stricter than the old line.
  Still open among the loose rows (122 unchanged lines; some are right already): permissions that hold only in stated hours or a season as an exception from an area ban
  (Gävle 2026-211/-213, Vimmerby, Örebro 2024-00321, Örnsköldsvik ×2, Östersund, Sotenäs 2025-15, Lysekil 2022-10, Sundsvall ×2, Laholm, Gislaved); Sotenäs 2025-34/-42/-44/-45
  (seasons of "villkoren i 2 §/3 §" swapped: the paragraph count does not line up); Mölndal fee days ×7 (not in the text); motorhome bays "personbil klass II" with a
  day fee (Ängelholm ×3, Karlstad); residents-only (Kalmar ×3, Uddevalla, Vaxholm, Orust 2022-4); "N:e helgfria" (app side); week-number bans (Vellinge ×2, Rättvik);
  Strömstad Ångbåtskajen (heavy-vehicle ban plus "Övrig tid får fordon inte parkeras": inverted on the line); Eslöv 2021-16, Ljusdal, Nybro and Ulricehamn (garbled day
  lists), Lerum and Tanum 2025-33 "Övrig tid … 24 tim" with a trailing word; singles from batch 3's list. Then the 512 strict rows whose lines are unchanged.
- 2026-11-24 batch 5 · the strict rows outside Stockholm (563), grouped by pattern and the five largest groups that the parser can settle read again by hand against their
  texts (about 260 rows) · confirmed and fixed, each with a test (145 lines of 93 regulations in 38 municipalities changed; 82 strict rows now differ from the swept line):
  (1) a limit's hours taken as the only hours parking is allowed (`aw`, 72 lines): "… får fordon, med avvikelse från … parkeringsförbudszon, parkeras. Tillåtelsen att
  parkera i 1 § gäller dock högst 1 tim i följd. villkoret gäller under tiden vardagar … 09.00 - 16.00" and "… gäller dock högst 24 timmar i följd, vardagar utom …": the
  permission has no hours, "dock högst N" only limits it (Hudiksvall, 33 regulations answered NO every evening and weekend: the open question of 25 Oct, settled by the
  wording "villkoret gäller"); the title of the regulation a text replaces ("… träder i kraft …, då … om förbud att parkera på X ska upphöra att gälla") no longer
  counts as a ban context (Perstorp Bryggaregatan, Burlöv Hamngatan, Linköping Hedborns gata). (2) "får fordon inte parkeras (under) längre tid än N / i längre följd än N"
  is a limit, and a "Förbudet gäller <hours>" after it, or after "parkeras under högst N" in a text that bans nothing, gives the limit's hours (Sollefteå ×3, Vilhelmina ×2,
  Laxå ×2, Lund, Filipstad, Hallstahammar, Lycksele, Tingsryd, Lomma, Salem: 19 lines were drawn as bans). (3) exceptions to an all-day ban: "Parkering är dock tillåten
  april - november" leaves a winter ban (Ulricehamn ×6); "Parkering är dock tillåten under högst 2 tim mellan klockan 06.00 – 22.00" = allowed then with the limit, banned
  outside (Värnamo), without hours a plain limit (Forshaga). Not when the exception is for marked bays, for loading, or on one named weekday. (4) a bay for one kind of
  vehicle with "endast" and its own hours or season, no limit, fee, ban or area ban in the text, is open at other times (12 lines: Simrishamn ×3, Vänersborg ×2, Varberg,
  Upplands-Bro, Söderköping, Sigtuna, Mjölby, Trelleborg, Årjäng; rdt-reparse now writes the off-season `o` window as the engine does for Stockholm). (5) hours and seasons
  of a ban that were dropped: "den 15 maj t.o.m. 15 september", "30:april", "mellan kl 18.00 – kl 02.00", hours straight after a season, "får fordon under tiden … inte
  parkeras", "får fordon på tisdagar inte parkeras …", "Förbudet gäller på dagar med jämna datum …" beside its own plain ban (Bollnäs ×3), "Tillåtelsen gäller 1 maj - 30
  november. Övrig tid är parkering förbjuden" (Sundsvall ×2: winter ban only), "Tidsbegränsningen gäller alla dagar" after the hours (Huddinge), date parking's season
  (Kiruna); pipeline: the register's weekly twin of an n-th weekday ban is dropped (`nthWeekdayFromText`: Hässleholm ×5 were banned every Tuesday, not one a month).
  Left as they are, on purpose: "Parkering är dock tillåten under högst N tim" on disabled bays (about 25 rows: the bay stays reserved, the rule of this project);
  an all-day ban with "Under tiden onsdag klockan 08.00 - 16.00 får dock fordon parkeras" or "… dock tillåten 4 tisdagen i månaden 08.00 - 18.00" (Borlänge ×12,
  Nyköping ×5, Helsingborg ×9: read literally parking is allowed only on the cleaning day, which looks like the register's form filled in backwards; the lines stay banned,
  the safe side: the sign decides); exceptions for marked bays on a banned street (Mjölby, Katrineholm, Båstad, Vallentuna: the line is the street).
  Independent check of all 97 distinct changed lines by a reviewer who did not write the fixes: 95 confirmed, 2 not: Kalmar Gustaf Adolfs väg 0880 2025-51 ("Tillåtelsen
  gäller vardagar utom … under högst 24 tim" without "dock", inside an area ban: weekends stay closed) and Tanum Sjövägen 1435 2017-46 ("dock tillåten under högst 5
  minuter för i och urlastning": the ban stays). Both readings were taken out of the parser (with tests), the data rebuilt from the last commit; nothing unconfirmed is in.
  Still open among the strict rows (481 unchanged; many are not parser errors): disabled bays with hours and an explicit "Övrig tid får fordon parkeras" (Söderhamn ×3,
  Laholm, Sundbyberg 2025-00018, Karlskrona 2010-0833: reserved around the clock, next batch); fee or free disc time (Kungsbacka ×13, Ängelholm ×5, Tanum, Sotenäs),
  free first hours (Skellefteå ×3, Nyköping) and per-day prices: display, app side; fee seasons missing in the fee table (Vaxholm ×12, Borgholm ×8, Landskrona ×2, Båstad,
  Lysekil, Vellinge, Ystad) and Skövde's prices (×8): fee tables; vehicle-class bans read as general (bicycles, motorhomes, heavy vehicles: about 20); area-ban overlays
  `ov: 1` on streets with their own rule (about 17, removes bans: needs the area texts); multi-part texts merged (Norrtälje ×12, Säter ×4); school days and school terms;
  week numbers; one-off dates kept as yearly seasons; stopping flag from the title (display).
- 2026-11-25 batch 6 · the 452 strict and 157 loose rows outside Stockholm whose lines had not changed, grouped again; six groups read by hand against their texts (about 190 rows) ·
  confirmed and fixed, each with a test (132 lines of 74 regulations in 48 municipalities changed; every fix measured on all 70,817 texts: 99 parse differently, none in Stockholm):
  (1) bans and bays that are for other vehicles (41 lines now "no rule for cars", `hv`): bicycles and mopeds ("får cykel och moped klass II inte parkeras", "får cyklar inte parkeras
  utanför … cykelställ", "… endast parkeras i särskilt anordnade cykelställ": Linköping Resecentrum ×12, Helsingborg Kungstorget, Konsul Perssons plats, Lund Västra Stationstorget,
  Örebro Köpmangatan, Varberg resecentrum ×5 was a motorcycle bay), "Förbudet gäller endast (för) husbilar / lastbil / lastbil, tung lastbil, fordonståg och släpfordon" (Borgholm ×4,
  Kiruna ×4, Mariestad ×3, Mora ×2: the parser dropped the ban but the register's stayed), "får personbil klass II och släpvagn inte stannas eller parkeras" read as a motorhome BAY
  (Falkenberg, Karlshamn, Båstad), "Tillåtelsen gäller inte husvagn och husbil … 20–06" (Höganäs), detached trailers (Krokom), "Parkering är förbjuden utanför markerad plats" is
  where to stand (Karlskrona ×2). (2) reservations the register held but the text does not give (38 lines): "Tillåtelsen gäller endast lätt lastbil och personbil klass I" is no
  truck bay (Västerås ×12, Köping ×3); a new pipeline rule (`carsPermitted` in rdt-lib) drops a register reservation when the fully read text plainly lets every car park and
  reserves nothing ("får fordon parkeras mot avgift": Jönköping Kapellgatan, the lead of wave 10; "får endast personbil klass I och motorcykel parkeras": Ystad ×5, Simrishamn, Lerum,
  Helsingborg; Mark Boråsvägen; Borgholm Verdandi gränd ×4); what permit holders get on top of a permission for every car is read as that ("Rörelsehindrad person med
  parkeringstillstånd … får parkera under högst 3 tim": Visby ×10 lines were "disabled only", Falkenberg Storgatan ×2). (3) disabled bays reserved at stated hours whose text says
  "Övrig tid får fordon parkeras" / "övrig tid är det allmän parkering" (the group named for this batch): open to all outside those hours (`o`, 12 lines: Söderhamn ×3, Laholm ×4,
  Sundbyberg ×3, Karlskrona). Bays with "Parkering är dock tillåten under högst N tim" or with hours and nothing about other times stay reserved, as before. (4) permissions inside
  an area parking ban ("med avvikelse från … om förbud att parkera …"), the loose rows: the permission's own hours are allowed-only hours (Örebro Almbyvägen was open at night), a
  seasonal permission leaves the area ban the rest of the year ("… under högst 8 dygn i följd mot avgift under tiden 15 juni - 15 augusti": Lysekil ×4; "Tillåtelsen att parkera gäller
  under tiden 1 oktober - 31 maj": Östersund; "Tillåtelsen gäller endast under perioden …": Örnsköldsvik; "Tillåtelsen i 1 § och villkoren i 2-4 §§ gäller mellan 1 juni och
  31augusti": Sotenäs Skolgatan ×2): bans added on 9 lines. (5) hours and seasons that slips of the pen had hidden: "07 0ch 16" (Simrishamn), "(Tidsbegränsningen gäller" (Sollefteå),
  "mellan klockan 03:00 och klockan 05:00" (Kumla ×2: banned around the clock), "från klockan 19:00 till påföljande dag klockan 01:00" (Jokkmokk ×2), "15 oktober till 15:april"
  (Eskilstuna), "15oktober-15 maj" (Värmdö ×2), "perioden I november" (Lycksele), "under augusti" (Orust), "Förbudet gäller ej juli månad" (Tidaholm, Jönköping Gärdesvägen), "den 1
  varje månad" (Eslöv), "Undantag från §1 på vardagar … då parkeringsförbud gäller" (Nynäshamn), hours before a paragraph with no full stop (Nynäshamn Järnvägsgatan), "sön- eller
  helgdag" read as Mon–Sat (Norrtälje ×2, parser only). (6) limits: days in the sentence after the hours ("… högst 2 tim i följd vardag klockan 08.00 - 18.00. Tidsbegränsningen gäller
  vardag utom dag före …": Tingsryd ×2), the limit's season kept when its hours follow (Askersund ×6, Vaxholm Hamngatan); exemptions and notes that kept a text half-read are ignored
  ("Förbudet gäller inte varutransporter": Vellinge Hamnvägen's summer ban held all year; "Parkeringen avser besökande": Salem; "Under samma tid ska föreskrifter … inte tillämpas":
  Katrineholm kept the register's daily twin of a first-Wednesday ban).
  Read and left: Uddevalla Brattgatan and Ludvika ("endast personbil med tillkopplad släpkärra": stay trailer bays), Karlshamn Stationsvägen ("Med fordon avses endast taxi": stays a
  taxi bay), Halmstad Norra Badvägen ("Parkering är dock tillåten under högst 1 tim … 1 juni - 31 augusti": only limits the summer, no winter ban), Orust Hamnvägen 2019-6 ("parkeras 1
  tim i följd" without "högst": not read as allowed-only hours), "får fordon parkeras <hours>. Tillåtelsen gäller högst N" (Tanum Nestorsvägen, Ulricehamn Tingshusgatan, Oskarshamn:
  the limit stays around the clock, the safe side), Vänersborg Bojortskajen ("Denna föreskrift gäller under tiden 1 oktober - 30 april": what holds in summer is not in the text),
  Gävle Slottstorget ×2 and Vimmerby Norrtullsgatan (hours before "får fordon" / without "klockan": still open at night, next batch), Ystad "den 15 varje månad" after the hours,
  heavy-vehicle 24 h limits shown for cars (Åstorp ×4, stricter only), "får lastbil / motorcykel parkeras" without "endast" (stays a bay: the rule of batch 2).
  Independent check: all 73 distinct changed lines (131 lines; every line that lost or narrowed a ban, limit, fee or reservation is among them) by a reviewer who saw only the texts
  and the old and new lines: 73 confirmed, 0 not. Its remarks, kept: Vaxholm Hamngatan's 2 h limit now holds 1 Sep–31 Mar only, as "Tillåtelsen gäller årligen 1 september - 31 mars"
  says (summer is probably another regulation's); the off-season bans in (4) assume the area ban holds all day; Båstad Italienska vägen's derived summer fee table lost its day cap
  (60 kr/dygn, display: fix in the fee-table step next batch).
  Still open (about 420 strict and 110 loose rows with unchanged lines; many are not parser errors): fee seasons and prices in the fee tables (Vaxholm ×12, Borgholm ×8, Skövde ×8),
  fee or free disc time and free first hours (display, app side), area-ban overlays `ov: 1` on streets with their own rule (about 17, needs the area texts), multi-part texts merged
  (Norrtälje ×12, Säter ×4, Härnösand's all-day twin of a limit), residents-only places (Kalmar ×3, Uddevalla, Vaxholm, Orust), school days and terms, week numbers, one-off dates kept
  as yearly seasons (Piteå, Strängnäs ×2, Huddinge), "N:e helgfria" (app side, before 6 Jan), disabled bays with "Parkering är dock tillåten" (about 25, left on purpose).
- 2026-11-25 batch 7 · the grey rows with a clear text (1,240 rows outside Stockholm, the next group in the order after the loose rows): 465 were shown as fact already, 487 are tiny lines with hours,
  limits or fees (grey by design), 287 regulations / 872 lines were grey for another reason. Every grey line in the country was sorted by why it stays grey (1,691 lines with a text: tiny 744, an unread
  sentence 257, a permission with conditions 246, residents' places 239, several places in one text 139, a slip in the text 45, beside roadworks 12, a season only 7), and the two largest groups the
  text settles were read by hand · confirmed and fixed, each with a test (282 lines of 154 regulations in 35 municipalities changed; the parser reads 55 of 61,211 texts differently, none of Stockholm's):
  (1) plain permissions kept grey by words that only look like conditions (105 regulations, 175 lines now "parking allowed", with the fee where the text has one): the recogniser `plainPermit`
  (moved to rdt-lib.mjs) took "Kl" in "Klågerup", "Klövergatan", "Kläppegatan" for "kl" (Svedala ×22, Uppsala, Mölndal: \b is ASCII-only), "endast mot avgift" for a reservation (Trelleborg ×35),
  "endast på (särskilt) markerade platser" / "Parkering är endast tillåten inom markerade platser" for a condition (Lund ×12, Skurup, Sala, Sölvesborg, Eslöv), the boilerplate about other bans when it is
  glued to the permission (Söderköping, Jönköping, Norrköping), "3 kap." for a sentence end (Åstorp, Kumla, Mjölby, Säffle, Karlstad), other regulations' and properties' numbers for clock times
  (Eskilstuna ×3, Mariestad, Sala), a colophon line mixed into the rules (Nyköping ×18, Östersund), "Tillåtelsen gäller även parkering närmare korsningen …" (Uppsala). Hours, a length without "högst",
  a group, a permit or a ban on the permission keep the line grey, as before (tested). (2) places the text gives to residents or permit holders ONLY are reserved (36 regulations, 65 lines, 59 of them
  were grey): "får endast fordon som används av boende i området och för vilka särskilt tillstånd utfärdats parkeras", "får endast sådana fordon parkeras för vars ägare särskilt
  boendeparkeringstillstånd utfärdats", "Tillåtelsen gäller endast fordon som används av boende …", "… endast boende med särskilt parkeringstillstånd", "Tillåtelsen gäller endast fordon med särskilt
  tillstånd" (Lysekil, Orust, Sotenäs, Vaxholm, Danderyd, Mölndal, Uddevalla, Ronneby, Upplands Väsby, Arboga, Valdemarsvik). This replaces batch 3's "residents' permits stay with the register": the
  register holds no resident zones outside the three big cities, so those lines could only be grey; the old test is changed and says so. Orust Kvarnvägen is reserved 15 May–15 Sep and open the rest of
  the year as its 2 § says. (3) bicycle racks ("i särskilt anordnade cykelställ … får cykel parkeras", "får cykel och moped klass II parkeras under högst 24 tim"): a bay for bicycles, no place for a car
  (8 regulations, 35 lines: Uppsala's central racks ×19, Oxelösund, Laholm, Tanum, Linköping Resecentrum). Not when another sentence of the text lets cars park (Härnösand Trädgårdsgatan).
  Read and left grey on purpose: Västerås' 60 resident regulations (about 140 lines) "får fordon som används av boende i området med särskilt tillstånd parkeras mot avgift … 09–18" WITHOUT "endast":
  the same bays have a second regulation for every car (Källgatan 2021-00324 beside 2024-00041, Knutsgatan 2024-00036 beside 2024-00037), so "reserved" would be wrong and the text says nothing about
  other cars; the resident line is a twin of the general one and belongs to project 5 (two regulations on one stretch). Also left: permissions with hours only ("får fordon parkeras mellan klockan
  05.00 - 23.00": Bollnäs, Helsingborg Halalid, Oxelösund, Salem; what holds outside is not in the text), "parkeras 24 tim i följd" without "högst" (Alvesta, Timrå, Säter), "Tillstånd erfordras
  vardagar 8–16" (Arvika, Stenungsund), Norrköping's limits whose length stands only in the title (×8).
  Independent check by a reviewer who saw only texts and old and new lines: 93 distinct changes (all 50 that are not plain permissions, 43 of the 109 plain ones drawn at random, at most 4 per town):
  92 confirmed, 1 not: Orust 1421 2026-48 was open from 16 September where the text says 17 (the day after the reserved season instead of the season the text names); fixed in the parser
  (`openSeason`), rebuilt, and confirmed on a second check. No line lost a ban, a limit, a fee or a reservation. Its remark, kept: Nyköping's new fee streets give the first hour free once a day
  with digital registration; the line shows the fee only (display, app side).
  Still open: 185 grey regulations with a clear text that are not tiny (unread one-off sentences, texts with several places, slips), about 420 strict and 110 loose rows with unchanged lines as
  listed under batch 6.
- 2026-11-26 batch 8 · the rows outside Stockholm whose lines had not changed since the sweep (1,057 regulations: 148 loose, 214 grey with a clear text and not tiny, 391 strict, 304 unsure), 480 of them
  read again against today's lines by eight readers: all 148 loose, all 214 grey, 118 strict drawn at random (seed 81126). The first round was unusable for five of the eight sheets (readers wrote
  sentences that are not in the item's text; found by checking every quoted sentence against the text), so those 300 were read again on shorter sheets with a machine-checked quote per item. Readers'
  verdicts on today's data, as leads: 76 correct, 109 looser, 90 stricter, 147 grey with a clear text, 52 grey-ok, 6 unsure. Every lead used below was read again by hand with rdt-show ·
  confirmed and fixed, each with a test (98 lines of 49 regulations in 24 municipalities changed rules; the stopping flag changed on 243 lines in 41; the parser reads 35 of 61,211 texts differently,
  none of Stockholm's 9,606):
  (1) an exemption for dropping off or fetching people leaves the ban standing ("Förbudet gäller inte vid lämnande och hämtning av barn …, då parkering tillåts i högst 10 minuter", "Förbudet i 1 §
  tillåter av och påstigning i max 15 minuter", "Förbudet gäller inte fordon parkerade för upphämtning av passagerare … max 30 min"): Lekeberg Dammgatan, Tanum Solhöjdsvägen, Rättvik Thunbergs gata
  showed 10–30 minutes of free parking where the text bans (7 lines, bans added). (2) motorcycle bays worded "får tvåhjulig motorcykel och moped kl. 1 utan sidvagn, med avvikelse från … om förbud
  att parkera inom område …, parkeras": Sundsvall Kyrkogatan ×2 held the register's ban in the bay's season and was free for cars the rest of the year, inside an area ban (now a motorcycle bay all
  year); Eskilstuna ×2 (were bans), Sigtuna Hamngatan ×2 (were grey). (3) bays for travellers ("får fordon med resande med tåg eller buss, parkeras", "Endast resenärer … får parkera": Alvesta
  Moheda, Gällivare station), for a named owner or errand ("får endast fordon tillhörande polismyndigheten / som tillhör a named company / som används av distriktsköterskor / som har ärende till
  förskolan / med Farligt gods / i linjetrafik parkeras": Osby ×2, Hultsfred, Karlskrona, Kil ×2, Mönsterås, Partille, Lidingö, Valdemarsvik) and for police cars, ambulances and special transport
  without "endast" (Söderköping, Tanum, Burlöv ×2): reserved; 22 of these lines were grey. (4) new pipeline rule `reservedBesideUnread`: a bay the parser read as reserved at all hours is added
  although another sentence is unread (a fee detail, the bay worded twice), as read bans already are; never when the unread sentence may open the place ("Övrig tid …", "För övrig parkering …", "får
  fordon parkeras", residents) or the text also lets every car park: Ängelholm's motorhome bays on Klittervägen and Valhallsvägen, Kungsbacka's charging bays in Parkeringshus Linden ×2, Gotland
  Polhemslunden (lorries and buses) gave every car the bay's limit (7 lines). (5) bans laid on a line by roadworks or an area regulation (`ov`) no longer make a one-place text "several rule sets"
  (`ownBans`): Västervik Skeppsbron's 10-day limit holds at all hours, not only in the fee hours (10 lines). (6) every part of a multi-part text is a plain permission ("… 18 platser, får fordon
  parkeras. 2 § … 13 platser, får fordon parkeras"): the grey line is answered "parking allowed" (Svedala's car parks: 14 regulations, 35 lines). (7) "Parkeringstiden övervakas med s.k P-skiva" is
  no rule (Haparanda Storgatan ×3: grey, now 2 h). (8) the stopping flag `sb` is judged on the operative text (`stoppingBan`): the title ("… om förbud att stanna eller parkera på X"), the repealed
  regulation's title and the boilerplate in odd wordings had made plain parking bans stopping bans (149 lines cleared: Gävle, Eskilstuna, Skellefteå, Nynäshamn, Helsingborg …), and "får inte fordon
  stannas" (Mjölby ×23), "Stannande eller parkering är dock förbjuden …" (Falun, Nacka, Trelleborg, Växjö) and "får fordon inte Stannande eller parkering" (Karlskrona) were not seen as stopping
  bans (94 lines set). Not "får fordon parkeras där stannande och parkering är förbjuden enligt 3 kap. 52 §" (a permission: Örebro, Eskilstuna). (9) parser only: a car park where only caravans
  have a limit ("får husvagnar parkeras måndagar - fredagar högst 24 timmar i följd. För övrig parkering gäller ingen tidsbegränsning": Kiruna's lay-bys ×4) is no caravan bay; the lines keep the
  register's 24 h Mon–Fri for every car (stricter than the text; lifting a limit is left for a pipeline rule).
  Also changed by the rebuild, from the text: Kungsbacka Gymnasiegatan's 15 min limit gained its 09–14 window (3 lines).
  Independent check by a reviewer who saw only the texts and the old and new lines: one line of each of the 49 changed regulations (every line whose ban became a reservation: Eskilstuna ×2,
  Sundsvall ×2, Kil; every un-greyed regulation) and 24 stopping-flag changes drawn at random (14 cleared, 10 set, at most 2 per town): 73 confirmed, 0 not; every quote it gave is in the text.
  Its remarks, kept: Växjö Skiftesvägen 0780 2026-219 forbids stopping 07.30–08.30 and only parking 08.30–18.00, the flag is per line (stricter); Rättvik Thunbergs gata is a stopping ban where
  picking up passengers is allowed for 30 minutes; Ängelholm Klittervägen's day fee (150 kr, three hours free with a disc) is not in the data.
  Reader leads read by hand and left open (next batches): "Avgiftsplikten gäller vardag(ar) samt/och sön- och helgdag(ar)" with no hours, where the fee table charges Mon–Sat 08–18 only and Sundays
  are free (Mölndal, 8 regulations and 14 lines: Frälsegårdsgatan, Fredåsgatan, Kryssgatan …; the hours are not in the text, so this belongs to project 4, fee tables); Sotenäs' summer fee "1 juni -
  31 augusti mellan klockan 8 och 20 gäller tillåtelsen i 1 § mot avgift eller högst 1 timme …" beside a 24 h limit for 1 Sep–31 May (4 regulations, 11 lines: the limit sits in the wrong season, the
  fee has no season); a day-long limit tied to the fee hours after "Övrig tid" or "Parkering är dock tillåten" (Karlskrona Alamedan, Kalmar Skeppsbrogatan) and residents' "högst 7 dygn … endast
  mot avgift vardag och vardag före …" held on Saturdays only (Kalmar ×3); a list of all three day types read as Saturday (Ljusdal Lantmätargatan, Kristinehamn Byggmästaregatan: no rule text
  found); Gävle Slottstorget ×2 and Vimmerby ("mellan klockan 05-23 … får fordon", "alla dagar mellan 16 - 09": open at night inside an area ban); Tanum Prästgårdsvägen (goods vehicles, buses in
  service and lorries), Mariestad Torsö (vehicles with a trailer), Ronneby Karlskronagatan (motorcycles "med avvikelse från …" before the verb), Karlstad Bjurbäcksgatan (motorhomes May–Aug), Hylte
  ("2 pl för taxi"); Jönköping's "1 helgfria onsdagen": the parser carries `nh` since 25 Nov but no line holds it (0 of 141 n-th weekday windows in jonkoping.json), because the comparison that
  copies conditions to the line does not look at `nh`; the app must read it first (app side, before 6 Jan).
  Still open: about 330 strict, 100 loose and 300 unsure rows with unchanged lines, about 160 grey regulations with a clear text that are not tiny (Västerås' residents' bays ×12 left on purpose,
  expired dated bans in Kalix ×3, Karlskrona ×2, Helsingborg, Simrishamn, Västervik that are grey and should be dropped, limits without "högst").
- 2026-11-26 batch 9 · the 92 loose rows outside Stockholm whose lines had not changed since the sweep, read again by hand against their texts (text, parse and today's line side by
  side), grouped by meaning; five groups worked · confirmed and fixed, each with a test (49 lines of 33 regulations in 21 municipalities changed; the parser reads 39 of 61,211 texts
  differently, none of Stockholm's 9,606; 27 of the 92 rows now differ from the swept line, 65 are left):
  (1) permissions inside an area ban that hold only at stated hours or every other week: hours written before the place ("…, mellan klockan 05-23 på Slottstorgets parkeringsplats
  får fordon, med avvikelse från … om område med förbud att stanna och parkera fordon, parkeras": Gävle Slottstorget ×2, 6 lines were open at night; "område med förbud att stanna
  och parkera" now counts as an area ban), "Tillåtelsen gäller udda veckor" / "jämna veckor" (Falun Hyttgatan's two sides: banned in the weeks between), "Villkoret gäller ej
  15 december - 30 april Tisdagar 09:00-15:00" without "mellan datumen" (Falun Rostvändaregatan: the winter cleaning ban was missing), "2 § Övrig tid får fordon inte stannas"
  standing before the hours it refers to (Gislaved Smålandsstenar held the permission's hours as a ban and was free at night: now allowed-only hours), "Tillåtelsen gäller endast
  fordon med giltigt parkeringsbiljett som hämtas från fastighet …" is a permit (Laholm Stationsgatan was a ban 09–18 and free at night: now reserved), "Tillåtelsen att parkera
  gäller husbil under tiden 17 maj- 30 september" (Sundsvall Heffners Allé, Industrigatan ×2, Stuvarvägen: a summer ban and free in winter, or open to all; now motorhome bays).
  (2) a place the text gives to another vehicle in a season or at stated hours is a ban for cars then, the rest of the text as it stands: "Under tiden 15 juni- 15 aug gäller
  tillåtelsen endast buss" (Lysekil Verkstadsgatan), "Mellan den 1 maj - 31 augusti får endast personbil klass II parkeras" (Karlstad Bjurbäcksgatan), "Tillåtelsen gäller för
  buss mot avgift … Det gäller för vardag före sön- och helgdag kl 14:00-24:00 samt sön- och helgdag" (Mölndal Göteborgsvägen), "får endast släpvagn parkeras … under tiden maj –
  oktober. Övrig tid får endast personbil klass I parkeras under högst 24 tim" (Eslöv Göingevägen). (3) vehicle bays whose wording hid the vehicle: "får enbart personbil klass II
  parkera under högst 24 timmar i föjd" with the place named twice (Ängelholm Helsingborgsvägen, Hässleholm Österåsgatan 2023-00115: motorhome bays shown as 24 h for all; with
  "peronbil klass I" Hässleholm 2026-00013 gets its 24 h limit), "motordrivet fordon med tillkopplad släpvagn annat än påhängsvagn eller enaxlig släpvagn" (Mariestad Torsö),
  "får godstransporter, fordon i linjetrafik och lastbil parkeras" (Tanum Prästgårdsvägen), "får motorcykel med avvikelse från … parkeras … Övrig tid får motorcykel parkeras under
  högst 24 tim" (Ronneby Karlskronagatan). (4) limits: "Övrig tid får fordon parkeras 24 tim.." without "högst" (Tanum Halsviksvägen), "… under högst 4 tim i följd under tiden
  måndag-söndag" (Orust Hamntorget ×4), "Övrig tid får fordon parkeras under högst 7 dygn i följd och mot avgift under tiden …" after a cleaning ban (Karlskrona Alamedan: the hours
  are the fee's), "Fordon får parkera högst under 2 tim" (Nacka Järla östra skolväg), "Följande inskränkningar gäller: Parkering högst 2 timmar i följd …" (Växjö Värnamovägen: 24 h
  always and 2 h by day), "En tidsbegränsning om att parkera fordon under högst 2 timmar gäller vardagar, vardag före sön- och helgdag, samt sön- och helgdag" (Ljusdal
  Lantmätargatan: every day, was Saturdays), a third hour range after "samt" without day words is Sundays (Sundsvall Tullgatan), "Parkeringen gäller 5 platser" is no rule
  (Söderhamn Åsgatan: the 24 h limit now covers Sunday 10–15). (5) slips: "den första helgfria måndagen varje månad 08-00-12.00" (Eslöv Palmgatan: cleaning ban added, `nh` set),
  "Förbudet gäller inte Mölndals stads renhållningsfordon" is an exemption (Knarrhögsgatan: Thursday's ban was missing), "07-00- 09.00", "1:a nov", "15 aug" (parser only:
  Sollentuna, Olofström, Örebro).
  Independent check by a reviewer who saw only the texts and the old and new lines: all 34 distinct changes: 33 confirmed, 1 not: Lerum Almekärrsvägen 1441 2011-00283 ("Övrig tid
  får fordon parkeras 24 tim i följd vardagar utom vardag före sön- och helgdag" inside an area ban: the first reading gave weekends a 24 h permission the text does not give).
  That reading was taken out of the parser (test says so), the data rebuilt from the last commit: the line is as it was. Its remark, kept: Ängelholm's 150 kr day fee is not in the data.
  Read and left (next batches): Vimmerby Norrtullsgatan ("högst 1 timme i följd alla dagar mellan 16 - 09": limit hours or permission hours, the text does not say), Åstorp
  Esplanaden 2019-16 (no place sentence), Valdemarsvik Borgsområdet ("Särskilt tillstånd erfordras under perioden 15 juni-15 augusti": the line holds the 24 h limit in that season
  only), Sotenäs ×4 (seasons of 2 § and 3 §), Kalmar Proviantgatan and the residents' places ×3 ("högst 24 tim i följd endast mot avgift … Övrig tid får fordon parkeras": kept as
  the test of 22 Nov reads it), Kalmar Skeppsbrogatan 2022-45 (1 § has lost "får fordon"), Nybro and Ulricehamn (the same day type twice), Lidköping Kylandersgatan, Strömstad
  Ångbåtskajen, Växjö Norra Esplanaden 2010-00001 ("alla dagar utom måndagar och torsdagar 06.00-08.00"), Norrtälje and Täby multi-part texts, Mölndal's fee days ×9 and
  Finspång's Saturday fee (fee tables: project 4), Haninge ×2 and Uddevalla ×2 (fee tables), Jönköping "helgfria" ×3 (app side, before 6 Jan), Umeå date parking (engine), Tanum
  Sjövägen ("gäller i och urlastning"), Hylte ("2 pl för taxi", only in a parenthesis).
  Still open: 65 loose, 357 strict and 300 unsure rows with unchanged lines; about 160 grey regulations with a clear text that are not tiny.
- 2026-11-27 batch 10 · the 346 strict and 161 grey-with-a-clear-text rows outside Stockholm whose lines had not changed since the sweep (lines compared with the commit that added
  each findings file), grouped by meaning; six groups read by hand against their texts (text, parse and today's line side by side, about 110 rows) · confirmed and fixed, each with a
  test (150 lines of 89 regulations in 39 municipalities changed; the parser reads 73 of 61,211 texts differently, none of Stockholm's 9,606; 68 strict rows now differ from the swept line):
  (1) the fee's season and days (53 lines, `t`): "För parkering på X ska avgift erläggas årligen under perioden 1 juni - 31 augusti" (Vaxholm ×9: the fee hours now hold in summer only;
  Lägergatan's 5-day limit holds all year as the text says), "Avgiften … är 15 kronor per timme under tiden 1 juni - 31 augusti" (Borgholm ×8), "Avgiftsplikten gäller under 1 maj – 30
  september" (Landskrona Skeppsbrokajen ×2, Vellinge Hamnvägen), "Parkering är dock tillåten endast mot avgift under tiden 1 april - 15 september" (Ystad Västerleden), "Parkering är dock
  tillåten under högst 4 tim i följd mot avgift under 15 juni – 15 augusti" beside the fee hours (Lysekil Carlavägen): derived fee tables with the season, free outside it;
  "Avgiftsplikten gäller under vardagar utom vardag före sön- och helgdag." with no hours anywhere (Knivsta ×6, Sigtuna Brobyvägen: "fee – see the sign" Mon–Fri, free at weekends),
  "Avgiften i är enligt Taxa 1, vardag utom …" (Värnamo ×4). "Avgiftsplikten gäller vardag före sön- och helgdag." alone (Mölndal Dalgångsgatan, Saturdays only) looks like a slip and is not read.
  (2) dated one-off bans that are over are dropped instead of staying grey or coming back every year (28 lines of 17 regulations): the reparse gives a line whose text is only a ban for
  dated days in the past its last day as `to`, and rdt-temp drops it ("Förbudet gäller 18 juli 2019 – 21 juli 2019": Kalix ×3, Helsingborg Folkskolegatan, Västervik, Simrishamn, Höör
  ×6; "gäller 20 juli - 28 juli 2026": Piteå Kyrkparkeringen ×4); new `oneOffEnd` in rdt-lib: named weekdays and dates without a year that are those very weekdays in the regulation's own
  year ("Förbudet gäller fredag 11 december - 11 december" in 0126 2020-105; Strängnäs ×7, Nacka Gillevägen ×3, Huddinge). Not when the text also gives a permission, a limit, a fee or a bay
  (Solna Jungfrudansen keeps its grey fee line).
  (3) limit hours and days (51 lines, `l`): new pipeline rule `limitsFromText`: when the text has one limit length, the line holds only that length and every window of the text lies inside a
  window of the line, the text's windows replace the line's: all-day twins beside the read windows (Vellinge Stortorget, Härnösand Storgatan ×4, Norrtälje Minervavägen, Rodengatan and
  Stegelbäcksgatan, Täby Vaktgränd, Kalmar Storgatan), windows without their day type (Sjöbo Gamla Torg ×4, Gällivare, Burlöv, Sotenäs ×2), days without hours (Timrå Källvägen ×5); parser:
  "Tidsbegränsning gäller … 09.00 - 19.00. under högst 60 min i följd och … under högst 60 min i följd" (Degerfors ×3), "alla dagar 08 och 18" (Lund), "15 juni - 15 augusti samt 08.00 - 18.00"
  (Tanum ×2), "Övrig tid parkering tillåten högst 10 min" outside the stated hours only (Partille), "klockaan" (Nybro), "Övrig tid är parkering ej tidsbegränsad" (Gällivare), and no-rule
  sentences that kept texts half-read ("Tillåtelsen gäller inom markerade platser", "… inte på laddplats").
  (4) a longest stay for other vehicles only is no rule for cars (12 lines, `hv`): "får motordrivet fordon med totalvikt över 3,5 ton samt traktor, motorredskap och släpfordon parkeras under
  högst 24 timmar" (Åstorp ×5), "får husvagnar parkeras måndagar - fredagar högst 24 timmar i följd. För övrig parkering gäller ingen tidsbegränsning" (Kiruna's lay-bys ×4, open since batch 8).
  (5) ban days and seasons (19 lines, `f`): days in their own paragraph after the hours ("… inte parkeras under tiden mellan klockan 23.00 – 04.00. 2 § Förbudet gäller under vardag utom
  …": Upplands-Bro was banned all day Mon–Fri), school days are Mon–Fri at most ("Förbudet gäller skoldagar 08-16", "under skoldagar", "får under skoldagen mellan klockan 08.00 – 16.00
  fordon inte parkeras": Tanum ×3, Forshaga ×2, Vilhelmina's school yards ×11 were banned at weekends or around the clock; school holidays have no form in the data), "mellan första november
  och 31 mars" (Grums), "Förbudet gäller inte fordon i taxitrafik" is an exemption (Norrköping Drottninggatan: the parser now reads 00–05; the line keeps its area ban).
  Independent check by two reviewers who saw only the texts and the old and new lines (every quote checked by machine against the text): all 93 distinct changes of the first build: 89
  confirmed, 4 not: Lysekil Fiskebäckskil 1484 2021-9, 2021-12, 2022-10 and Strömstad Kilegatan 1486 2025-9 ("får … parkeras under högst 7 dygn i följd mot avgift under tiden 15 juni - 31
  augusti": the permission itself is seasonal, a seasonal fee table would show the rest of the year as free). That reading was taken out of the parser (test says so) and the data rebuilt
  from the last commit: those lines are as they were. Its remark, kept: Borgholm Byxelkrok's day cap text says "1 juni- 3 augusti" (display).
  Read and left: Hässleholm ×11 and Oskarshamn ×2 (the same day type twice with different hours: a slip the register copies too, grey), Västerås' residents' places ×15 and Lysekil's
  "fordon som används av boende … parkeras" without "endast" ×5 (project 5), disabled bays with a limit for permit holders (grey by `ux`: Ånge, Arvika, Avesta, Svedala), Borlänge ×13,
  Nyköping ×5 and Helsingborg ×9 exceptions on the cleaning day (left on purpose, batch 5), "får fordon parkeras <hours>. Tillåtelsen gäller högst N" (Tanum Nestorsvägen, Ulricehamn,
  Oskarshamn Kungsgatan: the limit stays around the clock), Västervik "vecka 28" ×2 and Ystad "den 15 varje månad" ×2 (no ban form for one week / weekday plus day of month yet), Robertsfors
  and Värmdö Viks skolväg (garbled), Ljusdal "under skoltermin", Norrtälje's and Säter's texts for several places, area-ban overlays `ov: 1` (about 17: needs the area texts), Uppsala's
  "fee – see the sign" lines with the fee hours in the table (×17: check whether `fu` hides the table in the app), Nacka's fee only in the exception windows ×5, Haninge's overnight fee windows ×5.
  Still open: 64 loose, 278 strict and 292 unsure rows with unchanged lines; about 155 grey regulations with a clear text that are not tiny.
- 2026-11-27 batch 11 · the 278 strict rows outside Stockholm whose lines had not changed since the sweep, grouped by meaning; the largest group not yet worked (area-wide bans laid on
  streets with their own rule, 22 rows) and about 45 single wordings read by hand against their texts (text, parse and today's line side by side) · confirmed and fixed, each with a
  test (55 lines of 47 regulations in 25 municipalities changed; the parser reads 113 of 61,211 texts differently, most of them only in the wording of an unread sentence, none of
  Stockholm's 9,606; 29 strict rows now differ from the swept line):
  (1) area-wide bans on streets that permit parking (24 lines of 24 regulations, `ov: 1` dropped): new rule `permitsWithTimedBans` in rdt-lib, used by rdt-overlay: a street regulation
  that itself permits parking and bans it only at stated times ("På markerad sträcka på Eriksvägens sydvästra sida får fordon parkeras. Parkering är dock förbjuden under tiden fredag
  klockan 08.00 - 12.00 under tiden 1 november - 15 maj", with or without "med avvikelse från … om förbud att parkera område") gets no copy of the area ban, exactly as curbs with a limit
  or a fee already did: Sundbyberg ×10 (Eriksvägen, Björkhagsvägen, Villavägen, Oskarsvägen …), Falkenberg ×3 regulations / 6 lines, Nacka ×3, Sigtuna ×2, Falun Magasinsgatan, Örebro
  Överstegatan, Täby Helgavägen answered NO at all hours. Fully read texts only, never a text with an all-day ban of its own. The timed STOPPING bans under an area ban (Linköping
  Storgatan ×7, Nacka Kadettvägen, Norrköping Kungsgatan) are reader mistakes: both rules hold, the lines are right.
  (2) permissions the register held as bans (9 lines): "Med avvikelse från (…) om stannande och parkering inom parkeringsförbudzon får fordon parkera på Pumpbacksgatan …" (Härnösand),
  "På … Pärlgränd …, med avvikelse från (…), parkeras." with "får fordon" lost (Laholm; the same shape reads Kalmar Skeppsbrogatan 2022-45 and Storgatan 2022-88, open since batch 9:
  24 h limit at all hours, Saturday 3 h without a fee), sentences that are no rule and kept texts unread ("Vid parkering skall personbilar uppställas …": Eskilstuna Bynäsvägen;
  "Parkerat fordon får delvis stå utanför körbanan": Huddinge Yrkesvägen and Månvägen had the fee hours as a ban; "Tillåtelsen att parkera gäller.": Falun Köpmansgränd, the same;
  "Parkeringstiden bevakas med en s.k P-skiva": Haparanda Torggatan ×2 were a ban and grey, now 2 h), and Kungsbacka Klockaregatan (fee Mon–Sat 08–22 instead of around the clock).
  (3) bans for vehicles over 3.5 tonnes only ("får fordon över 3,5 ton inte parkeras": Burlöv Bernstorpsvägen, Österåker Skrakvägen ×2 lines: `hv`).
  (4) ban hours, days and seasons hidden by slips or headings (7 lines): "måndagtorsdag klockan 17-21 … 23 april - 11 oktober" (Lidingö Marsvägen was banned every evening all year),
  "får på onsdagar klockan 7-14 fordon inte stannas eller parkeras för annat ändamål än lastning" (Lidingö Fregattvägen), "får inte fordon stanna mellan 20:00 -- 02:00" (Dorotea),
  a ban written as a heading with its season ("Förbud mot att stanna och parkera fordon på följande vägsträckor …: … Förbudet gäller 1 juni - 31 augusti": Ekerö Stockbybadet;
  "Parkeringsförbud på Dalgatans östra sida … Att förbudet skall gälla fr om 15 oktober t om 15 april": Övertorneå; Osby's four "Förbud att parkera fordon på …" are now verified),
  the season of the whole regulation ("Denna föreskrift gäller under perioden 1 maj - 31 augusti": Sigtuna Sjudargårdsvägen; "Föreskriften gäller under tiden 1 november - 31 mars":
  Mölndal Tulebovägen, grey; "Föreskriften gäller årligen tiderna 1 maj - 30 september": Piteå Storgatan's motorcycle bay is open to all in winter). A plain permission with a limit and
  such a season (Vänersborg Fisktorget) is left unread on purpose: the text says nothing about the rest of the year.
  (5) limit hours: "Tidbegräsningen gäller under tiden 07-18 under högst 30 min i följd.Övrig tid 3 timmar" (Järfälla Fornvägen: 30 min by day, 3 h otherwise).
  Stricter from the same rebuild: Karlskrona Norra Smedjegatan (1 h at all hours, Friday 08–10 ban, Saturday fee 10–14), Norrtälje's fee tables on three car parks (Saturday 09–13).
  Independent check by a reviewer who saw only the texts and the old and new lines (every quote checked by machine against the text): all 53 distinct changes of the first build: 51
  confirmed, 2 not: Håbo Simhallsparkeringen 0305 2025-00009 (places in three colours with a rule each: the line stays grey) and Hedemora Hökargatan 2083 2026-2 ("… under högst 12 tim
  i följd. 2 § Tillåtelsen att parkera i paragraf gäller dock högst 12 tim i följd. Villkoret gäller … 07.00 - 22.00": the all-day limit stays). Both readings were taken out of the
  parser (tests say so) and the data rebuilt from the last commit: those lines are as they were. Its remarks, kept: fee prices are not in the texts (only the periods were judged).
  Read and left: disabled bays with "Parkering är dock tillåten under högst N tim" (about 45 rows: reserved, the rule of this project) and with hours in "Tillåtelsen gäller" (Arvika,
  Bengtsfors, Helsingborg ×2, Varberg ×2, Vänersborg, Rättvik ×2: the text is silent on other hours), fee or free disc time and free first hours (Kungsbacka ×15, Ängelholm ×5,
  Skellefteå ×3, Söderhamn ×3: app side), Uppsala's "fee – see the sign" lines ×17 (reader mistakes: the table holds Mon–Sat 08–24 and the engine answers free outside it), limits or
  reservations the register holds and the text does not give (Växjö Arenastaden and Västra Esplanaden, Vellinge Falsterbovägen, Ystad Hamngatan, Täby Attundagränd, Åstorp, Kristinehamn
  Nya Kyrkogatan's repeal: lifting them needs the replaced regulations read first), Säter Vasagatan (two sides with limits, line a ban), Eskilstuna Östergatan 2016-182 (a comma lost
  before "parkeras"), Vimmerby Nybbleparkeringen ("Tidsbegräsningen gäller vardag före sön- och helgdag" alone: looks like a slip), Värmdö Viks skolväg and Heby Kyrkvägen (garbled),
  overlaid roadworks bans whose `to` the engine ignores (harmless while rdt-temp runs daily), end dates with a clock time (by design the day after).
  Still open: 62 loose, 249 strict and 284 unsure rows with unchanged lines; about 155 grey regulations with a clear text that are not tiny.
- 2026-11-28 batch 12 · the 62 loose rows outside Stockholm whose lines had not changed since the sweep read again by hand (text, parse and today's line side by side),
  and the 284 unsure rows grouped for the first time (100 of them "no text or garbled", 52 disabled bays, 24 fees, 19 seasons); 91 regulations read by hand · confirmed and
  fixed, each with a test (43 lines of 23 regulations in 13 municipalities changed; the parser reads 64 of 61,211 texts differently; of Stockholm's 9,606 one, a flag only):
  (1) old decision forms that had "no rule text" (the largest unsure group): 849 regulations / 1,350 lines have no text the parser can use; 46 of them are readable but
  have no "föreskriver följande" (Nynäshamn ×14 "… trafikförordningen (1998:1276) På X får fordon inte parkeras. Dessa föreskrifter träder …", Kristinehamn ×16 "Lokal
  trafikföreskrift 10 kap 1 § 2 st 13 TrF (1998:1276) Parkering På norra sidan av X …", Svedala ×5 "Föreskrift FÖRBUD ATT STANNA FORDON §1 Förbud att stanna eller parkera
  på X. Förbudet gäller vardagar kl 7-9 samt kl 13-16", Storfors ×5 "… att från och med 2010-07-01 är parkering förbjuden längs X", Sigtuna "fOreskriver … fOljande:",
  Lilla Edet, Lidingö, Karlskoga): `ruleText` now finds the rule in these forms; 71 lines are checked against their text for the first time. Changed: Svedala Pilgatan's
  stopping ban gained 13–16 and Saturdays, Kristinehamn Byggmästaregatan's 1 h limit holds every day (was Saturdays), Trädgårdsgatan and Västerlånggatan are bans (the
  register had taxi bays), Svedala Södergatan's car park is no longer grey.
  (2) Sotenäs' summer fee and winter limit (4 regulations, 11 lines): "3 § 1 juni - 31 augusti mellan klockan 8 och 20 gäller tillåtelsen i 1 § mot avgift eller högst 1
  timme … parkeringsskiva" (the season before the hours) was unread, so Kaptensgatan, Lahällevägen and Styrmansgatan charged Mon–Fri all year and had the winter's 24 h
  limit in summer: now 24 h Mon–Fri 1 Sep–31 May and the fee every day 08–20 in summer. "6 § … villkoren i 2 § gäller 1 september - 31 maj. 7 § … villkoren i 3 § gäller
  1 juni - 31 augusti" when the sentence list does not line up with the paragraphs: the named paragraph's own words say whether the season is its limit's or the fee's
  (Delfingatan/Dammgatan: limit in winter, fee in summer). This closes the Sotenäs rows left since batch 4.
  (3) the same day type twice with different hours in the limit's own sentence ("2 § Tidsbegränsningen gäller vardag före … 08.00 - 18.00 samt vardag före … 08.00 - 15.00",
  "Villkoret gäller under tiden vardagar före … och vardag före …"): flagged as a slip like the same shape in the permission sentence, the line goes grey (7 lines: Vimmerby
  Storgatan and Tullport ×4, Nybro Västra Magasinsgatan, Haninge Odinsvägen; two of them had the limit on Saturdays only). Not when the fee's hours run into the sentence
  (Skövde Norrmalm ×49 lines: tested).
  (4) fee hours and days (10 lines): "Avgiftsfri parkering i 20 minuter gäller mellan klockan 08:00-16:00" and "Föreskriften hänger samman med föreskriften på Bovik, …"
  are no rule and kept texts half-read: Finspång's two school car parks charge on Saturdays too (plain "vardag"), Lysekil Östra kajen has its 4 h limit and fee every day
  15 June–15 August (were Sundays only, the fee all year); new pipeline rule `emptyFeeTable`: a register fee table without a single period is "fee – see the sign" in the
  text's fee hours (Kalmar Bjelkegatan was free in its fee hours Mon–Sat 09–18); a fee window stated twice is one.
  (5) Växjö: the group after a comma ("… högst 2 timmar i följd, Gäller rörelsehindrade med tillstånd.", "… utan avgift, gäller bussar och tunga lastbilar alla dagar kl
  00.00 - 24.00."): a disabled bay and a bus bay that were open to every car (2 lines).
  (6) new pipeline rule `startDay`: a start date more than five years ahead is a slip (Gävle Valbovägen 2180 2010-577 "träder i kraft den 10 mars 3010": the parking ban
  was shown as free until then; the lead of 21 Nov).
  Independent check by a reviewer who saw only the texts and the old and new lines (every quote checked by machine against the text): all 21 distinct changes: 20 confirmed,
  1 not: Kristinehamn 1781 2004-198, where the stopping flag was cleared ("får inte fordon parkeras" under the heading "Förbud att stanna eller parkera fordon"). Kept: it is
  batch 8's rule (the flag is judged on the operative sentence, not the heading), the ban itself is unchanged and no car is let in. No line lost a ban, a limit or a
  reservation without getting a stricter rule; Lysekil's fee lost its off-season Sundays (confirmed).
  Read and left: Mölndal's "Avgiftsplikten gäller vardagar och sön- och helgdagar" ×9 (the Sunday hours are in no text: project 4), Kalmar's residents' places ×3 and
  Proviantgatan, Sotenäs' and Tanum's seasonal permissions without an area ban in the text (2021-9, 2018-18/-20/-22/-28, 2019-26, Tanum 2024-100: what holds off season is
  not in the text), Växjö "alla dagar utom måndagar och torsdagar 06.00-08.00" and "Gäller alla dagar utom vardagar kl 07.00 - 16.00 …" (the limit sits in the excepted
  hours: needs the complement, 2 lines), Nässjö ×2 ("vardag utom dag före" where Saturday is meant: a slip with two different phrases), Lidköping Kylandersgatan, Kumla
  Djupadalsparkeringen and Tanum Nestorsvägen (permission hours beside a limit), Uddevalla's "övrig tid 2 kr/tim" only in the table's label ×2, Borgholm "Endast 24 timmars
  parkering", Tanum Sjövägen 2025-24, Burlöv Elisetorpsvägen, Strömstad Ångbåtskajen, Upplands-Bro Furuhällsplan (fee after a free first hour: the line shows no fee),
  multi-part texts (Täby, Ekerö, Norrtälje, Svedala Finnebjersgatan), Jönköping "helgfria" ×3 and Umeå date parking (app side).
  Cannot be settled from the text (about 100 unsure rows; do not read again): 803 regulations whose document has no text layer or a garbled one (Karlskoga 173, Lomma 150,
  Tranås 116, Finspång 88, Umeå 85, Trosa 58, Torsby 35, Enköping 25, Tomelilla 25 …; their 1,279 lines follow the register only). They need the PDFs fetched again with OCR,
  which a project run cannot do (no access to the register from here); Kristinehamn's "får inte fordon stanna eller parkeras" ×3 is still unread.
  Still open: 50 loose, 246 strict and 280 unsure rows with unchanged lines (about 100 of the unsure ones are the documents without text); about 155 grey regulations with a
  clear text that are not tiny.
- 2026-12-01 batch 13 · the rows outside Stockholm whose lines had not changed since the sweep (49 loose, 245 strict, 280 unsure, about 155 grey with a clear text) listed again with each
  text's unread sentences beside the reader's note, the groups that can still be settled read by hand (text, parse and today's line side by side, about 120 regulations) · confirmed and
  fixed, each with a test (366 lines of 170 regulations in 12 municipalities changed; the parser reads 40 of 61,211 texts differently, none of Stockholm's 9,606):
  (1) Mölndal's tariffs, the largest loose group left ("Avgiftsplikten gäller vardag samt sön- och helgdag" with no hours, 12 rows): the town's own tariff regulation 1481 2013-00092 states
  them ("Taxa röd: 10 kronor/timma hela dygnet. Taxa gul: 6 kronor/timma klockan 08.00 - 18.00 vardag utom dag före sön- och helgdag, 2 kronor/timma övrig tid, max 40 kronor/dygn. Taxa
  övrigt: 2 kronor/timma hela dygnet, max 30 kronor/dygn"). New pipeline rule in rdt-lib (`tariffsFromText`, `tariffNameInText`, `feeDaysOnly`, `tariffTable`): when one text in force in a
  municipality states its named tariffs and a street's text names one ("Avgiften enligt taxa Gul eller boendekort"), the tariff is the line's fee table (ids <kommun>998nn): whole when the
  text gives the fee no hours of its own or says it holds every day, cut to the text's fee hours when it gives them. 272 lines of 112 regulations: 74 "taxa gul" lines were free in the
  evening, at night and on Sundays (now 2 kr/tim then), 198 "taxa övrigt" and "taxa röd" lines were "fee – see the sign" (now 2 and 10 kr/tim around the clock). Left as they were: fee
  days that leave a day type out (Dalgångsgatan 2023-211, Saturdays only: a slip), rates written in the street's own text (Kronogatan 2010-00782, 2010-00615).
  (2) the side that is closed except on the opposite side's sweeping day (37 lines of 28 regulations, banned at all hours until now): "… får fordon inte parkeras. Under tiden onsdag
  klockan 08.00 - 16.00 får dock fordon parkeras" (Borlänge ×12, Nyköping ×4) and "Parkering är dock tillåten under tiden 4 tisdagen i månaden klockan 08.00 - 18.00" (Helsingborg ×12) are
  read as written: allowed only then. Batch 5 left them banned on the suspicion that the form was filled in backwards; the opposite sides' own texts are the mirror image (Nyköping
  Berzelievägen 2012-00126 "… får fordon parkeras … Parkering är dock förbjuden under tiden onsdag klockan 08.00 - 16.00", Borlänge Åmbergsgatan 2019-00141, Helsingborg Kristinegatan
  2010-01390, Nacka Henriksdalsringen 2025-00128 beside 2025-00129), so the wording is meant. The two tests that kept the ban are changed and say so. Not read: a span of days with
  equal hours (Borlänge Ringen 2019-00260 "tisdag - onsdag klockan 18:00 - 18:00"), a day type instead of a named day, marked bays (Karlskrona 2018-177).
  (3) Nacka's fee on the one open weekday (30 lines of 14 regulations: "får fordon inte parkeras vardag utom … 07.00 - 19.00. Parkering är dock tillåten mot avgift under onsdag klockan
  07.00 - 19.00 och vardag före … 11.00 - 17.00" were "fee – see the sign" at every hour of the week): fee tables hold day types, not weekdays; new `feeWeekdayAsDayType`: a fee on one
  weekday is a weekday fee when the text bans the other weekdays in those hours. Free at night and on Sundays now.
  (4) fee hours and seasons the text gives (18 lines): a paragraph without its full stop made the next paragraph's ban hours count as a second fee rule (`feeHourSentences`: Vaxholm
  Rådhusgatan ×4, fee 08–18 in summer only); "Parkering är endast tillåten mot avgift under tiden …" (Ystad Industrigatan ×6 lines charged around the clock); hours without "klockan"
  ("… högst 3 tim i följd 09.00 - 18.00", "… och mot avgift vardagar 09.00 - 18.00", "Vardag utom … 09.00 - 16.00 får fordon parkeras endast mot avgift": Kalmar Ölandsgatan, Västra
  Vallgatan, Larmgatan, Karlskrona Stora Möllebacksgränd); "Avgiftspliken" (Vellinge Hamnvägen ×3: the fee hours were held as the only hours parking is allowed; fee every day 08–20,
  15 May–15 Sep); "Tillåtelsen i 1 §villkoren i 2-4 §§ gäller 1 juni - 1 september" (Sotenäs Lahällevägen ×4 charged all year).
  (5) a motorcycle bay with its own cleaning hours ("får endast tvåhjulig motorcykel och moped klass I utan sidvagn parkeras. Under tiden fredag klockan 00.00 - 06.00 får dock tvåhjulig
  motorcykel … inte parkeras. Förbudet gäller inte … under tiden 1 juli - 31 juli"): a bay at every hour for a car (Sundbyberg ×5 were grey, three of them drawn as bans).
  (6) derived fee tables made before the day cap was carried over get it back (30 tables in 14 municipalities whose label already says "högst N kr/dygn" or "N kr/dygn": Skövde, Örnsköldsvik,
  Trollhättan, Järfälla, Ystad …; the app does not read `dayCap` yet, so nothing changes on screen: app side).
  Independent check by two reviewers who saw only the texts and the old and new lines (every quote checked by machine against the text): one line of each of the 59 changed regulations
  outside Mölndal and 21 of Mölndal's 112 drawn at random over its nine kinds of change: 77 confirmed, 3 not: Sotenäs Hästedalsvägen 1427 2025-46 (reading "Villkoren i 2 § gäller inte
  de första 4 timmarna mot användande av parkeringsskiva" as no rule gave the fee to weekends too: taken out of the parser, test says so, data rebuilt from the last commit, the line is as
  it was); Mölndal Toltorpsgatan 2022-10 (the first build charged "taxa övrig" only in the 2 h limit's hours: the tariff's own hours now hold when the "fee hours" are only the limit's;
  confirmed on a second look); Vellinge Hamnvägen (the free first hour, which neither the old nor the new line can hold: confirmed on the changed fields when asked). Nothing unconfirmed is in.
  Read and left: Söderhamn's "Efter anvisad parkeringstid finns möjlighet att förlänga mot en avgift" ×5 and Sotenäs 2025-46 (free first hours: the line format has none, app side);
  Orust's "3 § Övrig tid får endast personbil klass I parkeras mot avgift" beside "Avgiftsplikten gäller under tiden 15 maj - 15 september" ×4 (whether "övrig tid" is the other hours or
  the other months is not in the text); Falun Mormorsgatan's two sides "Tidsbegränsningen gäller udda veckor" / "jämna veckor" (probably the permission's weeks: not settled); Sotenäs
  Badholmsvägen 2025-41 and Tanum Resövägen 2024-43 (one-off wordings); Kalmar's residents' places ×4; Norrtälje's and Täby's multi-part texts; regulations whose line still holds a rule
  of the regulation they replaced (Åstorp ×2, Växjö ×2, Vellinge, Ystad, Täby, Kristinehamn); Uddevalla's "övrig tid 2 kr/tim" in the table's label ×4; Haninge's overnight fee windows ×7
  (the 00–06 piece on Mondays comes from splitting at midnight: needs a day-shift in the fee table, app side); the seasonal permissions with nothing said about the rest of the year
  (Sotenäs ×9, Tanum ×9, Båstad ×2: cannot be settled from the text, do not read again).
  Still open: 41 loose, 207 strict and 277 unsure rows with unchanged lines (about 100 of the unsure ones are the documents without text); about 150 grey regulations with a clear text
  that are not tiny. What is left is single wordings and the classes written up above as app side or not settled; the next batch should take the replaced-regulation leftovers (read the
  repealed texts) and Norrtälje's multi-part car parks, and if neither gives a general rule, write "finished" for the files and tick the project.
- 2026-12-01 batch 14 · the two groups named for this batch: lines that still hold a rule of the regulation their text REPLACED (8 rows; every line in the country checked for
  the same leftover) and Norrtälje's and Täby's texts with several places (about 30 rows); 61 regulations read by hand (text, parse and today's line side by side) · confirmed
  and fixed, each with a test (53 lines of 25 regulations in 11 municipalities changed and 1 line dropped; the parser reads 43 of 61,211 texts differently, none of Stockholm's 9,606):
  (1) rules of the replaced regulation (new pipeline rules `limitsOnlyInRepeal`, `reservationOnlyInRepeal`, `repealOnly` in rdt-lib): the register read the title in "… träder i
  kraft den 1 mars 2024, då … (0780 2020:31) om parkering tillåten under högst 4 tim i följd på Arenastaden i Växjö ska upphöra att gälla" as a rule of the new regulation. A limit
  whose length stands only in that sentence is dropped (14 lines of 13 regulations: Växjö Arenastaden 4 h, Västra Esplanaden 15 min and Allévägen 24 h, Vellinge Falsterbovägen
  12 h, Ystad Hamngatan 10 min beside the text's 15, Åstorp Esplanaden ×2, Svedala Marknadstorget, Norrtälje Vikens gränd, Eskilstuna Holmenleden, three disabled bays), a disabled
  bay named only there is no bay (Åstorp Esplanaden 2019-15, Täby Attundagränd and Näsbyvägen), and a regulation that only repeals another has no line (Kristinehamn Nya Kyrkogatan
  1781 2012-40 showed the repealed 10 minutes: dropped by rdt-temp).
  (2) an aside that ate the next paragraph: "med avvikelse från …," was cut at the next comma wherever it stood, so "1 § Med avvikelse från … får på Attundagränd fordon parkeras.
  2 § … Villkoret gäller … mellan klockan 7 och 22, …" lost everything up to the first comma of 2 § and about 30 texts were silently half-read. The cut now stops at the end of the
  sentence; day types written as a bulleted list ("Villkoret gäller - vardagar utom … 7 och 22, - vardag före … och - sön- och helgdag …": Täby centrum ×6, Örebro Karlsdalsallén
  ×4, Norrtälje) are read; "får på X fordon parkeras" is the usual permission; "vardagar urom". Norrtälje Ansgarsgatan's 1 h limit holds Mon–Fri 9–18 and Sat 9–13 (was around the
  clock), Täby Göran Elgfelts gata and Tiundagränd lost an all-day twin of their 07–22 limit, Hallsberg Utkällevägen's lorry bay got its night ban.
  (3) texts one line cannot hold go grey instead of showing one part's rule (30 lines): a cleaning day per side in one sentence ("får fordon inte parkeras - på X sydvästra sida
  tisdag, och - på X nordvästra sida onsdag mellan klockan 8 och 11 …": parser flag `sideDays`; Täby Nytorpsvägen ×4 had no cleaning ban at all, Attundagränd), a permit holders'
  bay on a named part of a street open to all ("Trots bestämmelser i 1 och 2 §§ får på … fordon endast parkeras med stöd av parkeringstillstånd": flag `bayPart`, the text counts as
  several places; Tiundagränd had no Thursday ban, Näsbyvägen no Monday ban, Eskadervägen ×3 four limits and a bay on one line), and places in several colours when the line holds
  more than one colour's limit (Norrtälje Campus Roslagen ×19: 24 h, 2 days and 7 days on every line beside motorcycle places, a disabled bay and a winter ban; Håbo Simhallsparkeringen
  stays grey as the check of 27 Nov decided). A line banned at all hours is not greyed for lacking another part's cleaning day (Täby Perrongvägen keeps its ban).
  Independent check by a reviewer who saw only the texts and the old and new lines: all 28 distinct changes of the first build: 27 confirmed (one on a second look: Göran Elgfelts
  gata, where the Monday ban was thought removed and is in both lines), 1 not: Sollentuna Kastellgränd 0163 2026-18, where the newly read text gave the fee the hours of the 4 h
  limit ("Villkoret gäller klockan 08.00 - 22.00"; the text gives the fee no hours). Taken out: "får fordon, med avvikelse från … får fordon parkeras mot avgift" (the verb twice)
  stays unread, test says so, data rebuilt from the last commit, the line is as it was. The same reading is already on 66 Sollentuna lines (taxa C 08–22, from "Villkoret gäller"
  after "parkeras mot avgift"): not touched here, worth a look in project 4 (fee tables).
  Read and left: Norrtälje's car parks with red places for permit holders (2019-00221, -00241, -00242, -00250, -00288, 2024-00213: the one line is drawn reserved; whether it is
  the car park or the bay needs the map, the safe side stands: cannot be settled from the text, do not read again), Jönköping Kapellgatan (fixed in batch 6), Täby Radarvägen
  2022-26 ("- södra sida på måndagar och - norra sida på tisdagar": unread, the lines already hold both days), Hägerneholmsvägen 2026-21 (grey), Laxå Tavernagatan ("Förbudet gäller
  inte - dag före …": garbled, stays grey), Lidingö's "får på 2 särskilt utmärkta platser endast sådana fordon parkeras" (unread, lines hold the bay), Lund's "som längst i två
  timmar" and Hallsberg's "Tillåtelsen i x § gäller parkering högst 2 timmar" (not read, the lines hold the right limit).
  Outside Stockholm the files are now worked through: what is left (about 40 loose, 200 strict and 275 unsure rows with unchanged lines) is written up above as app side (free
  first hours, fee or disc, named-weekday fees, "helgfria", day caps, overnight fee windows), as not settled by the text (seasonal permissions, documents without a text layer,
  bays in car parks), or as single wordings. NOT finished: the rows with "city": "stockholm" (45 loose and 69 strict on 22 Nov) have only been worked where they shared a shape
  with the rest; the next batch groups them and fixes what the parser can settle through a pull request against main, then the files can be written "finished".
- 2026-12-02 batch 15 · the rows with "city": "stockholm" of all nine Stockholm waves that are not "minor" (135: 45 loose, 2 grey, 69 strict, 19 unsure; the 210 "minor" rows are the
  parking disc, display only), each listed with its text from main's rdt/rdt.jsonl.gz, today's parse and the live line from main's segments.json, and read by hand ·
  already right in the live data (60 rows): the limit after a loading place without hours of its own ×13 and the ban after a lost full stop ×9 (main PRs #7 and #9), Hjulsta torg's
  night ban, the motorcycle season bays ×37 (main PR #8: every line now has its open window 1 Oct – 31 Mar) ·
  confirmed and fixed, each with a test (9 of Stockholm's 9,606 texts read differently, none of the register's 61,211, so no line outside Stockholm changes):
  (1) a limit with hours of its own after a loading place ("… ska vara ändamålsplats för lastning … tisdag klockan 07.00 - 16.00. Övrig tid får fordon parkeras under högst 30 min i
  följd under tiden vardagar utom vardag före sön- och helgdag klockan 07.00 - 17.00"): the sentence was unread and the line had no limit; 7 loose rows (Ester Ellqvists Väg,
  Ångermannagatan ×3, Thorsten Levenstams Väg, Färögatan, Pepparvägen). (2) "Övrig tid får fordon inte parkeras" after a paid 15 minutes whose only hours are the fee hours
  (Backskåran 0180 2020-00266: open in the evening and at weekends; now allowed Mon–Fri 07–19 only). (3) "Övrig tid får inte parkeras" (no "fordon") was read as a ban at all
  hours beside the allowed hours, so the app said no at every hour (Söderberga Allé 0180 2012-00197, strict).
  Independent check of all 9 changed texts (texts and old and new readings only): 9 right. applyRegulation identical on main; main pull request #13 merged the same day.
  Not the parser's (main's build, told the owner 21 Nov, not repeated): the beach roads' summer fee taxa 9 ×10 (the build keeps the city's t 0; matters from 1 June), the
  inverted 16–08 cleaning windows in `s` ×9 strict and ×6 unsure, fee hours of the text against the fee table's ×5 (Hemmansvägen, Stralsundsgatan, Tullgårdsgatan, Atlasmuren, Frejgatan).
  Not settled by the text, the safe side stands, do not read again: "Parkering är dock tillåten <night> jämna/udda veckor 1 maj - 31 oktober" after a night ban ×7 (Rålambsvägen,
  Stagneliusvägen, Gjörwellsgatan, Adlerbethsgatan: the city's own cleaning record says the opposite weeks of the text, so the ban stays every week); disabled bays with "Parkering
  är dock tillåten under högst N tim" ×6 strict and ×5 unsure (kept reserved, the standing rule; the city's record opens some of them Mon–Fri); Skönviksvägen's "Tillåtelsen
  gäller … 08.00 - 18.00" with nothing said about other hours; Skarpögatan's diplomats' bay on weekdays; texts that name the same day type twice (Hornsgatan, Kungstensgatan,
  Margaretavägen, Hammarbybacken: flagged as slips); Rangstaplan's "taxa 10 kr/tim" with two free hours (no such fee table: shown free, 1 line). End dates in 2027 ×5 are
  handled when they pass (the nightly build drops an ended regulation).
  finished: every file in sweep/findings (waves 1–27): each row is fixed, refuted, or written up above as app or build side or as not settled by the text. Project 0 is ticked.

