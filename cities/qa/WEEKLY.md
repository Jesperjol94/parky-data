# The weekly quality run: how each part is done

One scheduled task a week ("Parky data quality: weekly check", Mondays) does what three tasks did until 23 Dec 2026: the
daily measure, the weekly check of Stockholm, Göteborg and Malmö, and the project runs. The daily part that needs no
judgement (ended regulations, roadworks) is a GitHub job on `main`: `.github/workflows/roadworks.yml`. What the run may
publish, what it must never touch and when it tells the owner is in the task itself, and the task wins over this file.
Log lines: national part in `DAILY.md` (start them with "measure"), the three cities in `CITIES.md`.

## Part A. The national register (branch expansion/rdt)

A1. User reports first: for every line under "## Open" in cities/qa/REPORTS.md, open the regulation with `node cities/rdt-show.mjs "<citation>"` (text and lines), decide what is wrong, and fix it in step A4 as a general fix. When done, move the line under "## Done", tick it and add `· done <date>: <what changed, or why nothing was>`. If the text and the report disagree (the sign on site says something else than the regulation), leave the data, say so on the line, and tell the owner only if two or more reports say the same about one street.

A2. Audit: `node cities/rdt-audit.mjs --examples 4` (fixed checks over every line; cities/qa/audit.json has the full rows, the project runs draw from it, so commit it). Note the counts. Also `node cities/rdt-unread-scan.mjs`.

A3. The thermometer: `node cities/rdt-qa-sample.mjs 240 /tmp/qa.json <seed> --boost solna,sundbyberg,nacka,lidingo,danderyd,taby,huddinge,jarfalla,sollentuna,botkyrka,haninge,tyreso,upplands-vasby,varmdo,sodertalje,uppsala,vasteras,orebro,linkoping,norrkoping,helsingborg,jonkoping,lund,umea,gavle,eskilstuna,karlstad,vaxjo,halmstad,sundsvall` draws 240 regulations nobody has read before, weighted to where the users are. Do not narrow this draw with --only, --check or --unread: it must stay a fair picture of the whole. Split into 4 files of 60 and give each to a subagent with the brief below. Nearly everything has been read by now, so the sampler re-reads by itself.

A4. Fix the open user reports and the error patterns of the sample (see "Fixing").

A5. Apply and check (see "Applying").

A6. Record: append the sampled citations to cities/qa/reviewed.txt (only new ones); append one dated line to
cities/qa/DAILY.md that starts with "measure" (sample result line-weighted, patterns fixed, user reports closed, lines
changed per field, audit counts, published or what was held back), ending with "4-run: …", the average of the last four
"measure" lines (correct / stricter / looser / grey-ok).

### The brief for reviewers

(the brief for reviewers; write it to a file and tell each subagent to read it). For each item read the official text (body) and compare with the line (seg); line fields: f bans {dt,a,b,w weekday,nw nth,dm,dd,wk,m season,p week parity,ov laid on from another regulation (ignore: 1 = area-wide ban, 2 = temporary roadworks ban with its end date `to`)}, l limits (max minutes), aw allowed-only hours, t fee table (taxa periods; price null = fee per the sign), fu fee rate unknown, v reserved, dp date parking, u/ux grey "check the sign" (ut = greyed because the line is tiny: grey-ok), hv heavy only, tb = [citation, end date] of a temporary ban laid on the line (ignore; with a third value 'u' the line was greyed beside a ban: grey-ok). Day types in the data: dt ['vardag'] = Mon–Fri, 'fore' = Saturday/day before a holiday, 'helgdag' = Sunday/holiday; in the texts plain "vardag(ar)" = Mon–Sat, "vardag utom dag före sön- och helgdag" = Mon–Fri, "dag före sön- och helgdag" = Saturday/day before holiday, "sön- och helgdag" = Sunday/holiday. Verdict per item: correct / stricter / looser (the map allows what the text forbids, or longer, or free: the worst kind) / grey-ok / unsure, with a specific one-line expected and found, and for errors the mis-read sentence (pattern) and a general fix. Output a JSON array. Then aggregate: counts and line-weighted shares (nseg per item).

