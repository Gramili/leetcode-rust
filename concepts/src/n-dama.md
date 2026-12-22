---
title: N-Queens
serbian: N dama
summary: Rasporedi n dama na tablu n × n da se nijedne dve ne gledaju. Poznat primer pretrage u kojoj pravila rano odbacuju loše puteve.
related: vracanje-unazad, odsecanje, bitmaska, simetrija, permutacije, algoritam-x, najmanje-mogucnosti-prvo, memoizacija
---
## Zadatak

Šahovska dama se kreće vodoravno, uspravno i dijagonalno, koliko god polja hoće. Pitanje iz 1848. glasi: može li osam dama da stane na običnu tablu, a da nijedna ne može da uzme drugu? Može, i to na 92 načina. Danas se pita isto za bilo koju veličinu table.

Zadatak je važan jer se na njemu lepo vidi kako se pretraga ubrzava. Pravila su kratka, pokušaja je ogroman broj, a skoro svi mogu da se odbace rano.

## Red i kolona

Dama je n, i redova je n. Dve u istom redu bi se gledale, pa svaki red ima **tačno jednu**. Isto važi za kolone. Zato se raspored ne pamti kao tabla, nego kao n brojeva: za svaki red kolona u kojoj je dama.

```niz
kolona dame po redu | 1:r0 3:r1 0:r2 2:r3
```

Svi brojevi u tom nizu su različiti, dakle to je [permutacija](pojam:permutacije) brojeva od 0 do n − 1. Pravila o redu i koloni su time ispunjena bez ijedne provere. Ostaju dijagonale.

## Dijagonale

Svaki korak po dijagonali menja i red i kolonu za po jedan. Zato duž jedne vrste dijagonala razlika `red − kolona` ostaje ista, a duž druge zbir `red + kolona`:

```niz
red − kolona, red 0 | 0 -1 -2 -3
red 1 | 1 0 -1 -2
red 2 | 2 1 0 -1
red 3 | 3 2 1 0
```

```niz
red + kolona, red 0 | 0 1 2 3
red 1 | 1 2 3 4
red 2 | 2 3 4 5
red 3 | 3 4 5 6
```

Iz toga slede dve korisne provere:

- dve dame su na istoj dijagonali tačno kad je razmak redova **jednak razmaku kolona**;
- svaka dijagonala ima svoj broj, pa može da se označi kao zauzeta u običnom nizu.

```rust
fn see_each_other((r1, c1): (usize, usize), (r2, c2): (usize, usize)) -> bool {
    r1 == r2 || c1 == c2 || r1.abs_diff(r2) == c1.abs_diff(c2)
}

assert!(see_each_other((1, 3), (3, 1))); // dijagonala koja se spušta ulevo
assert!(see_each_other((0, 0), (2, 2))); // i ona koja se spušta udesno
assert!(!see_each_other((0, 1), (1, 3))); // kao skok konja: ne gledaju se
```

Razlika ume da bude negativna, a indeks ne sme. Zato se na nju doda n. Dijagonala jedne vrste ima 2n − 1.

## Pretraga red po red

Dame se postavljaju odozgo nadole. Za svaki red se probaju sve kolone koje nisu zauzete, pa se rešava red ispod. Kad se red zaglavi, poslednja dama se skloni. To je [vraćanje unazad](pojam:vracanje-unazad):

```rust
/// Koliko ispravnih rasporeda nastavlja dame koje su već postavljene?
fn count(n: usize, queens: &mut Vec<usize>) -> u32 {
    let row = queens.len();
    if row == n {
        return 1;
    }
    let mut total = 0;
    for col in 0..n {
        let free = queens
            .iter()
            .enumerate()
            .all(|(r, &c)| c != col && c.abs_diff(col) != row - r);
        if free {
            queens.push(col);
            total += count(n, queens);
            queens.pop();
        }
    }
    total
}

assert_eq!(count(4, &mut vec![]), 2);
assert_eq!(count(6, &mut vec![]), 4);
assert_eq!(count(8, &mut vec![]), 92);
```

## Zašto je tačno

Svaki ispravan raspored je jedan niz kolona, a pretraga do svakog niza dolazi samo jednim putem. Zato nijedan ne može da se pojavi dvaput. Put se prekida samo kad se neke dve dame već gledaju. Nove dame to ne mogu da poprave, pa se ništa ne gubi.

