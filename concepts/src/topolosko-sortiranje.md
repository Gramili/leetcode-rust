---
title: Topological sort
serbian: Topološko sortiranje
summary: Redosled stavki u kom svaka dolazi posle svih od kojih zavisi. Postoji tačno onda kad zavisnosti nemaju krug.
related: graf, kanov-algoritam, dfs-sa-tri-boje, ponavljanje-prolaza, pretraga-u-dubinu, red, usmeren-graf-bez-krugova
---
## Šta je

Data je gomila stavki i spisak uslova oblika „ova mora pre one“. Traži se redosled svih stavki koji poštuje svaki uslov. Stavke su čvorovi usmerenog [grafa](pojam:graf), a uslov je strelica od ranije ka kasnijoj. Topološki redosled je onda prosto ovo: poređaj čvorove u jedan red tako da **sve strelice idu udesno**.

Reč „sortiranje“ ume da zavara. Ovde se ne porede vrednosti. Za dve stavke između kojih nema puta ne postoji odgovor na pitanje koja je manja, i obično [sortiranje](pojam:sortiranje) na takvom poređenju ne radi.

## Gde se sreće

- **Izgradnja programa:** modul se prevodi posle onih koje uključuje.
- **Migracije baze i tabele sa stranim ključevima:** tabela `stavke` se puni posle tabele `porudzbine`, a briše pre nje.
- **Instalacija paketa, pokretanje servisa, koraci u obradi podataka.**
- **Formule u tabeli:** ćelija se računa posle onih koje pominje.

## Kada redosled postoji

Postoji tačno onda kad graf **nema krug**, dakle kad je [usmeren graf bez krugova](pojam:usmeren-graf-bez-krugova). Oba smera te tvrdnje su kratka.

Ako krug postoji, među njegovim članovima jedan bi morao da bude prvi u redu. Ali i u njega ulazi strelica iz prethodnog člana kruga, koji stoji desno. Ta strelica ide ulevo, i redosled nije ispravan. Kad krugova ima, mogu da se nađu sve grupe stavki koje čekaju jedna drugu, i to već u ispravnom redosledu grupa: [Tarjan's SCC](celina:algorithms/tarjan_scc).

Ako kruga nema, kreni od bilo kog čvora i idi unazad uz strelice. Nijedan čvor ne može da se ponovi, pa hod mora da stane, i to na čvoru u koji ne ulazi nijedna strelica. On sme da bude prvi. Skloni ga: preostali graf opet nema krug, pa se isto ponavlja do kraja. Korak po korak je to prikazano u [prvoj sceni zadatka 207](problem:0207#zadatak).

## Redosleda obično ima više

Za strelice 0 → 1, 0 → 2, 1 → 3, 2 → 3 ispravna su dva:

```niz
ispravno                  | {0} {1} {2} {3}
takođe ispravno           | {0} {2} {1} {3}
nije: 2 mora pre 3        | 0 1 (3) (2)
```

Jedinstven je samo kad između svake dve susedne stavke u redosledu postoji strelica, dakle kad ceo graf leži na jednom lancu. Dokaz i tri načina da se to proveri su u [zadatku 444](problem:0444#zadatak). Zato se odgovor ne proverava poređenjem sa očekivanim nizom, nego ovako:

```rust
/// Da li je `order` ispravan: sve stavke tačno jednom, i svaka strelica udesno.
fn is_order(n: usize, arrows: &[(usize, usize)], order: &[usize]) -> bool {
    let mut place = vec![usize::MAX; n];
    for (i, &v) in order.iter().enumerate() {
        place[v] = i;
    }
    order.len() == n
        && !place.contains(&usize::MAX)
        && arrows.iter().all(|&(before, after)| place[before] < place[after])
}

let arrows = [(0, 1), (0, 2), (1, 3), (2, 3)];
assert!(is_order(4, &arrows, &[0, 1, 2, 3]));
assert!(is_order(4, &arrows, &[0, 2, 1, 3]));
assert!(!is_order(4, &arrows, &[0, 1, 3, 2]));
assert!(!is_order(4, &arrows, &[0, 1, 2])); // nedostaje 3
```

Ista funkcija je dobar test za svaku sopstvenu izvedbu. U [zadatku 210](problem:0210#zadatak) tri rešenja za isti ulaz daju tri različita, i sva tri ispravna odgovora.

## Tri načina

| Način | Kako gradi redosled | Vreme | Kad ima kruga |
|---|---|---|---|
| [Kanov algoritam](pojam:kanov-algoritam) | od početka: na red ide ko više nikoga ne čeka | O(n + e) | ostanu stavke koje nikad nisu došle na red |
| [DFS sa tri boje](pojam:dfs-sa-tri-boje) | od kraja: zapisuje se ko je završio, pa se zapis okrene | O(n + e) | zna se tačno koji je krug |
| [Ponavljanje prolaza](pojam:ponavljanje-prolaza) | u svakom prolazu uzme sve slobodne | O(n · (n + e)) | prolaz ne donese nikoga |

Ovde je n broj stavki, a e broj strelica. Kad treba samo redosled, uzmi Kanov algoritam. Kad korisniku treba reći ko koga čeka u krug, uzmi obilazak u dubinu.

## Zamke

- **Smer uslova.** „a zavisi od b“ znači da b ide prvi, i strelica ide b → a. Ako se smer pogreši, pitanje „ima li kruga“ i dalje dobija tačan odgovor, pa se greška ne primeti, a redosled izlazi naopako.
- **Stavke bez ijednog uslova** moraju da budu u redosledu. Ako se spisak stavki pravi od uslova, one se izgube.
- **Deo redosleda nije odgovor.** Kad ima kruga, ono što je poređano pre njega je samo početak. Pokretanje migracija do pola je gore nego nijedna.
- **Promenljiv redosled.** Ako se stavke čuvaju u `HashMap`, redosled može da bude drugačiji pri svakom pokretanju, i uvek ispravan. Za ponovljiv rezultat stavkama daj redne brojeve po ulazu.
