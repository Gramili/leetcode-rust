---
title: Weighted Union-Find
serbian: Union-Find sa težinama
summary: Uz vezu ka roditelju stoji i broj, pa se osim „jesu li u istoj grupi“ zna i koliko se dva elementa razlikuju.
related: disjunktni-skupovi, graf, pretraga-u-dubinu, prefiksni-zbirovi, f64, hashmap
---
## Čemu služi

Običan [Union-Find](pojam:disjunktni-skupovi) odgovara samo sa da ili ne: dva elementa su u istoj grupi ili nisu. Često vest koja spaja dve grupe nosi i broj:

- jedan dolar je 0,9 evra;
- B je 40 metara severno od A;
- drugi snimak je počeo 3 sekunde posle prvog.

Iz takvih vesti treba izračunati odnos bilo koja dva elementa koja su **posredno** povezana, i prepoznati vest koja se sa ranijima ne slaže.

## Kako radi

Svaki element pamti roditelja i svoj odnos **prema roditelju**. Odnos prema korenu se dobija spajanjem brojeva na putu do njega: razlike se sabiraju, a količnici množe.

```niz
roditelj: koren je 0 | {0} 0 1 1
razlika prema roditelju | {0} 5 2 -1
razlika prema korenu | {0} 5 7 4
```

Dva elementa iste grupe se onda porede preko korena. Ako je prvi za 7 iznad korena, a drugi za 4, prvi je za 3 iznad drugog. Gde je sam koren, ne mora da se zna, jer se u razlici izgubi.

## Tri mesta gde se broj menja

Dobar deo koda je isti kao bez brojeva. Pažnju traže tri mesta.

**Traženje korena** usput sabira odnose. Kad se element preveže sa oca na dedu, njegov broj postaje zbir dva koraka koja je preskočio.

**Spajanje** dobija odnos dva elementa, a upisuje odnos dva **korena**. Neka vest kaže a − b = d. Traženje je dalo a − A i b − B, gde su A i B koreni. Pošto je A = a − (a − A), a isto važi i za B, dobija se `A - B = d + (b - B) - (a - A)`.

**Vest unutar iste grupe** ne spaja ništa, ali može da se proveri: odnos se već zna, pa se nova vest ili slaže ili protivreči ranijima.

```rust
struct Offsets {
    /// Roditelj, i element - roditelj. Koren: (on sam, 0).
    link: Vec<(usize, i64)>,
    size: Vec<usize>,
}

impl Offsets {
    fn new(n: usize) -> Self {
        Offsets { link: (0..n).map(|x| (x, 0)).collect(), size: vec![1; n] }
    }
    /// Koren i x - koren.
    fn find(&mut self, mut x: usize) -> (usize, i64) {
        let mut sum = 0;
        while self.link[x].0 != x {
            let (up, to_up) = self.link[x];
            let (above, up_to_above) = self.link[up];
            self.link[x] = (above, to_up + up_to_above); // na dedu
            sum += self.link[x].1;
            x = above;
        }
        (x, sum)
    }
    /// Vest: a - b = d. Vraća false ako protivreči ranijima.
    fn relate(&mut self, a: usize, b: usize, d: i64) -> bool {
        let ((ra, wa), (rb, wb)) = (self.find(a), self.find(b));
        if ra == rb {
            return wa - wb == d;
        }
        let between = d + wb - wa; // ra - rb
        if self.size[ra] <= self.size[rb] {
            self.link[ra] = (rb, between);
            self.size[rb] += self.size[ra];
        } else {
            self.link[rb] = (ra, -between);
            self.size[ra] += self.size[rb];
        }
        true
    }
    /// a - b, ako se zna.
    fn difference(&mut self, a: usize, b: usize) -> Option<i64> {
        let ((ra, wa), (rb, wb)) = (self.find(a), self.find(b));
        (ra == rb).then_some(wa - wb)
    }
}

let mut g = Offsets::new(5);
assert!(g.relate(1, 0, 5)); // 1 je za 5 iznad 0
assert!(g.relate(2, 1, 2));
assert!(g.relate(1, 3, 1)); // 3 je za 1 ispod 1
assert_eq!(g.difference(2, 3), Some(3));
assert_eq!(g.difference(3, 0), Some(4));
assert_eq!(g.difference(4, 0), None); // o 4 se ne zna ništa
assert!(g.relate(2, 0, 7)); // slaže se
assert!(!g.relate(2, 0, 8)); // protivreči
```

## Koji odnosi mogu

Sabiranje nije obavezno. Dovoljno je da odnosi mogu da se nadovežu (od a do b, pa od b do c), da red nadovezivanja zagrada ne menja rezultat, i da svaki može da se okrene.

| Odnos | Nadovezivanje | Okrenut | Koren |
|---|---|---|---|
| razlika | sabiranje | suprotan znak | 0 |
| količnik | množenje | 1 / x | 1 |
| ista ili suprotna strana | XOR | isti | 0 |
| ostatak pri deljenju sa m | sabiranje po modulu m | m − x | 0 |

Treći red je čest u zadacima o dva tabora: „ova dvojica su protivnici“ je odnos 1, a „na istoj su strani“ 0. Protivrečnost znači da podela na dva tabora ne postoji.

**Najmanje, najveće i najkraće ne mogu**: od najkraćeg puta ne može da se oduzme deo, pa ne postoji okrenut odnos. Za to služe drugi postupci, na primer [Dijkstra](pojam:dajkstrin-algoritam).

## Na delu

U zadatku [Evaluate Division](problem:0399#tezine) su odnosi količnici: `a/b = 2`, `b/c = 3`, a pita se za `a/c`. Tu se vidi i formula za spajanje sa množenjem i zašto poslednje cifre zavise od redosleda. Pored nje je i [jedan obilazak unapred](problem:0399#jedinica), koji radi isto kad su sve vesti poznate pre prvog pitanja.

## Naziv

Reč *weighted* se u starijim knjigama koristi i za nešto sasvim drugo: *weighted quick-union* je običan Union-Find u kom se manja grupa kači pod veću. Tamo je „težina“ broj elemenata grupe. Ovde je težina broj na vezi. Ko traži ovu strukturu, naći će je i pod nazivom *union-find with potentials* ili *with offsets*.

## Zamke

- **Okrenut odnos.** Najčešća greška je formula za A − B sa zamenjenim znakom. Zato u kodu uz svaki broj treba da piše čega je odnos: „element minus roditelj“, a ne samo „razlika“. Test u kom se spajaju dve grupe od po tri elementa preko njihovih sredina je otkrije, a test sa pojedinačnim elementima ne.
- **Broj i roditelj se menjaju zajedno.** Kad se put skrati a broj ostane stari, rezultat je pogrešan tek kod dužih puteva.
- **Zaokruživanje.** Sa [f64](pojam:f64) se nova vest ne poredi tačno, nego uz dozvoljenu malu razliku. Sa celim brojevima se poredi tačno, ali tada pazi na prekoračenje.
- **Nepoznat element** nije isto što i element bez veza. Ako o njemu nije bilo nijedne vesti, pitanje o njemu ne treba tiho da ga doda.
- **Vesti se ne brišu.** Kao i običan Union-Find, ova struktura ne ume da zaboravi vezu.

## Složenost

Ista kao bez brojeva: memorija O(n), a svaka vest i svako pitanje O(α(n)), uz pretpostavku da se dva odnosa nadovezuju za stalno vreme.
