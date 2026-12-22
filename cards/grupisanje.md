---
title: Grupisanje zapisa po zajedničkoj osobini
when: Zapise sa istim ključem (kupac, dan, kategorija) treba skupiti, prebrojati ili sabrati.
signals: grupiši, po kupcu, po danu, po kategoriji, zbir po, broj po, statistika, izveštaj, svrstaj, razvrstaj, isti sastav, isti sadržaj bez obzira na redosled, da li su dva spiska ista, same items in any order, compare lists ignoring order, multiset equality, anagram, group by, aggregate, count by, sum per, bucket, histogram, per customer, per day, tally, broj reči, word count, najčešća IP adresa, udeo otkazanih, procenat po danu, stopa grešaka, error rate, conversion rate, percentage per group, dnevnik, više od pola, većinski, majority, heavy hitters, česti elementi u toku, udeo veći od, frequent items, isti oblik na drugom mestu, isto do pomeraja, isti raspored pomeren, same pattern shifted
code: group_by_key
problems: 0049, 0075, 0149, 0169, 0192, 0229, 0242, 0249, 0262
---
**Prvo proveri**
- Jesu li podaci u bazi? `GROUP BY` je gotovo uvek bolji od prenosa svih redova.
- Trebaju li sami zapisi, ili samo broj i zbir?

**Uzmi:** kad treba samo broj ili zbir, `count_by`. Kad trebaju zapisi, `group_by_map`. Oba O(n).

**Drugačije ako**
- niz sme da se preuredi: `group_in_place`, uredi pa uzimaj isečke. Bez dodatne memorije, a u merenju i brže od mape sa nizovima. Grupe usput izlaze uređene.
- grupa ima samo nekoliko, poznatih unapred (status, prioritet): jedan prolaz koji zamenjuje mesta, bez uređivanja (zadatak 75).
- podaci već stižu uređeni po ključu: dovoljan je `chunk_by`, ili jedan prolaz kroz tok.
- grupe treba ispisati po redu ključa: `BTreeMap`.
- ključ je odnos dva cela broja (razmera slike 1920×1080 i 1280×720 su isto 16:9, nagib, razlomak): podeli oba sa NZD i dogovori znak (imenilac pozitivan), pa tek onda grupiši. Nikad `f64` količnik kao ključ. Bez deljenja može i da se uredi poređenjem unakrsnih proizvoda, pa uzimaju isečci (zadatak 149).
- zapisi su isti **do pomeraja** (isti raspored koji počinje drugog dana, isti crtež na drugom mestu, ista melodija u drugom tonalitetu, zadatak 249): ključ su udaljenosti od prvog člana. Ako je vrednost u krugu (dan u nedelji, sat, slovo), udaljenost je `(x - prvi).rem_euclid(n)`; obično oduzimanje razdvoji zapise koji prelaze preko kraja kruga. Tačke bez reda prvo uredi, inače „prvi“ nije isti. Za decimalne vrednosti prvo zaokruži.
- treba samo vrednost koja zauzima **više od pola** (većinski glas, preovlađujući status), a podaci stižu kao tok ili memorija mora da bude stalna: Bojer-Murovo glasanje, jedan kandidat i jedan brojač, pa drugi prolaz koji kandidata prebroji, jer bez većine kandidat ne znači ništa (zadatak 169). Za najčešću vrednost bez većine ovo ne radi; tada `count_by`.
- trebaju sve vrednosti koje zauzimaju bar neki **udeo** (adrese sa više od trećine saobraćaja, proizvodi preko 5 % prodaje), a različitih je previše da bi se za svaku držao brojač: za „više od n/k“ dovoljno je k − 1 kandidata (Misra-Gris). Poznat kandidat dobija glas, nov zauzima prazno mesto, a kad mesta nema, svi gube po jedan glas. Prvo proveri jednakost sa svim kandidatima, pa tek onda prazno mesto, inače ista vrednost zauzme dva. Drugi prolaz je obavezan: preživi i ko nije prešao prag, a glasovi nisu broj pojavljivanja. Ako podaci ne mogu da se pročitaju dvaput, rezultat su samo mogući kandidati. Kad brojači staju u memoriju i treba tačan broj, ostani na `count_by`. Za k = 3 vidi zadatak 229.
- pita se samo da li dva spiska imaju **iste zapise, svaki isti broj puta**, bez obzira na redosled (izvoz i baza, očekivan i dobijen rezultat u testu, stara i nova korpa): uporedi dužine, pa jednu mapu brojača prvim spiskom puni, a drugim prazni, i stani na prvom zapisu kog nema dovoljno. Poređenje skupova nije dovoljno, jer ne vidi ponavljanja. Kad spiskovi smeju da se preurede, uredi oba i uporedi. Kad je mogućih vrednosti malo i poznate su, umesto mape niz brojača. Za tekst broji znakove (`char`), a ne bajtove, i prvo ga normalizuj (zadatak 242).
- pitanje je jednokratno, a podaci su tekstualni fajl (koliko puta koja IP adresa, greška ili reč u dnevniku): program ne treba, dovoljno je `awk '{ count[$1]++ } END { for (k in count) print k, count[k] }' fajl | sort -k2,2nr`. Kad su zapisi celi redovi, može i `sort fajl | uniq -c | sort -rn`, ali se tada uređuju svi redovi, a `uniq` bez prvog `sort` broji pogrešno (zadatak 192).
- treba **udeo** unutar grupe (stopa otkazivanja po danu, procenat grešaka po servisu, zadatak 262): u istom prolazu za svaku grupu drži dva brojača, koliko ih je sa osobinom i koliko ukupno, pa podeli na kraju. U bazi je to `AVG(CASE WHEN uslov THEN 1 ELSE 0 END)`. Ono što odlučuje ko se uopšte računa (blokirani korisnici, probni nalozi) filtriraj pre brojanja, jer menja oba broja; osobinu ne filtriraj, jer bi udeo uvek bio 1. Deli decimalne brojeve, ne cele, i uz udeo prikaži i ukupan broj. Grupa bez ijednog zapisa nema udeo, a to nije isto što i 0 %.
- iz svake grupe treba samo najbolji ili prvih nekoliko: ne skupljaj cele grupe, vidi karticu „Prvih k po grupi“.

**Zamka:** „isto“ treba svesti na ključ koji je jednak za sve članove grupe, npr. uređena slova reči ili zaokružen datum. Kad je osobina *skup* vrednosti, ključ je uređen spisak bez ponavljanja (`sort`, pa `dedup`). `group_in_place` računa ključ pri svakom poređenju, pa skup ključ izračunaj jednom i čuvaj uz zapis. Redosled iz `HashMap` je svaki put drugačiji.
