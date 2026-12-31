---
title: Uklanjanje duplikata
when: Isti zapis se javlja više puta, a treba da ostane jednom.
signals: prijavljen više puta, uneto više puta, svaka adresa jednom, samo prvo pojavljivanje, zadrži redosled, spisak bez ponavljanja, duplikati, dupli, ponovljeni, jedinstveni, samo jednom, prvo pojavljivanje, ponovljen zahtev, unique, distinct, dedupe, deduplicate, duplicates, first occurrence, retries, idempotent, event id
code: unique
problems: 0026, 0080, 0182, 0187, 0196, 0217, 0219, 0220, 0359, 0442
---
**Prvo proveri**
- Mora li redosled da ostane?
- Po čemu su zapisi isti: ceo zapis ili samo ključ?
- U bazi to radi jedinstven indeks, i jedino on štiti od dva istovremena upisa.

**Uzmi**
- redosled nije bitan: `sort_unique`, bez dodatne memorije.
- ostaje prvo pojavljivanje, u istom redosledu: `keep_first`, O(n), uz skup viđenih ključeva.

**Drugačije ako**
- podaci su već uređeni: samo `dedup` ili `dedup_by_key`.
- podaci su u bazi, a pita se šta je duplo (na primer pre jedinstvenog indeksa): koje vrednosti, `GROUP BY ključ HAVING COUNT(*) > 1`; koji su redovi višak, `ROW_NUMBER() OVER (PARTITION BY ključ ORDER BY id)` veći od 1. Ne spajaj tabelu samu sa sobom: k istih daje k(k − 1)/2 parova (zadatak 182).
- treba ih obrisati iz same tabele, a da jedan ostane (zadatak 196): prvo izračunaj spisak `id`-eva koji ostaju, `SELECT MIN(id) ... GROUP BY ključ` u izvedenoj tabeli, pa obriši one koji nisu na njemu. Pravilo „postoji drugi isti“ nije dovoljno: pogađa i onaj koji treba da ostane. Ako ostaje najnoviji ili najpotpuniji zapis, numeriši sa `ROW_NUMBER` i obriši sve posle prvog. Pre toga prebaci veze iz drugih tabela, a posle toga odmah dodaj jedinstven indeks.
- stižu kao beskonačan tok: skup raste zauvek, pa čuvaj samo ključeve iz poslednjih sati.
- isti zapis sme ponovo tek posle T sekundi (ista greška u dnevniku, isto obaveštenje korisniku; zadatak 359): mapa ključ → vreme poslednjeg propuštenog, a odbijeni ne pomera vreme. Kad je ključeva malo i vraćaju se, dovoljna je jedna mapa. Kad su ključevi stalno novi, ona raste zauvek: drži dve, za tekuće i prethodno razdoblje dužine T, i kad razdoblje istekne, prethodnu odbaci celu.
- skup ne staje u memoriju: uredi na disku, ili podeli po hešu ključa.
- pita se samo da li duplikat postoji (zadatak 217): stani na prvom `insert` koji vrati `false`; ne pravi skup od svih pa poredi dužine. Ako niz brojeva sme da se menja, a duplikat se ne očekuje, `sort_unstable` pa poređenje suseda je brže od skupa sa podrazumevanim hešom.
- važi samo ponavljanje na razdaljini najviše k mesta (zadatak 219): mapa ključ → poslednje mesto (poslednje, ne prvo), jedan `insert` po zapisu. Za tok bez kraja skup poslednjih k ključeva: uz svaki upis i briše, ali ne raste. Za k do desetak prosto uporedi sa k prethodnih.
- vrednosti ne moraju da budu iste, nego da se razlikuju najviše za t, među poslednjih k (zadatak 220): kante širine t + 1 u mapi, pa pogledaj istu i dve susedne; broj kante računaj sa `div_euclid`, jer `/` greši oko nule. Ako vrednosti nisu celi brojevi ili se t menja: `BTreeSet` i `range(x - t..=x + t)`. I ovde je za k do desetak najbrže obično poređenje.
- traže se baš zapisi koji se ponavljaju, svaki jednom (zadatak 187): broj pojavljivanja po ključu, a upis kad broj stigne *tačno* do 2. Ključ koji staje u dvadesetak bitova može da bude indeks u nizu od po dva bita. To vredi za mnogo zapisa, a za nekoliko stotina je brže sortiranje pa grupe jednakih.
- ključevi su redni brojevi iz poznatog opsega od 1 do n (zadatak 442): umesto skupa niz oznaka dužine n + 1, a ključ je mesto u njemu. Ko zatekne oznaku, ponavlja se. Oznaka u samim podacima (minus, promena rasporeda) štedi memoriju, ali ih ostavlja pokvarene ako obrada stane na pola.

**Zamka:** `dedup` bez uređivanja izbacuje samo *susedne* jednake. Traženje u dotadašnjem rezultatu (`contains` u petlji) je O(n²).
