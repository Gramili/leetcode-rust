---
title: Uparivanje dva spiska po ključu
when: Za svaki zapis iz jednog spiska tražiš odgovarajući u drugom, ili ono čega u drugom nema.
signals: šta postoji u oba spiska, zajedničke šifre, zajednički kupci, presek dva spiska, in both lists, common ids, intersection of two lists, upari, poveži, spoji po ključu, pronađi odgovarajući, razlika dva spiska, usklađivanje, nedostaje, ostatak bez para, šifra, id, lookup, join, match records, reconcile, diff two lists, missing, find pair, nested loop, petlja u petlji, traženje u petlji, N+1, hash map, par sa zbirom, dve stavke za tačan iznos, two sum, pair with sum, poređenje sa jučerašnjim danom, promena u odnosu na prošlu nedelju, day over day, compare with previous day, tabela prevoda šifara, stara i nova šifra, jedan na jedan, one-to-one mapping, id mapping, migracija šifara, dvosmislen ključ, sporan ključ, skraćena šifra, inicijali, ambiguous key, short id collision, dvaput proknjiženo, višak u drugom spisku, extra record, duplicate posting
code: join_by_key
problems: 0001, 0167, 0170, 0175, 0181, 0183, 0197, 0205, 0288, 0290, 0349, 0389
---
**Prvo proveri**
- Jesu li oba spiska u bazi? Onda to radi `JOIN`, a ne program. Kad zapisi bez para moraju da ostanu, to je `LEFT JOIN`, a uslov o desnoj tabeli ide u `ON`: u `WHERE` bi ih opet izbacio (zadatak 175).
- Je li ključ jedinstven? Ako nije, vrednost u mapi je spisak (kartica `grupisanje`).
- Treba li ključ prvo srediti (razmaci, velika slova, vodeće nule)? Nepotpuno sređen ključ je najčešći razlog što par nije nađen.

**Uzmi:** `join_by_map`, mapa nad manjim ili jedinstvenim spiskom, pa jedan prolaz kroz drugi. O(n + m).

**Drugačije ako**
- treba i ono što je ostalo bez para na *obe* strane: `reconcile`.
- spiskovi su u bazi, a treba i zapis bez para: `LEFT JOIN` umesto `JOIN`, i provera da je ključ desno jedinstven, inače se levi zapisi umnože (zadatak 175).
- treba *samo* koji ključevi postoje na **obe** strane, bez podataka i svaki jednom (šifre iz oba magacina, kupci oba proizvoda): skup od kraćeg spiska, pa kroz duži sa `remove` umesto `contains`; pogođen ključ se odmah ukloni, i ponovljen više ne prolazi. Duži spisak se samo čita, pa može da stiže u delovima. Kad su ključevi mali celi brojevi iz poznatog opsega, umesto skupa niz oznaka (zadatak 349). Kad je važno i *koliko puta* se poklapaju, skup greši: vidi karticu `grupisanje`.
- treba *samo* ono bez para (kupac bez porudžbine, fajl bez zapisa u bazi): u programu skup ključeva iz drugog spiska i jedan prolaz kroz prvi. U bazi `NOT EXISTS` kad je ta kolona indeksirana, inače `NOT IN` uz `WHERE kolona IS NOT NULL` u podupitu. Bez tog uslova jedan `NULL` ćutke isprazni ceo rezultat (zadatak 183).
- isti zapis sme da se *ponovi*, a traži se šta je u drugom spisku višak (uplata proknjižena dvaput, red uvezen još jednom): skup to ne vidi, jer ključ postoji na obe strane, a `reconcile` ne broji: čim se ključ i levo ponovi, prijavi lažan višak ili preskoči manjak. Mapa ključ → broj, prvi spisak dodaje, a drugi oduzima; višak je svaki zapis koji zatekne nulu, a ono što u mapi ostane nedostaje drugom. Prečica sa razlikom zbirova (ili XOR) radi samo kad je višak sigurno *tačno jedan* zapis i ništa ne nedostaje; čim to ne važi, ćutke vrati besmislenu vrednost (zadatak 389).
- par je zapis iz *istog* spiska (roditelj, nadređeni, porudžbina koju zamenjuje): isto to, mapa po id-u nad samim spiskom; u bazi spoj tabele sa samom sobom. Zapis bez nadređenog nema par, pa odluči da li se preskače ili ostaje (zadatak 181).
- par je zapis iz istog spiska sa *pomerenim* ključem (danas prema juče, ovaj mesec prema prošlom): mapa datum → zapis, a traži se ključ „datum minus jedan dan“, izračunat po kalendaru. Dan bez jučerašnjeg podatka tako sam ostane bez para. Ne poredi sa prethodnim zapisom u nizu ni sa prethodnim `id`-om: čim neki dan nedostaje, to nije juče. U bazi: spoj tabele sa samom sobom, sa računom datuma samo na jednoj strani jednakosti, da bi indeks mogao da se koristi (zadatak 197).
- ključevi se ne poklapaju, nego se prevode kroz spisak parova (stara šifra, nova šifra): pre spajanja proveri da je on jedan na jedan, i to u *oba* smera. Mapa stara → nova otkrije samo staru šifru sa dve nove. Dve stare sa istom novom ne vidi, a one bi nečujno spojile dva kupca u jednog. Za to treba i mapa nova → stara; prijavi sve sukobe, a ne samo prvi. U bazi dva upita: `GROUP BY stara HAVING COUNT(DISTINCT nova) > 1`, pa isto sa zamenjenim kolonama (zadatak 205). Kad jedna strana ima samo nekoliko desetina mogućih vrednosti (status, valuta, dan), druga mapa nije potrebna: tabela sa jednim mestom po vrednosti, a zauzetost se potraži u njoj samo kad vrednost prvi put dobija par (zadatak 290).
- ključ je *izveden*, pa dva različita zapisa mogu da ga dele (prvih nekoliko znakova šifre, inicijali, ime bez kvačica): uz ključ čuvaj jedan zapis ili oznaku „više njih“. Oznaka se više ne skida, a takav ključ ne uparuj sam, nego ga prijavi. Isti zapis ponovljen dvaput nije sukob. Obična mapa bi ćutke zadržala poslednji (zadatak 288).
- spisak ima do nekoliko desetina zapisa: obična petlja u petlji je brža i prostija.
- memorija je tesna, ili je drugi spisak već uređen: `join_by_search`, uredi pa polovi. Ne pravi mapu.
- oba su već uređena po ključu: dva pokazivača u jednom prolazu, bez memorije.
- traži se par iz *istog* uređenog spiska sa zadatim zbirom ili razlikom (dve stavke za tačan iznos): dva pokazivača sa oba kraja, bez mape i bez dodatne memorije (zadatak 167).
- spisak stalno raste, a sve vreme se pita „daju li dve stavke zbir x“: kad je opseg vrednosti mali i poznat, pri svakom dodavanju zapiši nove zbirove u niz bitova, pa je pitanje jedno čitanje; kad su pitanja retka, drži spisak uređen i pitaj dvama pokazivačima. Mapa broj → koliko puta, uobičajen odgovor, u merenju nije bila najbrža ni u jednom rasporedu (zadatak 170).

**Zamka:** ne briši iz mape ono što je upareno: ako se isti ključ levo pojavi dvaput, drugi put ne bi našao par. `reconcile` zato iskorišćene beleži posebno.
