---
title: Gde se dve udaljene kopije razlikuju, a da se ne šalje sve
when: Isti zapisi ili datoteke stoje na dva mesta (server i telefon, dve baze, rezervna kopija), skoro su isti, a treba naći šta se razlikuje preko mreže, bez slanja celog spiska.
signals: sinhronizacija, uskladi dve kopije, usklađivanje baza, provera rezervne kopije, šta se promenilo na drugom serveru, razlika između dva servera, replika, spora mreža, telefon bez interneta, provera ispravnosti kopije, sync, synchronize replicas, find differences between copies, reconcile, replication drift, anti-entropy, merkle tree, hash tree, checksum, verify backup, delta sync, minimal transfer
code: copy_diff
pages: data_structures/merkle_tree
---
**Prvo proveri**
- Zna li se **kad** je šta menjano? Ako svaka izmena nosi redni broj ili vreme, šalji samo novije od poslednjeg viđenog. To je prostije i jeftinije od svega ispod; brisanja moraju da ostave trag.
- Jesu li datoteke u pitanju? `rsync`, `restic`, `git` i slični ovo već rade.
- Jesu li obe kopije na istom mestu, ili je zapisa malo? Uporedi po ključu: kartica `uparivanje-po-kljucu`. I preko mreže je za nekoliko hiljada zapisa dovoljno poslati spisak (ključ, heš).
- Baza već ima repliku? Onda proveri njeno kašnjenje, a poređenje koristi samo kao kontrolu.

**Uzmi**
- na obe strane `CopyTree::from_records(delova, zapisi)`; zapis je par (heš ključa, heš celog zapisa). `delova` izaberi tako da u svakom bude nekoliko desetina zapisa, a zaokružuje se na 16, 256, 4.096, 65.536... Obe strane uzimaju **isti** broj; kad nije isti, odgovor je `None`. Prvo se uporedi po jedan broj, `root`: ako je isti, posao je gotov.
- ako nije, `different_parts`: na svako pitanje druga strana vraća svoj `answer`. Pitanja ima samo onoliko koliko i nivoa, a za svaku razliku se po nivou pošalje najviše 16 heševa, dakle kilobajti umesto celog spiska. Na kraju razmeni zapise samo iz tih delova; `part_of` kaže u kom je koji ključ.
- stablo **održavaj** uz svaku izmenu, `change(ključ, stari heš, nov heš)`, gde `None` znači da zapisa pre ili posle nema, umesto da ga praviš iznova pred svako poređenje.

**Drugačije ako**
- kopije se razlikuju **svuda** (prva sinhronizacija, dugo nisu bile u vezi): pošalji spisak heševa ili sve odjednom. Stablo tada samo dodaje pitanja i čekanje.
- jedna velika datoteka u kojoj se nešto **umeće** u sredinu: delovi zadate dužine se tada svi pomere. Treba klizni heš, kao u `rsync`.
- strane jedna drugoj ne veruju, ili treba dokaz da je zapis u skupu: isto stablo, ali sa kriptografskim hešom (SHA-256, BLAKE3) na svim nivoima; ovaj kod to nije. Vidi `proof` u `data_structures/merkle_tree`.
- treba spojiti izmene napravljene na obe strane: ovo samo nađe mesta, a pravilo ko pobeđuje moraš da odrediš posebno.

U poslednjoj koloni tabele memorija je bez samih stabala.

**Zamka:** heš zapisa mora da bude isti na obe strane. Isti polja istim redom, isti zapis brojeva i vremena, isto kodiranje slova; `HashMap` i `DefaultHasher` tu nisu dobri, jer se njihov heš menja od pokretanja ili od verzije. Ako je sve različito, a podaci izgledaju isto, greška je skoro uvek ovde. Druga: dok poređenje traje, podaci se menjaju, pa razliku koja se pojavi proveri još jednom pre nego što nešto prepišeš.
