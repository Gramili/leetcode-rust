---
title: Exponential search
serbian: Eksponencijalna pretraga
summary: Granica se traži skokovima 1, 2, 4, 8, pa se polovi samo poslednji skok; cena zavisi od udaljenosti, a ne od dužine niza.
related: binarna-pretraga, udvostrucavanje, partition-point, dva-pokazivaca, spajanje-sortiranih-nizova, invertovani-indeks, interpolaciona-pretraga
---
## Ideja

[Binarna pretraga](pojam:binarna-pretraga) uvek kreće od sredine **celog** niza. To je dobro kad se o traženom mestu ne zna ništa. Ali često se zna da je ono verovatno **blizu početka**, ili blizu mesta na kom se stalo prošli put.

Tada se prvo skače: 1, 2, 4, 8 mesta. Dok su pogledani članovi manji od traženog, skok se udvostručuje. Prvi koji nije manji zatvara deo u kom je granica, i samo se taj deo polovi.

```niz
traži se 14 | [1] [3] 4 [6] 7 9 11 (15) 18 20
polovi se | ~1 ~3 ~4 ~6 [7] [9] [11] 15 ~18 ~20
granica | ~1 ~3 ~4 ~6 ~7 ~9 ~11 {15} ~18 ~20
```

Pogledani su članovi na mestima 0, 1, 3 i 7. Mesta posle njih nisu ni dodirnuta, ma koliko niz bio dugačak.

Naziv potiče od veličine skokova, koja raste kao stepen dvojke. Vreme **ne** raste eksponencijalno, nego logaritamski. Na engleskom se zove i *galloping search*, galop.

## Kod

Funkcija vraća isto što i [partition_point](pojam:partition-point): koliko članova sa početka je manje od traženog.

```rust
fn gallop(sorted: &[i32], target: i32) -> usize {
    // Gledaju se mesta 0, 1, 3, 7, 15...
    let mut jump = 1;
    while jump <= sorted.len() && sorted[jump - 1] < target {
        jump *= 2;
    }
    // Prvih jump / 2 članova je sigurno manje od traženog.
    let (low, high) = (jump / 2, (jump - 1).min(sorted.len()));
    low + sorted[low..high].partition_point(|&x| x < target)
}

let nums = [1, 3, 4, 6, 7, 9, 11, 15, 18, 20];
assert_eq!(gallop(&nums, 14), 7);
assert_eq!(gallop(&nums, 0), 0);
assert_eq!(gallop(&nums, 100), 10);
assert_eq!(gallop(&[], 5), 0);

// Isto što i polovljenje celog niza, za svaki traženi broj.
for target in -1..25 {
    let expected = nums.partition_point(|&x| x < target);
    assert_eq!(gallop(&nums, target), expected);
}
```

## Zašto je tačno

Niz je uređen, pa kad je član na mestu `jump - 1` manji od traženog, manji su i svi pre njega. Petlja zato posle svakog uspešnog skoka zna da je prvih `jump` članova iza granice. Posle udvostručavanja je to `jump / 2`.

Kad petlja stane, dva su razloga moguća. Ili pogledani član nije manji, pa je granica na njemu ili levo. Ili je skok prešao kraj, pa je granica u ostatku niza. U oba slučaja je između `low` i `high`, i polovljenje tog dela daje tačan odgovor.

## Koliko košta

Neka je granica udaljena g mesta od početka. Skokova ima oko log₂ g, a deo koji ostaje nije duži od g, pa je i polovljenja toliko. Ukupno je to **O(log g)**.

| granica na mestu | skokovi i polovljenje | binarna pretraga milion članova |
|---|---|---|
| 0 | 1 | oko 20 |
| 10 | oko 8 | oko 20 |
| 1.000 | oko 20 | oko 20 |
| 500.000 | oko 40 | oko 20 |

Poslednji red je cena: kad je granica daleko, poređenja ima do dvaput više nego kod običnog polovljenja. Isplati se kad je granica **obično blizu**.

## Najvažnija primena: dva niza nejednakih dužina

