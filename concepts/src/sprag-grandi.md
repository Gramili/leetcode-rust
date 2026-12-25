---
title: Sprague-Grundy theorem
serbian: Teorema Sprag-Grandi
summary: Svako stanje igre u kojoj oba igrača imaju iste poteze vredi koliko i jedna gomila kamenčića. Nezavisni delovi se zato spajaju običnim XOR-om.
related: teorija-igara, xor, memoizacija, dinamicko-programiranje, kanonski-oblik, simetrija, trailing-zeros-i-count-ones
---
## Koji problem rešava

Igra se raspala na nekoliko delova koji ne utiču jedan na drugi. Igrač na svakom potezu izabere deo i u njemu odigra. Za svaki deo se zna da li ga dobija onaj ko je na potezu. Da li se zna i za sve zajedno?

Ne zna se. U zadatku [Flip Game II](problem:0294#zadatak) deo `++++` sam dobija prvi igrač, a `++++-++++` gubi. Istovremeno `++++-+++` dobija, iako su i tu oba dela pobede. „Pobeda“ je premalo podataka.

Teorema kaže šta je dovoljno: **jedan ceo broj po delu**.

## Nim, igra na koju se sve svodi

U igri Nim postoji više gomila. Na potezu se izabere jedna gomila i iz nje uzme koliko god se hoće, bar jedan kamenčić. Ko uzme poslednji, pobeđuje.

Ko je na potezu gubi tačno kad je [XOR](pojam:xor) veličina svih gomila **nula**.

```niz
gomile 3 5 6    | 3 5 6 -> {0}
posle poteza    | 3 [1] 6 -> (4)
odgovor         | 3 1 [2] -> {0}
```

Razlog su dve činjenice:

- **Iz nule se ne može u nulu.** Potez promeni jednu gomilu, a time i XOR.
- **Iz svega drugog može.** Neka je XOR jednak x. Neka gomila g ima upaljen najviši bit broja x. Tada je g xor x manje od g, pa se gomila smanji baš na toliko. Ukupan XOR postane nula.

```rust
/// Koju gomilu i na koliko smanjiti; None ako je stanje izgubljeno.
fn nim_move(piles: &[u32]) -> Option<(usize, u32)> {
    let all = piles.iter().fold(0, |x, p| x ^ p);
    (0..piles.len())
        .map(|i| (i, piles[i] ^ all))
        .find(|&(i, target)| target < piles[i])
}

assert_eq!(nim_move(&[3, 5, 6]), None);
assert_eq!(nim_move(&[3, 1, 6]), Some((2, 2)));
```

## Broj igre

Broj stanja, ili Grundy broj, dobija se iz brojeva svih stanja do kojih vodi jedan potez. To je **najmanji broj od 0 naviše koji među njima nedostaje**, na engleskom *mex* (minimum excluded).

```niz
potezi vode na    | 0 1 3 -> [2]
potezi vode na    | 1 2 -> [0]
nema poteza       | _ -> [0]
```

Zašto baš najmanji koji nedostaje? Neka je to g. Tada do svakog manjeg broja, od 0 do g − 1, postoji potez. To je tačno ono što može gomila od g kamenčića. Do samog g ne postoji.

Može da postoji i potez ka **većem** broju, a gomila to nema. Takav potez ne menja ishod: iz većeg broja protivnik može da se vrati tačno na g, i kao da se ništa nije desilo.

Nula znači isto što i ranije: ko je na potezu gubi.

## Teorema

1. Stanje sa brojem g se u svakom zbiru igara ponaša kao gomila od g kamenčića.
2. Broj zbira nezavisnih igara je XOR njihovih brojeva.

Dva jednaka dela daju nulu, i to je poznata strategija ponavljanja poteza. XOR je pokriva, ali rešava i nejednake delove.

## Kod

Uzmi igru iz zadatka: iz reda od n pluseva uzimaju se dva susedna. Potez ostavi `left` pluseva sa jedne strane i ostatak sa druge, dakle **dve** nove igre. Njihov zajednički broj je XOR.

```rust
fn numbers(limit: usize) -> Vec<u32> {
    let mut grundy = vec![0; limit + 1];
    for n in 2..=limit {
        let mut reachable = 0_u64; // bit v: postoji potez do broja v
        for left in 0..=n - 2 {
            reachable |= 1 << (grundy[left] ^ grundy[n - 2 - left]);
        }
        grundy[n] = reachable.trailing_ones(); // prvi koji nedostaje
    }
    grundy
}

let g = numbers(60);
assert_eq!(g[..12], [0, 0, 1, 1, 2, 0, 3, 1, 1, 0, 3, 3]);
assert_eq!(g[4] ^ g[4], 0); // ++++-++++ gubi
assert_ne!(g[4] ^ g[3], 0); // ++++-+++ pobeđuje
```

Skup dostupnih brojeva je ovde jedan broj od 64 bita. Upaljeni bitovi od najnižeg naviše su prisutni brojevi, a [`trailing_ones`](pojam:trailing-zeros-i-count-ones) kaže gde je prva rupa. To radi samo dok su svi brojevi manji od 64. Inače služi `Vec<bool>` ili skup.

Korak po korak se isti račun vidi u sceni [Sprag-Grandi](problem:0294#sprag_grandi).

## Od broja do poteza

Zadatak obično traži samo da ili ne. Kad treba i potez, probaju se svi, i uzme se onaj posle kog je ukupan XOR nula. Po teoremi takav postoji uvek kad početni XOR nije nula.

## Igra sa jednom gomilom

Kad se sa gomile uzima od 1 do k kamenčića, broj igre je n mod (k + 1):

```rust
fn numbers(limit: usize, most: usize) -> Vec<usize> {
    let mut grundy: Vec<usize> = Vec::new();
    for n in 0..=limit {
        let next = &grundy[n.saturating_sub(most)..];
        let mex = (0..).find(|v| !next.contains(v)).unwrap();
        grundy.push(mex);
    }
    grundy
}

let g = numbers(100, 3);
assert!((0..=100).all(|n| g[n] == n % 4));
```

Zato zadatak [Nim Game](problem:0292#ostatak) ima tako kratko rešenje. Kad bi gomila bilo više, odgovor bi bio XOR ostataka, a ne ostatak zbira:

```rust
// tri gomile, sa svake sme 1, 2 ili 3
let piles = [5_u32, 6, 7];
let number = piles.iter().fold(0, |x, p| x ^ (p % 4));
assert_eq!(number, 0); // 1 xor 2 xor 3: prvi gubi
assert_ne!(piles.iter().sum::<u32>() % 4, 0); // zbir bi rekao suprotno
```

## Kada važi

Sva četiri uslova su potrebna:

- **Oba igrača imaju iste poteze** iz istog stanja. Takva igra se zove nepristrasna. Šah i dama to nisu, jer svako pomera svoje figure.
- **Gubi onaj ko nema potez.** Kad ko odigra poslednji potez gubi, XOR pravilo ne važi u opštem slučaju.
- **Igra se sigurno završava**, bez vraćanja u isto stanje.
- **Delovi su zaista nezavisni**, i jedan potez dira samo jedan od njih.

## Kada nije potrebna

Ako se igra nikad ne deli na delove, dovoljna je obična podela na pobede i poraze, opisana na stranici [Game theory](pojam:teorija-igara). Brojevi tada daju isti odgovor, uz više posla.

## Zamke

- **Mex nije najveći plus jedan.** Za 0, 1, 3 je 2, a ne 4.
- **Mex nije broj poteza.** Red od pet pluseva ima četiri poteza, a broj igre je 0.
- **Sabiranje umesto XOR-a.** Delovi sa brojevima 1 i 1 daju 0, a ne 2.
- **Potez koji deli igru.** Njegov broj je XOR nastalih delova. Upisuje se taj jedan broj, a ne svaki deo posebno.
- **Pogađanje obrasca.** Brojevi za igru iz zadatka se od dužine 53 ponavljaju na svaka 34 mesta, ali pre toga ima izuzetaka. Iz prvih četrdeset bi se zaključilo pogrešno.

## Složenost

Broj stanja **jednog dela** puta broj poteza. Za red od n pluseva je to O(n²). Bez teoreme bi stanje bio spisak svih delova odjednom, a takvih je za 60 pluseva skoro milion; razlika je izmerena u [poređenju](problem:0294#poredjenje).
