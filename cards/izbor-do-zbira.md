---
title: Izbor stavki koje zajedno daju tačno zadat zbir
when: Treba naći koje stavke zajedno daju zadat iznos (koje fakture pokriva jedna uplata), ili od zadatih veličina sastaviti količinu sa što manje komada (pakovanja, apoeni, sečenje na mere).
signals: na koliko načina, broj načina, broj rasporeda, number of ways, koje fakture čine uplatu, uparivanje jedne uplate sa više računa, zbir stavki jednak iznosu, sve kombinacije sa zadatim zbirom, kusur, novčanice, apoeni, najmanje komada, pakovanja po 6 i 10, sečenje na mere, dopuna do iznosa, podela na dva jednaka dela, podela na jednake grupe, težina i zapremina, što više stavki uz dva ograničenja, svaka stavka na jednu od dve strane, plus ili minus, zadata razlika dve grupe, duguje ili potražuje, subset sum, plus or minus signs, two groups with given difference, partition into equal halves, partition into k equal groups, two budgets, weight and volume, exact sum, coin change, change making, denominations, invoice matching, payment reconciliation, combination sum, which items add up to, fewest packages, knapsack exact
code: exact_sum
problems: 0039, 0040, 0322, 0377, 0416, 0454, 0473, 0474, 0494
---
**Prvo proveri**
- Računaš li u celim brojevima? Iznosi idu u parama ili centima, nikad u `f64`. Ako su svi deljivi istim brojem, podeli ih najvećim zajedničkim deliocem: tabela se toliko puta smanji.
- Ima li ključa po kom se uparuje (poziv na broj, broj računa)? Tada je to kartica `uparivanje-po-kljucu`, a zbir je samo provera.
- Sme li ista stavka više puta? To su dva različita problema, i dve različite funkcije.
- Je li zbir ogroman a stavki desetak? Tabela raste sa **vrednošću** zbira, pa je tada prosto isprobavanje svih izbora i kraće i brže.

**Uzmi**
- koje stavke daju iznos, svaka najviše jednom: `each_choice`. Zove tvoju funkciju za svaki izbor i staje kad ona kaže; uvek postavi granicu, jer izbora ume da bude eksponencijalno mnogo.
- najmanje komada, svake veličine koliko treba: `fewest_items`. Vraća koliko kojih, ili `None`.

**Drugačije ako**
- to je običan novac (1, 2, 5, 10, 20, 50...): uzimanje najkrupnijeg prvo daje najmanje komada. Za svoj spisak veličina to prvo proveri tabelom.
- treba samo **broj** komada, a ne koji su: poslednje polje tabele, zadatak 322.
- treba samo **da li** tačan zbir postoji, a svaka stavka sme najviše jednom: skup mogućih zbirova u bitovima, koji se za svaku stavku pomeri za njenu vrednost, zadatak 416. Podela na dva jednaka dela je isto pitanje za polovinu ukupnog zbira; kad je on neparan, odgovor je odmah „ne“.
- podela na **više od dve** jednake grupe (četiri kutije iste težine, stavki do petnaestak, i svaka mora negde): zbir jedne grupe više nije dovoljan. Puni grupu po grupu, svaku počni najvećom slobodnom stavkom, i za svaki skup iskorišćenih zapamti da nije uspelo, zadatak 473. Koliko je grupa gotovo i koliko je u započetoj sledi iz zbira skupa, pa raspored ne treba pamtiti.
- **dva ograničenja** odjednom (težina i zapremina, memorija i procesori), a treba što više stavki: tabela po oba, i za svaku stavku se obilazi unazad, zadatak 474. Tabela raste sa proizvodom granica, pa ih prvo izrazi u krupnijim jedinicama: potrošnju stavke zaokruži naviše, a granicu naniže. Kad stavke ne vrede isto, umesto jedan se dodaje vrednost.
- treba samo **na koliko načina**: tabela po zbiru u kojoj se sabira. Kad je redosled važan (koraci, poruke zaredom), zbir je u spoljnoj petlji, zadatak 377. Kad nije (apoeni, pakovanja), spolja su stavke. Zamenjene petlje daju uverljiv, a pogrešan broj; proveri na 1 i 2 za zbir 3: rasporeda je tri, izbora dva. Brojevi rastu brzo, pa uzmi `checked_add` ili ostatak po dogovoru; `checked_add` ume da prijavi i zbir koji odgovoru ne treba.
- **svaka stavka mora na jednu od dve strane**, a zadata je razlika (dva tasa, plus ili minus ispred iznosa): ne nabrajaj znakove. Manja strana mora da ima (zbir − |razlika|) / 2, pa je to običan izbor sa zadatim zbirom, zadatak 494. Kad je taj broj negativan ili nije ceo, rešenja nema. Stavka od nule sme na obe strane, i kod brojanja udvostručuje odgovor. Za nekoliko stavki sa velikim iznosima je proba svih znakova brža.
- treba svaki izbor, a stavke smeju da se ponavljaju: zadatak 39.
- bira se **po jedna stavka iz svake grupe** (po jedan dobavljač za svaki deo, a ukupno mora da bude tačno zadato): podeli grupe na dve polovine. Zbirove jedne upiši u tabelu zbir → koliko puta, a za svaki zbir druge pročitaj `cilj − zbir`. Za četiri grupe po n je to n² umesto n⁴, zadatak 454. Tabela pamti **broj**, a ne samo postojanje, inače se jednake cene izgube; kad trebaju i same stavke, uz zbir ide spisak parova, a rezultat ume da bude ogroman.
- zaliha svake veličine je ograničena: upiši veličinu onoliko puta koliko komada ima, pa `each_choice`.
- tačan zbir ne postoji, a treba najbliži manji: najveći dostižan zbir iz iste tabele, algoritam Knapsack u `algorithms`.
- stavke osim veličine imaju i vrednost koja se sabira: to je pravi problem ranca, ista stranica.

**Zamka:** najkrupnije prvo ume da ne nađe ništa i kad rešenje postoji: od 4, 5 i 7 za 13 uzme 7 i 5, pa stane, a 4 + 4 + 5 je tačno. Jedan nađen izbor faktura nije dokaz da su baš te plaćene: kad ih ima više, prikaži ih i pusti čoveka da odluči. Kad je stavki tridesetak a iznosi okrugli, tačnih izbora ume da bude na hiljade: ograniči broj prikazanih, i stavke unapred uredi po onome što je verovatnije (najstariji dug prvi), jer redosled ulaza odlučuje šta se nađe pre granice. Oznaka „ne može“ u tabeli ne sme da se prelije kad joj se doda jedan.
