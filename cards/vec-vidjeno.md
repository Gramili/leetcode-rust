---
title: Da li je ovo već viđeno, kad ključeva ima previše za memoriju
when: Stalno se pita da li je ključ (adresa stranice, oznaka poruke, heš datoteke) već obrađen ili uopšte postoji, ključeva su milioni i ne staju u memoriju, a retko pogrešno „jeste“ je prihvatljivo.
signals: već viđeno, već obrađeno, već posećeno, da li postoji, milioni ključeva, malo memorije, preskoči skupo čitanje, izbegni upit u bazu, posećene adrese, crawler, duplirane poruke, zauzeto korisničko ime, blokirane adrese, procurele lozinke, filter ispred baze, lažno pozitivno, already seen, already processed, visited urls, membership test, bloom filter, cuckoo filter, false positive, avoid disk lookup, deduplicate stream, probabilistic set, huge set
code: seen_filter
pages: data_structures/bloom_filter, data_structures/cuckoo_filter
---
**Prvo proveri**
- Staje li običan skup u memoriju? Izračunaj: broj ključeva puta (dužina ključa i nekoliko desetina bajtova). Ako staje, uzmi `HashSet`: tačan je i nema šta da se podešava.
- Mora li da preživi gašenje programa ili ga deli više servera? Tada jedinstven ključ u bazi (`INSERT ... ON CONFLICT DO NOTHING`) ili Redis; oni ujedno rešavaju i dva zahteva u istom trenutku.
- Šta se dešava kad filter pogrešno kaže „jeste“? Ako se tada nešto izgubi (poruka, uplata), filter sme samo da **preskoči** skupu proveru kad kaže „nije“, a svako „jeste“ se proverava na pravom mestu.

**Uzmi**
- ključ je dugačak, a jedno „jeste“ na milijarde sme da bude pogrešno: `HashSet<u64>` samo sa 64-bitnim hešom ključa. Najprostije je, briše se obično, i često je već dovoljno.
- i to je previše, a ključevi se samo dodaju: `Seen::new(očekivano, udeo pogrešnih)`. Najmanje memorije: uz 1 % pogrešnih oko 10 bitova po ključu, uz 0,1 % oko 15. `insert` odmah kaže da li je ključ sigurno nov.
- ključevi se i **izbacuju** (istekle sesije, obrisane datoteke): `SeenRemovable`. Pogrešnih je i manje, a pitanje čita najviše dva mesta. Troši 2 do 4 bajta po ključu, jer broj mesta skače na stepen dvojke.

**Drugačije ako**
- treba samo **koliko** je različitih, a ne koji su: `data_structures/hyperloglog`, još mnogo manje memorije.
- treba **koliko puta** se svaki pojavio, približno: `data_structures/count_min_sketch`.
- „viđeno“ važi samo neko vreme (ista poruka u poslednjih sat): dva filtera `Seen`, tekući i prethodni. Pita se u oba, a na svakih sat vremena prethodni se baci. Za tačan razmak po ključu: kartica `razmak-istih-poslova`.
- duplikate treba izbaciti iz spiska koji već imaš: kartica `bez-duplikata`.
- ključevi su brojevi: kartica `skupovi-brojeva`, tačna je i često dovoljno mala.

**Zamka:** `Seen` napravljen za premalo ključeva ne javlja grešku, nego udeo pogrešnih „jeste“ tiho raste. Broj unosa zato prati, i na vreme napravi veći; stari ne može da se proširi bez samih ključeva. `SeenRemovable` ume da vrati `Full`, i to mora da se obradi. Iz njega izbacuj samo ključ koji je stvarno unet: tuđ ključ sa istim otiskom odneo bi pravi, pa bi filter prvi put pogrešio i u „nije“. Filter sačuvan na disk (`words` i `from_words`) traži heš sa stalnim ključem, jer je podrazumevani svaki put drugačiji.