## Koliko odsecanje znači

| način | pokušaja za n = 9 |
|---|---|
| 9 dama na bilo kojih 9 od 81 polja | oko 260 milijardi |
| jedna dama po redu | 387.420.489 |
| i kolone različite | 362.880 |
| pretraga koja staje čim se dame vide | 8.393 postavljanja |
| isto, uz ogledalo | 4.197 postavljanja |

Svaki red tabele je jedna primedba o zadatku, a ne brži računar. Više o tome je na stranici [Odsecanje](pojam:odsecanje).

## Sve brže provere

Broj postavljanja je isti, a razlikuje se samo cena pitanja „da li je polje slobodno“. Zadatak [N-Queens](problem:0051) pokazuje tri stepenika:

1. [pregled table](problem:0051#pregled_table) u tri pravca, do 3n čitanja;
2. [oznake](problem:0051#oznake) za kolone i dijagonale, tri čitanja;
3. [bitmaske](problem:0051#bitmaske), gde se slobodna polja celog reda dobiju odjednom.

U trećem obliku se dijagonale zauzete u jednom redu za sledeći red samo pomere za jedan bit, jedna vrsta ulevo, a druga udesno. Kako se skup zapisuje u broj, piše na stranici [Bitmaska](pojam:bitmaska).

## Pola posla iz ogledala

Slika ispravne table u ogledalu je ispravna tabla. Zato je dovoljno da prva dama stoji u levoj polovini. Kod neparnog n postoji i srednja kolona, koju ogledalo ne pomera, pa se tada deli drugi red. Ceo postupak je u [zadatku 52](problem:0052#ogledalo), a opšta ideja na stranici [Simetrija](pojam:simetrija).

## Koliko rešenja ima

| n | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| rešenja | 1 | 0 | 0 | 2 | 10 | 4 | 40 | 92 | 352 | 724 |

Niz ne raste uredno, i za njega nije poznata formula. Svi poznati članovi su dobijeni brojanjem.

Jedan raspored je, naprotiv, lako naći za svako n osim 2 i 3. Za parno n koje pri deljenju sa 6 ne daje ostatak 2 dovoljno je ređati dame kao skok konja:

```rust
/// Kolone za parno n, n % 6 != 2: 1, 3, 5, ... pa 0, 2, 4, ...
fn one_solution(n: usize) -> Vec<usize> {
    (1..n).step_by(2).chain((0..n).step_by(2)).collect()
}

let queens = one_solution(10);
assert_eq!(queens, [1, 3, 5, 7, 9, 0, 2, 4, 6, 8]);
let gap = |a: usize, b: usize| queens[a].abs_diff(queens[b]);
let peaceful = (0..10).all(|b| (0..b).all(|a| gap(a, b) != b - a));
assert!(peaceful);
```

Zato „nađi jedan“ i „nađi sve“ nisu isti zadatak. Za prvi za ogromno n pretraga nije ni potrebna.

## Gde se ista ideja javlja

- [Sudoku](problem:0037): i tamo svaka cifra zauzima red, kolonu i još jednu celinu, samo što je to kvadrat, a ne dijagonala.
- [Tačno pokrivanje](pojam:algoritam-x): redovi i kolone moraju da budu pokriveni tačno jednom, a dijagonale najviše jednom.
- Raspored časova ili smena: neko ne sme na dva mesta u isto vreme, pa izbor za jedan termin zauzima druge.

## Zamke

- **Zaboravljeno sklanjanje.** Ako se posle povratka ne obrišu dama i njene oznake, kasniji pokušaji vide dame kojih više nema, i rešenja nedostaju.
- **Negativan indeks.** `red − kolona` u tipu `usize` prekine program. Treba pisati `red + n − kolona`, tim redom.
- **Ogledalo kad tabla nije simetrična.** Ako su neka polja zabranjena, levi i desni deo više nisu isti, i udvostručavanje daje pogrešan broj.
- **n = 1.** Jedina tabla koja je jednaka svom ogledalu. Bez posebnog slučaja odgovor bi bio 0 ili 2.

## Složenost

Za prvi red ima n mogućnosti, za drugi najviše n − 1, i tako dalje, pa je broj postavljanja ograničen sa nekoliko puta n!. Cena jednog postavljanja zavisi od provere. Dijagonale u stvarnosti odbace mnogo više, ali za to nema jednostavne formule.
