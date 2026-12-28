# User reports

Reports sent from the app's "Report a problem" form (parky-beta `tools/Report.ts` → parky.se `rapport.php` → info@parky.se).
The inbox task files each report here after checking it against the official text; the data quality review works the open
items first (a general fix in the parser or the pipeline, never a one-street patch) and ticks them off with what it found.

No personal data in this file: no names, e-mail addresses, number plates or free text copied from the person. Say what
they reported in a few words of your own.

Format, one line per report, newest last:

`- [ ] <date> · <municipality> · <street> · <citation> · line <id> · reported: <kind, and the point in your own words> · app showed: <answer> · text says: <what the regulation says> · assessment: <data error | app right | text and sign differ | unclear>`

Ticked off as: `- [x] … · done <date>: <what was changed, or why nothing was>`

## Open


## Done

- [x] 2026-12-23 · uppsala · Wallingatan · 0380 2017-340 · line: the only one · reported: found in our own holiday check (no user) · app showed: no fee on Saturdays and days before a holiday · text says: "Avgiftsplikten gäller vardagar mellan klockan 08.00 och 24.00", so Mon–Sat; taxa D 08–18 and taxa E 18–24 · assessment: data error (a bay for disabled drivers; look for the same reading elsewhere: a lone "vardagar" with "mellan klockan A och B") · done 2026-12-28: the parser now reads "För rörelsehindrad med parkeringstillstånd enligt 13 kap. 8 § … gäller bestämmelserna om avgifter" also with the "kap." full stop inside (engine/regulation.js), and carsPermitted no longer splits a sentence at "kap." (rdt-lib): the text is fully read, the fee is Mon–Sat 08–24 and the register's disabled reservation goes (the text lets every car park); independent check confirmed; only this line in the register changed
- [x] 2026-11-19 · uppsala · Österplan · 0380 2022-66, 0380 2024-534 · reported by the owner: five green lines, card says "You can park here" · text says: 0380 2024-598 and 2026-520 ban stopping until 28 Feb 2027 and 2024-598 suspends 2024-534 · assessment: data error · done 2026-11-20: new step `cities/rdt-temp.mjs` (ended regulations dropped, suspended ones parked, temporary bans laid on the lines under them); see DAILY.md
