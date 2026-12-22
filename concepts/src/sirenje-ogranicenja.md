---
title: Constraint propagation
serbian: Širenje ograničenja
summary: Iz svake odluke odmah izvuci sve što je njome iznuđeno, pa tek onda pogađaj.
related: vracanje-unazad, najmanje-mogucnosti-prvo, algoritam-x, bitmaska, simulacija
---
## Čemu služi

U mnogim zadacima postoji skup nepoznatih i skup pravila koja ih povezuju: sudoku, raspored časova, bojenje mape. Kad se jedna nepoznata odredi, pravila drugima oduzmu neke mogućnosti. Nekoj može da ostane samo jedna, i tada je i ona određena. To opet oduzme nešto trećima.

Širenje ograničenja je puštanje tog lanca da ide sam, do kraja. Na engleskom se zove „constraint propagation“.

Samo za sebe često ne reši zadatak, ali ga smanji. Zato se skoro uvek koristi zajedno sa [vraćanjem unazad](pojam:vracanje-unazad): širi dok ide, pretpostavi nešto, pa opet širi.

## Kako radi

Za svaku nepoznatu se čuva **skup mogućih vrednosti**, a ne samo jedna vrednost ili ništa. Postupak je petlja:

1. Primeni svako pravilo: izbaci vrednosti koje više nisu moguće.
2. Ako je nekoj nepoznatoj ostala jedna vrednost, odredi je.
3. Ako se bilo šta promenilo, ponovi od početka.
4. Ako je nekoj ostalo nula vrednosti, ova grana nema rešenje.

Primer sa četiri ćelije u kojima moraju da budu različiti brojevi od 1 do 4. Polja sadrže moguće vrednosti:

```niz
početak | 1234 12 {1} 123
posle 1 | (234) (2) 1 (23)
posle 2 | (34) 2 1 (3)
posle 3 | (4) 2 1 3
```

Nijednom se nije pogađalo, iako je na početku bila poznata samo jedna ćelija.

```rust
/// Sve vrednosti moraju da budu različite. Svaka ćelija je maska
/// mogućnosti. Vraća false ako se naiđe na protivrečnost.
fn spread(cells: &mut [u16]) -> bool {
    loop {
        let before = cells.to_vec();
        for i in 0..cells.len() {
            if cells[i].count_ones() != 1 {
                continue;
            }
            for j in 0..cells.len() {
                if j != i {
                    cells[j] &= !cells[i]; // vrednost je zauzeta
                }
            }
        }
        if cells.contains(&0) {
            return false;
        }
        if cells == before {
            return true; // ništa novo
        }
    }
}

let mut cells = [0b1111, 0b0011, 0b0001, 0b0111];
assert!(spread(&mut cells));
assert_eq!(cells, [0b1000, 0b0010, 0b0001, 0b0100]);

// Tri ćelije, a samo dve vrednosti: pravilo to ne otkrije.
let mut stuck = [0b011, 0b011, 0b011];
assert!(spread(&mut stuck));
assert_eq!(stuck, [0b011, 0b011, 0b011]);
```

Drugi primer pokazuje granicu. Rešenja nema, ali nijedna ćelija nema jednu vrednost, pa lanac ni ne počne. Jača pravila bi to otkrila. Slabija prepuste posao pretrazi.

## Zašto je tačno

Iz skupa se izbacuje samo vrednost koja ne može da se pojavi ni u jednom rešenju saglasnom sa dosadašnjim odlukama. Zato se nijedno rešenje ne gubi. Ako neki skup ostane prazan, rešenja u toj grani nema, pa je odustajanje opravdano.

Petlja mora da se završi: u svakom krugu se bar jedan skup smanji, a ukupan broj vrednosti je konačan.

Redosled primene pravila ne utiče na krajnje stanje, sve dok se ide do kraja. Utiče samo na to koliko brzo se do njega stigne.

## Pravila sa dve strane

Isto ograničenje može da se gleda iz dva ugla. U sudokuu:

- **Polje sa jednom cifrom.** Sve ostale cifre su već u redu, koloni ili kvadratu.
- **Cifra sa jednim mestom.** U celini je ostalo samo jedno polje na koje ona sme, iako to polje možda prima i druge cifre.

Nijedno ne sadrži ono drugo. Prvo polazi od nepoznatih, a drugo od vrednosti. Zajedno reše mnogo više tabli nego svako za sebe.

## Koliko daleko ići

Uvek postoji jače pravilo: parovi, trojke, pravila koja povezuju više celina. Jače pravilo znači manje pogađanja, ali skuplji krug i više koda. Granica se nalazi merenjem.

Kod zadatka [Sudoku Solver](problem:0037#sirenje_ogranicenja) dva najprostija pravila rade u jednom prolazu kroz prazna polja, zahvaljujući [bitmaskama](pojam:bitmaska). Pogađanja tada ostane malo, pa jača pravila teško da bi vratila ono što koštaju.

## Zamke

**Stati prerano.** Ako se posle promene ne prođe ponovo kroz sva pravila, neke posledice ostanu neprimećene. Rezultat je i dalje tačan, ali se pogađa više nego što treba.

**Zastarele informacije.** Kad se u istom prolazu i čita i upisuje, podaci izračunati na početku prolaza više ne važe sasvim. Pre upisa treba proveriti sadašnje stanje.

**Vraćanje stanja.** Jedna pretpostavka može da iznudi desetine upisa. Povlačenje samo pretpostavke nije dovoljno, mora da se povuče ceo lanac. Najjednostavnije je da svaka pretpostavka radi nad kopijom. Kad je stanje veliko, vodi se spisak promena pa se one poništavaju unazad.

**Mešanje „iznuđeno“ i „pretpostavljeno“.** Ono što je iznuđeno pre prve pretpostavke važi uvek. Ono posle nje važi samo ako je pretpostavka tačna.

## Složenost

Samo širenje je polinomsko, i po pravilu brzo. Celo rešavanje ostaje eksponencijalno u najgorem slučaju, jer broj pretpostavki nije ograničen ničim boljim. Dobitak je u tome što je grana mnogo manje i što su kraće.

## Gde se vidi na delu

U zadatku [Sudoku Solver](problem:0037#sirenje_ogranicenja) svaki kadar je jedan prolaz: prvo pravilo, drugo pravilo, pretpostavka ili protivrečnost. Primer sa LeetCode-a se reši bez ijedne pretpostavke.
