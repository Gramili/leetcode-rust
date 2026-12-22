---
title: Pretraga po početku teksta (prefiksu)
when: Treba naći sve zapise čiji ključ počinje zadatim tekstom (dopunjavanje pri kucanju, imena, putanje, ključevi sa zajedničkim početkom), ili obrnuto: kojim najdužim poznatim ključem počinje dati tekst.
signals: prefiks, početak reči, počinje sa, automatsko dopunjavanje, dopunjavanje pri kucanju, predlozi dok korisnik kuca, pretraga imena, pretraga imenika, svi fajlovi u folderu, filter po početku, pozivni broj, najduži poklopljen prefiks, ruta po putanji, trie, prefiksno stablo, autocomplete, typeahead, search suggestions, starts with, startsWith, prefix search, prefix tree, prefix scan, LIKE 'abc%', longest prefix match, routing table, path prefix
code: prefix_search
problems: 0208, 0211
---
**Prvo proveri**
- Jesu li podaci u bazi? `WHERE name LIKE 'ap%' ORDER BY name LIMIT 10` uz indeks nad tom kolonom. Proveri plan upita: u PostgreSQL-u indeks mora da bude sa `text_pattern_ops` ili kolacijom „C“, a u SQLite-u običan `LIKE` ne razlikuje velika i mala slova, pa traži indeks sa `COLLATE NOCASE`. Upit `LIKE '%ap%'` je drugi problem i ovakav indeks mu ne pomaže.
- Da li je pogodak samo na početku celog teksta, ili na početku bilo koje reči? Za „Petar Marković“ koji treba da se nađe i na „mar“, ubaci po jedan ključ za svaku reč, sa istim zapisom kao vrednošću.
- Je li spisak mali, do stotinak? Onda je dovoljan `filter(|x| x.starts_with(p))`, bez ikakve strukture.

**Uzmi**
- zapisi se dodaju ili brišu, i kad nisi siguran: `BTreeMap<String, T>` i `with_prefix`. Opseg od traženog teksta, dok ključevi njime počinju. Lenjo je, pa prvih deset ne prolazi kroz ostale.
- spisak se učita jednom: `PrefixIndex`. Uređen niz i dve binarne pretrage; vraća isečak, pa odmah daje i broj pogodaka, a isti ključ sme da se ponovi. Po brzini je blizu mape.
- korisnik kuca tekst: ključ napravi sa `search_key(ime)`, a i ono što je otkucano propusti kroz `search_key`. Ime za prikaz čuvaj u vrednosti.

**Drugačije ako**
- misliš da treba trie (stablo slova): za ovo pitanje uglavnom ne treba. U merenju je na svim veličinama bio sporiji i od uređenog niza i od `BTreeMap`, uz nekoliko puta više memorije, jer pogotke mora da skuplja obilaskom podstabla.
- pitanje je obrnuto, kojim najdužim poznatim ključem počinje ovaj tekst (pozivni broj, ruta, pravilo za folder): tu trie vredi, `PrefixTrie::longest_prefix_of`, jedan silazak. Kad ključeva ima mnogo, a tekstovi su kratki, `HashMap` u kojoj se traži svako skraćenje teksta, od najdužeg, ume da bude brža; pogledaj tabelu.
- odgovor je samo da ili ne, ključevi su kratki i samo od slova a–z, a upita su milioni: stablo u jednom nizu iz zadatka 208 (`arena`) je tada brže od uređenog skupa. Memorije troši oko deset puta više, a za dugačke ključeve gubi i po brzini.
- pogoci se ređaju po popularnosti, a ne po abecedi: uzmi ceo opseg, pa iz njega najboljih k (kartica „K-ti najveći element“). Za jedno ili dva otkucana slova opseg je ogroman, pa te odgovore izračunaj unapred, jednom.
- neki znak u upitu sme da bude bilo koji (`b.t`), a dužina ključa je poznata: spisak podeljen po dužini i poređenje redom je dovoljan do nekoliko stotina ključeva. Za hiljade ključeva i mnogo upita, za svako mesto i slovo čuvaj skup ključeva kao bitove, pa uzmi presek (zadatak 211, `letter_sets`; samo slova a–z). Stablo slova je brže tek kad džokera nema, a ključeva je oko deset hiljada i više: džoker na početku otvori sve grane, pa je tada sporije i od poređenja redom za hiljadu ključeva.
- korisnik greši u kucanju: to nije prefiks, nego kartica „Sličnost dva teksta i greške u kucanju“.

**Zamka:** `"/home/ana"` je početak i od `"/home/anabela"`. Kod putanja i ključeva sa delovima u upit uvek uključi i razdvojnik na kraju, a kod obrnutog pitanja proveri da posle nađenog ključa stoji razdvojnik ili kraj. Druga zamka su slova van ASCII: poređenje po bajtovima ispravno nalazi opseg za svaki UTF-8 tekst, ali su „Č“, „č“ i „c“ tri različita početka, isto „č“ ume da stigne i kao dva znaka, a redosled ispisa nije abeceda („č“ dolazi iza „z“). `search_key` rešava naša slova; za ostale jezike treba biblioteka za Unicode (na primer `unicode-normalization`, nije meren ovde). Ne pravi gornju granicu opsega dodavanjem „z“ na kraj: promašiće sve što je iza „z“.