### Fixing

Fix generally in engine/regulation.js or cities/rdt-reparse.mjs (a sentence shape or a pipeline rule, never one street), looser errors first, then by lines affected. Keep the safe direction: a disabled bay with "Parkering är dock tillåten under högst N tim" stays reserved; a text the parser cannot settle goes grey, never a guess; the register's rules are relaxed only when the text clearly permits more (cities/qa/DAILY.md lists the rules already added). Add a test per fix in engine/test/regulation.test.js; `node --test engine/test/*.test.js` and `node --test cities/test/*.test.mjs` must pass.

### Applying

On EVERY run, also when you fixed nothing (rdt-temp depends on today's date: it drops regulations that have ended, parks suspended ones in `parked`, and lays temporary roadworks bans on the lines under them): `node cities/rdt-reparse.mjs cities/rdt --apply && node cities/rdt-overlay.mjs cities/rdt --apply && node cities/rdt-temp.mjs cities/rdt --apply && node cities/rdt-trim.mjs cities/rdt --apply && node cities/rdt-tiny.mjs cities/rdt --apply && node cities/rdt-index.mjs cities/rdt`, then `node cities/rdt-diff.mjs 10`.

## Part B. Stockholm, Göteborg and Malmö (branch main, built every night)

Read cities/qa/CITIES.md first (what earlier weeks found, and the open leads).

C1. Stockholm: `git show origin/main:segments.json > /tmp/sthlm-segments.json; git show origin/main:rdt/rdt.jsonl.gz > /tmp/sthlm-rdt.jsonl.gz; node cities/qa-city-sample.mjs 240 /tmp/city.json <seed> --segments /tmp/sthlm-segments.json --texts /tmp/sthlm-rdt.jsonl.gz` draws regulations not read before, each with its official text (body) and one curb segment built from it (seg). Before briefing reviewers, read on origin/main the top of engine/normalize.js (how the city's records become a segment), the function applyRegulation in engine/regulation.js (what the text adds or corrects) and engine/taxa.js (fee tables), and write a short field legend into the brief (s street-cleaning windows, f bans, l limits, aw allowed-only hours, t fee table, z resident zone, v reserved for, rx completed from the text, ru the text has an unread sentence, u grey, and any other field you see in the sample). Day types: dt 'vardag' = Mon–Fri, 'fore' = Saturday/day before a holiday, 'helgdag' = Sunday/holiday; in the texts plain "vardag(ar)" = Mon–Sat, "vardag utom dag före sön- och helgdag" = Mon–Fri. Everything was read in November 2026, so the draw usually holds only regulations that are new since then: read all of them, and fill up to 120 items with a re-read (run the same command with cities/qa/reviewed-cities.txt moved aside, then put it back). Split into 2 files of 60, one subagent each. Verdict per item: correct / stricter / looser (the app allows what the text forbids, or longer, or free: the worst kind) / grey-ok / unsure, with a specific one-line expected and found, and for errors the mis-read sentence and a general fix. Aggregate: counts and segment-weighted shares (nseg per item). A text that is older than the city's record and disagrees with it is not an error by itself: the city's record may be newer; say which is newer (the regulation's from date against the data's built date).

C2. Göteborg and Malmö, 60 segments each: `git show origin/main:cities/goteborg.json` and `cities/malmo.json`, the raw layers under cities/raw/ on main, and the builders cities/goteborg/build.mjs, cities/malmo/build.mjs and cities/lib.mjs (read them to learn which raw layer gives which field). Draw 60 random segments per city that are not in cities/qa/reviewed-cities.txt (key: "<city> <segment index i> <street name>"), find the raw record or records each was built from (same place and street), and check both ways: every rule on the segment follows from the records, and nothing in the records about that curb is missing on the segment (a cleaning day, a fee, a time limit, a resident zone, a reserved bay). Same verdicts.

C3. Fix what is wrong at its source, as general fixes with a test each, on a new branch from origin/main (never on expansion/rdt, whose copies of these files are old): a sentence shape in engine/regulation.js, a record shape in engine/normalize.js, engine/service.js or engine/taxa.js, a builder rule in cities/<city>/build.mjs or cities/lib.mjs. Keep the safe direction: what cannot be settled goes grey, never a guess. `node --test engine/test/*.test.js` and `node --test cities/test/*.test.mjs` must pass. Never edit segments.json, cities/goteborg.json or cities/malmo.json by hand: CI builds them every night.

C4. Getting fixes to the live app (owner, 20 Nov 2026: "automatically push improvements and credible changes to the live app"). Open one pull request against main per fix group, with only the code change and its tests. Then show what it changes and have it confirmed by an extra subagent that did not write the fix:
 - a change in engine/regulation.js: parse every Stockholm text in /tmp/sthlm-rdt.jsonl.gz with main's engine and with yours (parseRegulation) and list the texts whose result differs; the subagent reads every changed text (60 random ones if there are more than 60) with the old and the new reading and answers per text: right, safer (grey or stricter where the text is unclear), or wrong. The function applyRegulation must stay word for word as it is on main; a change there cannot be checked from here, so such a pull request is left for the owner;
 - a change in a Göteborg or Malmö builder or cities/lib.mjs: build that city from the committed raw layers with main's code and with yours (the builders' own usage lines say how) and list the segments that differ; the subagent reads 30 of them (all, if fewer) against the raw records.
 If every example is judged right or safer, no more than 150 texts or 300 segments change, and the tests pass, merge the pull request yourself (`gh pr merge <n> --squash`, or the REST API); the next nightly build uses it. A change in engine/normalize.js, engine/service.js or engine/taxa.js cannot be rebuilt here (Stockholm's raw records need the city's API key): leave that pull request open and tell the owner what it fixes and how many segments you expect to change. If a merge is refused, leave the pull request open and tell the owner.

C5. Record on branch expansion/rdt: append what was read to cities/qa/reviewed-cities.txt (Stockholm citations as they
are; the other two as "<city> <i> <street>"); one dated line in cities/qa/CITIES.md: per city the sample size and the
shares correct / stricter / looser / grey-ok / unsure, the error patterns, what was fixed and merged (pull request
numbers), what is waiting for the owner.

## Part C. Stockholm's parser

(branch main builds Stockholm every night with its own copy of engine/regulation.js, and most people use the app in Stockholm; on 20 Nov 2026 main's copy was behind this branch's and 57 of 9,606 Stockholm texts were read differently). On every run, after your own fixes: `git fetch origin main`, then parse every Stockholm text (`git show origin/main:rdt/rdt.jsonl.gz`, records with fields c and body) with main's engine/regulation.js (`git show origin/main:engine/regulation.js` into a temporary folder beside copies of the other engine files) and with this branch's, using parseRegulation; list the texts whose result differs. None: nothing to do. Some: open a pull request against main that brings engine/regulation.js and engine/test/regulation.test.js in line with this branch (the whole files) and nothing else, unless one is already open (then update it). Give an extra subagent that did not write the fixes every changed text (60 random ones if there are more than 60) with the old and the new reading; it answers per text: right, safer (grey or stricter where the text is unclear), or wrong. Merge the pull request yourself (`gh pr merge <n> --squash`, or the REST API) so that the next nightly build uses it, and note it in DAILY.md, only when ALL of this holds: every text was judged right or safer; no more than 150 texts change; main's tests pass with the new files; and the function applyRegulation is word for word the same in main's file and yours (it decides how a reading is laid on Stockholm's curbs, and a change there cannot be checked from here). Otherwise, or if the merge is refused, fix what was judged wrong if it is a parser error (next run re-checks), or leave the pull request open and tell the owner.

## Later, only when the owner asks

The open projects 3, 4 and 5 in `PROJECTS.md` (unread sentences, fee around the clock, two regulations on one stretch).