Neka za svaki član kraćeg niza (m članova) treba naći mesto u dužem (n članova). Tri su načina:

- **[Dva pokazivača](pojam:dva-pokazivaca)** pročitaju oba niza, O(m + n). Loše kad je m mnogo manje.
- **Binarna pretraga za svaki član**, O(m log n). Loše kad je m blizu n.
- **Skokovi od mesta na kom se stalo**, O(m log(1 + n/m)). Dobro u oba slučaja.

Treći red se dobija ovako. Udaljenosti između uzastopnih granica su g₁, g₂, … i zajedno ne prelaze n. Zbir njihovih logaritama je najveći kad su sve jednake, dakle po n/m. Za m = n je logaritam stalan broj i vreme je linearno, a za malo m se dobija isto što i kod binarne pretrage.

```rust
/// Zajednički članovi dva uređena niza bez ponavljanja.
fn common(short: &[i32], long: &[i32]) -> Vec<i32> {
    let mut at = 0; // sve pre ovoga je manje od trenutnog člana
    let mut out = Vec::new();
    for &x in short {
        let rest = &long[at..];
        let mut jump = 1;
        while jump <= rest.len() && rest[jump - 1] < x {
            jump *= 2;
        }
        let (low, high) = (jump / 2, (jump - 1).min(rest.len()));
        at += low + rest[low..high].partition_point(|&y| y < x);
        if long.get(at) == Some(&x) {
            out.push(x);
        }
    }
    out
}

let long: Vec<i32> = (0..100_000).map(|x| 2 * x).collect();
assert_eq!(common(&[7, 500, 501, 150_000], &long), [500, 150_000]);
```

Korak po korak je to prikazano u zadatku [Shortest Word Distance II](problem:0244#skokovi), gde se umesto jednakih traže **najbliži** članovi. Tamo je i izmereno koliko se dobija kad su dužine nejednake, a koliko gubi kad su iste.

## Gde se još sreće

- **Spajanje uređenih delova.** Kad pri [spajanju](pojam:spajanje-sortiranih-nizova) dugo „pobeđuje“ isti niz, algoritam Timsort prelazi na skokove i ceo komad kopira odjednom.
- **Pretraživači teksta**, za presek spiskova dokumenata u [invertovanom indeksu](pojam:invertovani-indeks).
- **Niz nepoznate dužine**, na primer datoteka ili stranice nekog servisa. Gornje granice nema, pa se do nje dođe skokovima.
- **Greška koja je verovatno blizu.** U zadatku [First Bad Version](problem:0278#skokovi) broj provera zavisi od mesta prve neispravne verzije, a ne od broja verzija.
- **Kraj grupe jednakih** u uređenom nizu, kao u zadacima [Remove Duplicates](problem:0026#skokovi) i [Find First and Last Position](problem:0034#skokovi).

Samo pravilo 1, 2, 4, 8 je primena [udvostručavanja](pojam:udvostrucavanje).

- **Granica blizu kraja.** Skokovi mogu da krenu i od poslednjeg člana unazad, kao u zadatku [H-Index II](problem:0275#skokovi), gde se uslov uz to ne odnosi na samu vrednost, nego na vrednost i broj članova do kraja.

## Na šta paziti

- **Skok preko kraja.** Provera dužine stoji ispred čitanja, a gornja granica za polovljenje se skrati na dužinu niza.
- **Pomeranje za jedan.** Posle `jump` uspešnih članova gleda se mesto `jump - 1`, a ne `jump`. Najsigurnija provera je poređenje sa `partition_point` za svaku dužinu i svako mesto granice.
- **Zaboravljen početak.** Kad se traži u ostatku niza, rezultat se broji od početka isečka, pa mu se dodaje `at`.
- **Jednako dugi nizovi.** Složenost je tada ista kao kod dva pokazivača, ali je korak skuplji. Ako su dužine poznate, mogu da odluče koji se postupak koristi.
- **Neuređen niz.** Kao i kod svake pretrage koja preskače, greška se ne prijavi, nego je odgovor besmislen.
