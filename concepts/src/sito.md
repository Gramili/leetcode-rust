---
title: Sieve
serbian: Sito
summary: Umesto da se svaki broj ispituje, redom se precrtavaju umnošci prostih brojeva. Ono što ostane neprecrtano je prosto.
related: gruba-sila, step-by, direktno-adresiranje, matematika, najveci-zajednicki-delilac, fill, vec, probno-deljenje
---
## Čemu služi

Kad treba znati da li je **jedan** broj prost, isprobaju se delioci do njegovog korena. Kad treba znati za **sve** brojeve do neke granice, to je loš put: svaki broj se ispituje ispočetka, a o njegovim susedima se već mnogo zna.

Sito okreće pitanje. Umesto „šta deli ovaj broj“, pita „koje sve brojeve deli ovaj prost“. Na to pitanje se odgovara bez ijednog deljenja, samo skakanjem za isti korak.

Postupak je star preko dve hiljade godina i zove se Eratostenovo sito.

## Kako radi

Na početku nijedan broj nije precrtan. Ide se od 2 naviše. Ako broj p nije precrtan, prost je, i precrtaju se svi njegovi umnošci od p · p nadalje. Ako jeste, preskače se.

```niz
početak | 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16
p = 2   | {2} 3 [4] 5 [6] 7 [8] 9 [10] 11 [12] 13 [14] 15 [16]
p = 3   | 2 {3} ~4 5 ~6 7 ~8 [9] ~10 11 [12] 13 ~14 [15] ~16
ostalo  | {2} {3} ~4 {5} ~6 {7} ~8 ~9 ~10 {11} ~12 {13} ~14 ~15 ~16
```

Broj 4 je precrtan, pa se preskače. Za p = 5 bi se krenulo od 25, a to je već van opsega.

```rust
/// Tabela za brojeve od 0 do n - 1: da li je broj prost.
fn sieve(n: usize) -> Vec<bool> {
    let mut prime = vec![true; n];
    // 0 i 1 nisu prosti; za n ispod 2 ta mesta ne postoje
    for small in prime.iter_mut().take(2) {
        *small = false;
    }
    let mut p = 2;
    while p * p < n {
        if prime[p] {
            for multiple in (p * p..n).step_by(p) {
                prime[multiple] = false;
            }
        }
        p += 1;
    }
    prime
}

let prime = sieve(17);
let found: Vec<usize> = (0..17).filter(|&m| prime[m]).collect();
assert_eq!(found, [2, 3, 5, 7, 11, 13]);
assert_eq!(sieve(1), [false]);
assert!(sieve(0).is_empty());
```

