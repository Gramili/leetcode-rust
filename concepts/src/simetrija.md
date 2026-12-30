---
title: Symmetry
serbian: Simetrija
summary: Kad su dva slučaja isti do na okretanje ili zamenu, dovoljno je rešiti jedan, a drugi prepisati ili prebrojati.
related: odsecanje, n-dama, kanonski-oblik, palindrom, gruba-sila, dva-pokazivaca, kombinacije
---
## Ideja

Pretraga često obilazi iste stvari više puta, samo drugačije okrenute. Levo i desno zamene mesta, dva jednaka igrača zamene uloge, ili se tabla okrene. Ako promena ne utiče na pravila, oba slučaja imaju isti ishod. Dovoljno je rešiti jedan.

Dobitak je ceo množilac: dva puta manje posla kod ogledala, osam puta kod svih okretanja kvadrata, k! puta kod k stvari koje se ne razlikuju.

## Šta mora da važi

Promena sme da se koristi ako ispunjava dva uslova:

1. **Čuva pravila.** Ispravno rešenje posle promene ostaje ispravno, a neispravno neispravno.
2. **Može da se vrati nazad.** Ogledalo primenjeno dvaput daje početak, pa se ništa ne gubi.

Tada se sve mogućnosti dele u grupe u kojima se članovi pretvaraju jedan u drugi. Iz svake grupe se obradi jedan predstavnik.

## Primer: ogledalo table

U zadatku [N-Queens](problem:0051#ogledalo) dama u koloni c se u ogledalu vidi u koloni n − 1 − c. Ko se gledao pre, gleda se i posle. Zato svaka ispravna tabla ima par:

```niz
tabla    | (1) 3 0 2
ogledalo | (2) 0 3 1
```

Od dva člana para tačno jedan ima prvu damu u levoj polovini. Ako se prva dama pusti samo tamo, iz svakog para se nađe jedan:

```rust
/// Broj rasporeda; `cols` su kolone koje sme da uzme prva dama.
fn count(n: usize, first: std::ops::Range<usize>, queens: &mut Vec<usize>) -> u32 {
    let row = queens.len();
    if row == n {
        return 1;
    }
    let cols = if row == 0 { first.clone() } else { 0..n };
    let mut total = 0;
    for col in cols {
        let mut above = queens.iter().enumerate();
        if above.all(|(r, &c)| c != col && c.abs_diff(col) != row - r) {
            queens.push(col);
            total += count(n, first.clone(), queens);
            queens.pop();
        }
    }
    total
}

let all = count(8, 0..8, &mut vec![]);
let left = count(8, 0..4, &mut vec![]);
assert_eq!((all, left), (92, 46));
```

## Slučaj koji je sam sebi par

Ovo je mesto na kom se najčešće pogreši. Ako neko rešenje promena ostavi **istim**, ono nema para. Udvostručavanje bi ga brojalo dvaput.

Kod dama se to desi samo za n = 1. Kod neparnog n je dodatna briga srednja kolona: prva dama u njoj ostaje i u ogledalu, pa se par prepoznaje tek po drugom redu. Zato rešenje [zadatka 52](problem:0052#ogledalo) ima dva poziva.

Opšte pravilo glasi: ako su nađena P para i S rešenja koja su sama sebi par, ukupno ih ima 2 · P + S. Pre množenja treba pokazati da je S nula, ili ga posebno izbrojati. Primer gde S nije nula su zapisi koji se čitaju isto u oba smera:

```rust
/// Svi nizovi od `len` nula i jedinica, gde su niz i njegov obrnuti isto.
fn reversal_groups(len: u32) -> (u32, u32) {
    let flip = |x: u32| x.reverse_bits() >> (32 - len);
    let same = (0..1 << len).filter(|&x| flip(x) == x).count() as u32;
    let groups = (0..1 << len).filter(|&x| x <= flip(x)).count() as u32;
    (same, groups)
}

// 16 nizova dužine 4. Četiri su palindromi, a ostalih 12 čini 6 parova.
assert_eq!(reversal_groups(4), (4, 10));
```

Uslov `x <= flip(x)` bira manji od dva člana para, a one koji su sami sebi par uzima jednom. To je najčešći način da se izabere predstavnik bez posebnog slučaja.

Ponekad poseban slučaj može i da se prećuti. U zadatku [Pascal's Triangle II](problem:0119#pola_reda) se svaki broj upisuje na mesto j i na mesto k − j. Srednje mesto parnog reda je samo sebi par, pa se u njega dvaput upiše isti broj. Upis to podnosi, a brojanje ne bi.

## Predstavnik grupe

Dva su načina da se iz svake grupe uzme samo jedan član:

- **Ograniči izbor unapred.** Prva dama samo levo, ili drugi broj uvek veći od prvog. Ostali članovi se nikad i ne naprave, pa je ušteda puna.
- **Napravi sve, pa zadrži najmanji.** Za svaki se izračuna oblik koji je isti za celu grupu, a to je [kanonski oblik](pojam:kanonski-oblik). Radi za bilo koju simetriju, ali štedi samo posao posle pretrage.

Prvi način je brži, a drugi se teže pogreši.

## Simetrija koja se i ne primećuje

Najčešći oblik je uslov `i < j`. Par (a, b) i par (b, a) su isti, pa unutrašnja petlja kreće od `i + 1`, a ne od nule:

```rust
let nums = [4, 1, 3, 2];
let mut pairs = 0;
for i in 0..nums.len() {
    for j in i + 1..nums.len() {
        if nums[i] + nums[j] == 5 {
            pairs += 1; // svaki par jednom, a ne dvaput
        }
    }
}
assert_eq!(pairs, 2);
```

Pre izostavljanja druge polovine proveri da ona ne sadrži ništa svoje. U zadatku [Valid Word Square](problem:0422#par_jednom) se poredi samo gornja polovina tabele, a slovo koje postoji samo u donjoj ostalo bi neprimećeno. Zato se prvo prebroji da li obe imaju isti broj slova.

Isto rade i [kombinacije](pojam:kombinacije): redosled izabranih nije bitan, pa se bira samo unapred i tako se od k! istih izbora napravi jedan.

U zadatku [Elimination Game](problem:0390#ogledalo) ogledalo menja smer: brisanje koje kreće zdesna je brisanje sleva, viđeno sa drugog kraja. Zato je umesto dve jednačine, po jedne za svaki smer, dovoljna jedna.

## Kada ne pomaže

- **Pravila nisu ista na obe strane.** Ako su neka polja zabranjena ili imaju cenu, ogledalo menja ishod. Tada simetrije nema, koliko god tabla izgledala pravilno.
- **Traže se svi rezultati, a njihov zapis je najveći deo posla.** Prepisani član ipak mora da se napiše. U zadatku [N-Queens](problem:0051#poredjenje) je dobitak zato manji od dva puta.
- **Broj simetrija je mali, a kod postane dug.** Dva puta brže retko menja odluku. Vredi kad je dodatak nekoliko redova.

## Zamke

- **Zaboravljen srednji član**, kao kod neparnog n. Greška se vidi tek na nekim ulazima, pa vredi uporediti sa grubom silom za sve male veličine.
- **Dve simetrije odjednom.** Ogledalo levo-desno i gore-dole zajedno daju grupe od četiri, ali neke imaju samo dva člana. Množenje sa četiri tada nije tačno.

## Složenost

Red veličine se ne menja: n! / 2 je i dalje O(n!). Menja se samo množilac. Zato simetrija dolazi na kraju, kad je osnovni postupak već dobar.
