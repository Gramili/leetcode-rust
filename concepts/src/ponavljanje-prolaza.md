---
title: Repeated passes
serbian: Ponavljanje prolaza
summary: Prođi ceo spisak, uradi sve što trenutno može, pa kreni ispočetka, sve dok prolaz išta promeni.
related: topolosko-sortiranje, kanov-algoritam, dfs-sa-tri-boje, graf, gruba-sila, sirenje-ogranicenja
---
## Ideja

Stanje se popravlja malo po malo. Jedan prolaz kroz ceo ulaz uradi sve što je u tom trenutku moguće. Time nešto novo postane moguće, pa se ceo ulaz pročita opet. Kad prolaz ne promeni ništa, gotovo je: sledeći bi video potpuno isto stanje, pa ni on ne bi ništa promenio.

Tako čovek radi sa spiskom na papiru: precrta sve što može odmah, pa krene ispočetka.

## Na primeru zavisnosti

Za lanac u kom 0 čeka 1, 1 čeka 2, a 2 čeka 3, svaki prolaz oslobodi samo jednu stavku:

```niz
prolaz 1 | 0 1 2 {3}
prolaz 2 | 0 1 {2} ~3
prolaz 3 | 0 {1} ~2 ~3
prolaz 4 | {0} ~1 ~2 ~3
```

```rust
/// `pairs` su (kasnija, ranija). Vraća grupe: svi iz iste grupe mogu uporedo.
fn groups(n: usize, pairs: &[(usize, usize)]) -> Option<Vec<Vec<usize>>> {
    let mut taken = vec![false; n];
    let mut groups = Vec::new();
    while taken.contains(&false) {
        let mut blocked = taken.clone();
        for &(after, before) in pairs {
            if !taken[before] {
                blocked[after] = true;
            }
        }
        let free: Vec<usize> = (0..n).filter(|&v| !blocked[v]).collect();
        if free.is_empty() {
            return None; // ništa se nije promenilo, a ostalo je posla: krug
        }
        for &v in &free {
            taken[v] = true;
        }
        groups.push(free);
    }
    Some(groups)
}

let pairs = [(1, 0), (2, 0), (3, 1), (3, 2)];
assert_eq!(groups(4, &pairs), Some(vec![vec![0], vec![1, 2], vec![3]]));
assert_eq!(groups(2, &[(0, 1), (1, 0)]), None);
```

Korak po korak je to prikazano u [zadatku 210](problem:0210#prolazi).

## Zašto sme da stane

Potrebne su dve stvari, i vredi ih proveriti svaki put kad se tehnika upotrebi:

- **Napredak se ne poništava.** Položena stavka ostaje položena. Zato prolaza sa promenom ima najviše onoliko koliko ima stavki, i petlja se sigurno završi.
- **Prolaz bez promene je konačan odgovor.** Pošto ishod prolaza zavisi samo od stanja, isto stanje daje isti ishod.

Ako napredak može da se poništi (jedno pravilo uključi ono što drugo isključi), petlja može da se vrti zauvek. Tada joj treba granica broja prolaza.

## Složenost

Jedan prolaz je O(n + e), a prolaza je najviše n, pa je gornja granica **O(n · (n + e))**. Koliko ih zaista ima, zavisi od ulaza. Kod zavisnosti je to broj stavki u najdužem lancu. U nasumičnom grafu su lanci kratki, pa je mana mala. U lancu od 2.000 je 2.000 prolaza. Koliko je to u vremenu, vidi se u [poređenju u zadatku 210](problem:0210#poredjenje).

Memorija je samo O(n), jer se ulaz ne pretvara ni u šta drugo.

## Brže: pamti šta je pogođeno

Prolaz je rasipan jer ponovo čita i delove na koje promena nije uticala. Lek je uvek isti: uz svaku stavku drži spisak onih na koje utiče, i posle promene pogledaj samo njih. Od ponavljanja prolaza kod zavisnosti tako nastaje [Kanov algoritam](pojam:kanov-algoritam).

Isti odnos postoji i drugde. Najkraći putevi se mogu naći tako što se sva rastojanja popravljaju u prolazima (Belman–Fordov algoritam), a [Dajkstrin algoritam](pojam:dajkstrin-algoritam) pogleda samo susede čvora koji je upravo završen.

## Kada je ipak dobar izbor

- Ulaz je mali, ili se zna da je potrebno svega nekoliko prolaza.
- Ulaz je predugačak za memoriju, ali se može čitati iznova iz fajla.
- Treba proveriti brži postupak: ovaj je toliko prost da je teško pogrešiti.

## Zamke

- **Nema provere napretka.** Bez nje je svaki krug u ulazu beskonačna petlja.
- **Menjanje u toku prolaza.** Ako se stavka proglasi položenom odmah, a ne na kraju prolaza, rezultat je i dalje ispravan i prolaza može da bude manje, ali njihov broj zavisi od redosleda u ulazu, i grupe više ne znače „može uporedo“.
