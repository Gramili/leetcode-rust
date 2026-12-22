---
title: Rolling array
serbian: Jedan red tabele
summary: Kad polje zavisi samo od prethodnog i sopstvenog reda, cela tabela se zameni jednim redom koji se prepisuje.
related: dinamicko-programiranje, kretanje-po-mrezi, matrica, izmena-u-mestu, problem-ranca, memoizacija, rastojanje-izmene
---
## Ideja

[Dinamičko programiranje](pojam:dinamicko-programiranje) često popunjava tabelu red po red, a novi red gleda samo red iznad. Svi stariji redovi su tada višak. Umesto m redova dovoljan je jedan: pre upisa u njemu stoje stari brojevi, a posle upisa novi.

Primer je broj puteva kroz tabelu, gde je svako polje zbir gornjeg i levog. Prelazak sa drugog na treći red izgleda ovako:

```niz
red 1, gotov       | 1 2 3 4
upis na mesto 1    | 1 [3] ~3 ~4
upis na mesto 2    | 1 (3) [6] ~4
upis na mesto 3    | 1 3 (6) [10]
```

Levo od mesta upisa je već red 2, a desno još uvek red 1. Baš to i treba: levi sused mora da bude nov, a gornji star.

```rust
fn paths(rows: usize, cols: usize) -> u64 {
    let mut ways = vec![1; cols];
    for _ in 1..rows {
        for c in 1..cols {
            // ways[c] je još "gore", ways[c - 1] je već "levo"
            ways[c] += ways[c - 1];
        }
    }
    ways[cols - 1]
}

assert_eq!(paths(3, 7), 28);
assert_eq!(paths(1, 5), 1);
```

Isto rešenje korak po korak: [Unique Paths](problem:0062#jedan_red).

## Pitanje pre upisa

Za svako polje treba znati tri moguća izvora i da li je u trenutku čitanja u redu stara ili nova vrednost, kad se ide **sleva nadesno**:

| Potrebno polje | Gde je | Dostupno |
|---|---|---|
| gore, (r − 1, c) | `row[c]` pre upisa | da |
| levo, (r, c − 1) | `row[c - 1]` | da, već novo |
| gore levo, (r − 1, c − 1) | pregaženo | samo ako se sačuva |
| gore desno, (r − 1, c + 1) | `row[c + 1]` | da, još staro |

## Dijagonala

Polje gore levo se gubi jedan korak pre nego što zatreba. Rešenje je jedna pomoćna promenljiva. Primer je dužina najdužeg zajedničkog podniza dva teksta:

```rust
fn common(a: &[u8], b: &[u8]) -> usize {
    let mut row = vec![0; b.len() + 1];
    for &x in a {
        let mut corner = 0; // gore levo, iz prethodnog reda
        for (c, &y) in b.iter().enumerate() {
            let above = row[c + 1]; // sačuvaj pre nego što se pregazi
            row[c + 1] = if x == y { corner + 1 } else { above.max(row[c]) };
            corner = above; // za sledeću kolonu je ovo gore levo
        }
    }
    row[b.len()]
}

assert_eq!(common(b"abcde", b"ace"), 3);
assert_eq!(common(b"abc", b"xyz"), 0);
```

Isti postupak, sa sva tri suseda, koristi [Edit Distance](problem:0072#jedan_red). Koristi ga i [Maximal Square](problem:0221#jedan-red), gde se uz niz na slici vidi i sačuvani ugao.

Druga mogućnost su dva reda, stari i nov, koji se posle svakog reda zamene pomoću [mem::swap](pojam:mem-swap). Troši dvaput više, ali nema šta da se pobrka.

## Smer obilaska

Ako novo polje sme da koristi samo stari red, a čita i mesta levo od sebe, ide se **zdesna nalevo**. Tada je sve levo još netaknuto. Najpoznatiji primer je [problem ranca](pojam:problem-ranca): smer odlučuje da li se predmet sme uzeti jednom ili više puta.

```rust
/// Koliko zbirova do `most` može da se sastavi od datih brojeva.
fn reachable(numbers: &[usize], most: usize, once: bool) -> usize {
    let mut can = vec![false; most + 1];
    can[0] = true;
    for &x in numbers {
        if once {
            for s in (x..=most).rev() {
                can[s] |= can[s - x]; // levo je još bez ovog broja
            }
        } else {
            for s in x..=most {
                can[s] |= can[s - x]; // levo ga je možda već uzelo
            }
        }
    }
    can.iter().filter(|&&yes| yes).count()
}

assert_eq!(reachable(&[3], 9, true), 2); // 0 i 3
assert_eq!(reachable(&[3], 9, false), 4); // 0, 3, 6 i 9
```

Pogrešan smer ne prijavljuje grešku, samo reši drugi zadatak. Najmanji primer je jedan red Paskalovog trougla, gde je svaki broj zbir gornjeg i gornjeg levog: [Pascal's Triangle II](problem:0119#jedan_red) pokazuje i šta ispadne kad se krene sa pogrešne strane. U zadatku [Distinct Subsequences](problem:0115#jedan_red) bi sleva nadesno jedno slovo poslužilo kao dva.

Smer po redovima je druga odluka. Kod [trougla](problem:0120#odozdo) se ide od dna ka vrhu, jer tada svako polje ima oba suseda, pa izuzeci na ivicama nestanu.

## Zamišljen red i kolona

Prvi red nema šta da čita iznad sebe. Umesto posebne petlje, red se na početku popuni vrednostima „iznad tabele“. Za prebrojavanje su to nule sa jednom jedinicom iznad starta, kao u zadatku [Unique Paths II](problem:0063#jedan_red), a za minimum beskonačno sa jednom nulom, kao u [Minimum Path Sum](problem:0064#jedan_red).

## Kad se ne pamte brojevi nego veze

Isti potez radi i van dinamičkog programiranja: ako sledeći red zavisi samo od prethodnog, ostali se zaboravljaju. U zadatku [Number of Islands](problem:0200#dva-reda) se za gornji red ne pamti nikakva cena, nego koja su njegova polja već povezana. To je sve što o pročitanom delu mreže treba znati.

## Šta se gubi

Red zna samo **vrednost** odgovora. Ako treba i rešenje, na primer sam najjeftiniji put, potrebna je cela tabela, ili bar za svako polje oznaka odakle se došlo. U zadatku 64 se razlika vidi na delu: [tabela u ulazu](problem:0064#u_mestu) na kraju pokazuje put, a jedan red ne može.

## Koliko se dobija

Memorija pada sa O(m · n) na O(n), i može na O(min(m, n)) ako tabela sme da se položi na stranu. Za dva teksta od po 10.000 slova to je razlika između 400 MB i 40 KB.

Vreme ostaje istog reda. U merenju je ipak često manje, jer se stalno čitaju i pišu isti bajtovi, koji su već u kešu procesora.

## Na šta paziti

- Prvo napiši ispravnu verziju sa celom tabelom, pa tek onda izbaci redove. Greška u redosledu se lakše nađe kad postoji sa čime da se uporedi.
- Vrednosti koje važe samo za jedan red, kao levi sused prve kolone, moraju da se postave na početku **svakog** reda.
- Ako polje zavisi od dva prethodna reda, trebaju dva reda, a ne jedan.
