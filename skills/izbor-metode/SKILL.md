---
name: izbor-metode
description: Proverene metode sa izmerenim vremenom i memorijom. Koristi PRE pisanja koda koji traži, uparuje, spaja, grupiše, uređuje ili nabraja podatke, i kad je takav kod spor. Use BEFORE writing code that searches, joins, merges, groups, sorts or enumerates data, or when it is slow: nested loops, dedup, group by, join by key, overlapping ranges (termini), exact coverage without gaps (cenovnik, periodi važenja), range lookup, k-way merge, as-of join, sliding window, rolling max, moving average, prefix sums, fuzzy match, substring, glob, autocomplete, word split, brackets, formula from text, version compare, unit conversion from partial ratios, combinations, subset sum (uplata i fakture), tree/parent_id, indented outline to tree, dependency order, cycle in chain, cheapest path, fewest steps, grid regions, stitching segments, deep copy with links, top k, percentile, top n per group, peak concurrency (broj sala), biggest rise, lowest balance, compare rankings, fewest moves (reorder), bisect/minimum capacity, LRU cache, chunked reading, fair queue, cooldown per key (razmak istih poslova), permission bit sets, id/slot pool (najmanji slobodan broj), random member of a changing set.
---

# Izbor metode

Zbirka je u `/data/n/10P/2026/leetcode`. Ne čitaj je celu: pitaj skriptu, pa otvori jednu karticu.

1. Opiši problem **opštim** rečima, a ne rečima iz svoje oblasti: šta je ulaz i šta se traži. Skripta poredi reči, pa „sestre kucaju lekove“ ne pogađa ništa, a „greške u kucanju, najsličniji naziv“ pogađa:

   ```
   node /data/n/10P/2026/leetcode/scripts/nadji.mjs "zauzeti termini koji se preklapaju, spojiti opsege od do"
   ```

2. Izaberi karticu čiji opis stvarno odgovara. Redosled je samo pogodak po rečima, pa pogledaj i naslove ispod „Ostale“. Otvori je:

   ```
   node /data/n/10P/2026/leetcode/scripts/nadji.mjs --kartica spajanje-opsega
   ```

3. Odluči po kartici: prvo „Prvo proveri“ (često je rešenje baza ili gotova biblioteka), zatim „Uzmi“, pa „Drugačije ako“. Veličinu podataka uporedi sa tabelom merenja. Ako su podaci mali, uzmi najprostije.

4. Kod pročitaj samo ako ti treba. Rust modul može da se prekopira. U drugom jeziku prenesi ideju i zamke, a brojke uzmi samo kao odnos među načinima, jer su merene u Rustu.

Korisniku reci jednom rečenicom šta je izabrano i zašto.

**Kad nijedna kartica ne odgovara, zbirka to ne pokriva.** Nemoj da silom uklapaš najbližu: reci da nema kartice i reši problem kao i inače. Nema, na primer, obilaska svih tačaka (trgovački putnik), protoka kroz mrežu, geografskih upita, pakovanja i raspoređivanja uz ograničenja, slučajnog izbora po težini (`slucajan-clan` ima samo kratak uput, bez koda), obrade signala, novca i zaokruživanja, ni rada sa bazom.

## Šta zbirka pokriva

Opis na vrhu je namerno kratak: u spisku skillova se vidi samo prvih oko 1.500 znakova. Ovde je pun spisak.

- Srpski: petlja u petlji, duplikati, preklapanje termina, opseg u uređenim podacima, spajanje dnevnika, klizni prozor, najveća ili najmanja vrednost u poslednjih N minuta ili merenja, sličan tekst, šabloni sa zvezdicom, zagrade, sve kombinacije, hijerarhija (folderi, kategorije, id i roditelj), najjeftiniji put ili plan po koracima, najmanje koraka između stanja, povezane oblasti u mreži, najveći rast ili pad u vremenskoj seriji, redosled poslova sa zavisnostima i kružna zavisnost, dopunjavanje pri kucanju (svi ključevi sa istim početkom), najboljih k, medijana ili percentil (p95), najviše istovremenih (potreban broj sala ili vozila), najnoviji ili najboljih k zapisa po grupi, najniže stanje salda ili zaliha, kopija zapisa sa vezama, tekst bez razmaka rastavljen na reči, krug u lancu preusmeravanja, poređenje ili uređivanje brojeva verzija (1.10 posle 1.9), keš ograničene veličine (LRU), čitanje u delovima iz mreže ili toka, najbliži ili poslednji raniji zapis iz drugog dnevnika po vremenu, prva verzija ili najmanja vrednost od koje skupa provera prolazi ili pada (bisect, potreban kapacitet), pravedan red: poslovi više korisnika naizmenično, udaljenost do najbližeg od više mesta, isti spisak u novom redosledu uz najmanje premeštanja (prevlačenje stavki), zbir od–do za mnogo pitanja (tekući zbir, promet između datuma), skup osobina ili dozvola po zapisu (ko ima sve traženo), poređenje dve rang liste, stavke koje zajedno daju tačno zadat iznos (uplata i više faktura, najmanje komada), izmešane deonice od–do u jedan put ili lance (etape, linije iz crteža), isti posao ili isti sajt ponovo tek posle zadate pauze (cooldown), dodela i vraćanje slobodnih brojeva ili mesta, najmanji slobodan broj, slučajan član skupa koji se menja, stablo iz teksta sa uvlačenjem ili kolone nivo (sadržaj, sastavnica), tačno pokrivanje bez rupe i preklapanja (cenovnik, razredi, periodi važenja), preračunavanje jedinica i valuta iz delimičnih odnosa, vrednost izraza zadatog tekstom (formula, kalkulator, zagrade, prioritet).
- English: nested loops, overlapping ranges, sliding window, rolling max or min over a time window, fuzzy match, k-way merge, glob, combinations, parent_id hierarchies, cheapest path or staged plan, fewest steps between states, connected regions in a grid, biggest rise or drawdown in a time series, dependency order and circular dependency, autocomplete and prefix search, top k, median or percentile, peak concurrency and number of rooms needed, latest or top n per group, lowest running balance, deep copy with remapped references, splitting text without spaces into words, redirect or parent loop detection, version number compare or sort, bounded LRU cache, chunked or framed stream reading, nearest or as-of match between two time-ordered lists, first version or smallest value where an expensive check changes its answer: bisect, minimum capacity, fair per-user queue or round robin, distance to the nearest of many sources, reordering a list with the fewest moves, many range sums or running totals: prefix sums, Fenwick tree, permission or tag sets as bit flags, comparing two rankings: inversions, Kendall tau, items that add up to an exact total: subset sum, invoice matching, coin change, stitching unordered from-to segments into a path or polyline (Eulerian path), same key only again after a minimum gap (cooldown, crawl delay), id or slot pool, smallest free number, random member of a changing set, tree from indented text or a level column: outline, headings, bill of materials, exact coverage of a range or area without gaps or overlaps: rate table, price tiers, validity periods, unit or currency conversion from partial ratios, conflicting ratios, arithmetic expression given as text: formula, calculator, precedence, parentheses.