Na delu, sa precrtavanjem korak po korak: [Count Primes](problem:0204#sito).

## Zašto je tačno

Treba pokazati dve stvari.

**Prost broj se ne precrta nikad.** Precrtava se samo p · q, gde je q bar 2, a takav broj je složen.

**Svaki složen broj se precrta, i to na vreme.** Neka je m složen, a p njegov najmanji činilac veći od 1. Tada je p prost, jer bi inače i sam imao manji činilac. Zato p u svom trenutku nije precrtan, i njegovi umnošci se precrtavaju. Pošto je m = p · q i q nije manje od p, važi p · p ≤ m, pa je i m među njima.

Iz drugog dela sledi i zašto petlja sme da stane: kad je p · p ≥ n, složenog broja sa najmanjim činiocem p ispod n nema.

## Zašto se kreće od p · p

Umnošci 2p, 3p, …, (p − 1)p imaju činilac manji od p. Svaki od njih je precrtan ranije. Za p = 7 je prvi nov broj 49, a 14, 21, 28, 35 i 42 su već otišli.

Ko krene od 2p, dobije isti odgovor uz više upisa. Ko krene od p, precrta i sam prost broj.

## Složenost

Za svaki prost p ima oko n / p upisa. Ukupno je to n puta zbir recipročnih vrednosti prostih brojeva do korena, a taj zbir raste kao log log n, izuzetno sporo. Za n = 5.000.000 je oko 2,3.

- **Vreme: O(n log log n)**, u praksi nekoliko upisa po broju.
- **Memorija: O(n)**, jedan bajt po broju, ili jedan bit.

## Samo neparni brojevi

Jedini paran prost broj je 2. Ako se parni izostave, niz je upola kraći, a nestane i petlja za p = 2, u kojoj je najviše upisa. Mesto i tada znači broj 2i + 1, a broj m stoji na mestu m / 2.

```rust
/// Koliko ima prostih brojeva manjih od n.
fn count_primes(n: usize) -> usize {
    if n < 3 {
        return 0;
    }
    let mut crossed = vec![false; n / 2];
    let mut p = 3;
    while p * p < n {
        if !crossed[p / 2] {
            // skok za p mesta je skok za 2p brojeva: opet neparan
            for slot in crossed[p * p / 2..].iter_mut().step_by(p) {
                *slot = true;
            }
        }
        p += 2;
    }
    // broj 1 na mestu 0 se broji umesto broja 2, koji nema mesto
    crossed.iter().filter(|&&gone| !gone).count()
}

assert_eq!(count_primes(10), 4);
assert_eq!(count_primes(53), 15); // 53 je prost, ali nije ispod 53
assert_eq!(count_primes(100), 25);
assert_eq!(count_primes(2), 0);
```

## Po blokovima

Kad niz ne staje u brzu memoriju procesora, svaki prolaz ga ponovo dovlači. Isti posao se zato uradi deo po deo: prvo se preseje jedan blok do kraja, za sve proste brojeve, pa tek onda sledeći. Za svaki prost broj se pamti samo dokle je stigao.

Potrebni su jedino prosti brojevi do korena iz granice. Memorije tako treba **O(√n)** i jedan blok, a ne O(n).

```rust
/// Prosti brojevi od `low` do `high` (bez `high`), za low bar 2.
fn primes_between(low: usize, high: usize) -> Vec<usize> {
    let mut crossed = vec![false; high.saturating_sub(low)];
    let mut p = 2;
    while p * p < high {
        // prvi umnožak u bloku, ali ne manji od p · p
        let first = low.div_ceil(p).max(p) * p;
        for multiple in (first..high).step_by(p) {
            crossed[multiple - low] = true;
        }
        p += 1;
    }
    (low..high).filter(|&m| !crossed[m - low]).collect()
}

assert_eq!(primes_between(90, 110), [97, 101, 103, 107, 109]);
assert_eq!(primes_between(2, 12), [2, 3, 5, 7, 11]);
// daleko od nule, a bez niza od milijardu mesta
let far = primes_between(1_000_000_000, 1_000_000_010);
assert_eq!(far, [1_000_000_007, 1_000_000_009]);
```

Radi kratkoće ovde p prolazi kroz sve brojeve do korena, i složene. Njihovi umnošci su ionako precrtani, pa je odgovor isti, uz suvišan posao. U pravom programu se prvo prosejaju prosti do korena.

Izmereno u zadatku [204](problem:0204#blokovi): na najvećem ulazu, gde niz neparnih ima 2,5 MB, blokovi od 32 KB su osetno brži od običnog sita, a na malim ulazima razlike nema ili su malo sporiji.

## Najmanji činilac svakog broja

U niz se može upisati više od „precrtan“: broj koji ga je precrtao. Ako se upisuje samo prvi put, to je **najmanji činilac**. Tada se svaki broj do granice rastavlja na činioce sa nekoliko čitanja, bez probanja delilaca.

```rust
fn least_factors(n: usize) -> Vec<usize> {
    let mut least: Vec<usize> = (0..n).collect(); // prost je svoj činilac
    let mut p = 2;
    while p * p < n {
        if least[p] == p {
            for multiple in (p * p..n).step_by(p) {
                if least[multiple] == multiple {
                    least[multiple] = p;
                }
            }
        }
        p += 1;
    }
    least
}

fn factors(mut m: usize, least: &[usize]) -> Vec<usize> {
    let mut out = Vec::new();
    while m > 1 {
        out.push(least[m]);
        m /= least[m];
    }
    out
}

let least = least_factors(1000);
assert_eq!(factors(360, &least), [2, 2, 2, 3, 3, 5]);
assert_eq!(factors(997, &least), [997]);
```

## Linearno sito

Obično sito precrta 45 dvaput, jer je umnožak i broja 3 i broja 5. Linearno sito dozvoljava da broj precrta samo njegov najmanji činilac. Svaki broj i precrta i · p za proste p redom, i stane čim p podeli i. Složenost je tada O(n).

Korak po korak je u [istom zadatku](problem:0204#linearno). Tamo je i izmereno da je u Rustu na svim veličinama do 5.000.000 **sporije** od običnog sita: upisa je manje, ali svaki traži i deljenje, i skače po memoriji. Vredi kad se usput beleže najmanji činioci, a ne radi same brzine.

## Druge upotrebe

Isti obrazac, „za svako p obiđi umnoške“, radi i kad se ne traže prosti brojevi. Broj delilaca svakog broja do n dobija se tako što svaki d doda jedan svim svojim umnošcima:

```rust
fn divisor_counts(n: usize) -> Vec<u32> {
    let mut count = vec![0; n];
    for d in 1..n {
        for multiple in (d..n).step_by(d) {
            count[multiple] += 1;
        }
    }
    count
}

let count = divisor_counts(13);
assert_eq!(count[12], 6); // 1, 2, 3, 4, 6, 12
assert_eq!(count[7], 2); // prost
```

Ovde se umnošci obilaze za svaki broj, a ne samo za proste, pa je posla n/1 + n/2 + n/3 + …, što je O(n log n).

## Kada ne pomaže

- **Jedan broj.** [Probno deljenje](pojam:probno-deljenje) do korena traži √n koraka i nimalo memorije, a sito n. Za brojeve od dvadeset cifara ni to nije dovoljno, i koriste se posebni testovi prostosti iz biblioteka.
- **Granica nije poznata unapred.** Sito mora da zna dokle ide. Može da se produžava blok po blok, ili da se granica udvostruči i sve uradi ponovo.
- **Traži se „k-ti prost broj“.** Prvo treba proceniti granicu ispod koje ih ima bar k.

## Zamke

- **Da li se granica broji.** „Manji od n“ i „do n“ se razlikuju baš kad je n prost. Niz za „do n“ ima n + 1 mesto.
- **Mali n.** Za n = 0 i n = 1 mesta 0 i 1 ne postoje, pa upis `prime[1] = false` prekida program.
- **Uslov `p * p < n`.** Za niz dužine n+1 uslov je `p * p <= n`. Sa pogrešnim znakom kvadrat prostog broja, kao 49, ostane neprecrtan.
- **Prekoračenje.** `p * p` u tipu `i32` izlazi iz opsega već za p = 46.341. Ako petlja po p ide do n, a ne do korena, to se lako desi. Sa `usize` na 64-bitnom računaru nema tog problema.
- **Niz na stack-u.** Veliki niz treba da bude `Vec`, a ne `[bool; 5_000_000]`.

```rust
assert_eq!(46_341_i32.checked_mul(46_341), None);
assert_eq!(46_340_i32.checked_mul(46_340), Some(2_147_395_600));
```

Kako se sito ponaša kad granica poraste do milijarde, sa neparnim brojevima u bitovima i segmentima raznih dužina, meri stranica [Sieve of Eratosthenes](celina:algorithms/sieve).
