---
title: Complete binary tree
serbian: Potpuno binarno stablo
summary: Svi nivoi su puni, osim možda poslednjeg, a on je popunjen sleva bez rupa. Zato broj čvorova određuje ceo oblik, a redni broj čvora je put do njega.
related: binarno-stablo, binarna-pretraga, binarni-zapis, binaryheap, binarno-stablo-pretrage, obilazak-po-nivoima, rekurzija, uravnotezeno-stablo
---
## Šta je

[Binarno stablo](pojam:binarno-stablo) je **potpuno** (engleski: *complete*) ako su mu svi nivoi puni, osim možda poslednjeg, a poslednji je popunjen sleva nadesno, bez rupa.

Zamisli da se stablo puni red po red, kao sedišta u bioskopu: novi red se otvara tek kad je prethodni pun, i u redu se uvek seda na prvo slobodno mesto sleva. Zato za dati broj čvorova postoji tačno jedan potpun oblik.

Slični nazivi znače različite stvari:

| Naziv | Šta važi |
|---|---|
| puno do dna (engl. *perfect*) | svi nivoi su puni, i poslednji |
| potpuno (engl. *complete*) | poslednji nivo sme da bude nepotpun, ali popunjen sleva |
| [uravnoteženo](pojam:uravnotezeno-stablo) | visine dve strane se u svakom čvoru razlikuju najviše za 1 |

Svako puno je i potpuno, a svako potpuno je i uravnoteženo. Obrnuto ne važi. Na ovim stranicama „puno podstablo“ znači puno do dna.

## Redni broj je adresa

Ako se čvorovi broje red po red, od 1 za koren, deca čvora `i` su uvek `2i` i `2i + 1`, a roditelj je `i / 2`. Pošto rupa nema, stablo staje u običan niz i veze nisu potrebne:

```niz
čvor        | (1):koren 2:levo 3:desno 4 5 6
deca od 2   | 1 (2) 3 [4] [5] 6
deca od 3   | 1 2 (3) 4 5 [6] _:nema
```

Binarni zapis tog broja je i put do čvora. Najviša jedinica je koren, a svaki sledeći bit kaže kuda dalje: 0 levo, 1 desno. Čvor 6 je `110`: od korena desno, pa levo.

```rust
/// Put od korena do čvora `i`: true znači desno.
fn path_to(i: u32) -> Vec<bool> {
    let depth = i.ilog2();
    (0..depth).rev().map(|bit| (i >> bit) & 1 == 1).collect()
}

assert_eq!(path_to(1), []); // koren
assert_eq!(path_to(6), [true, false]); // desno, pa levo
// Pomeranje udesno briše poslednji korak, dakle vodi roditelju.
assert_eq!(6 >> 1, 3);
```

Tako je uređena gomila iza [BinaryHeap](pojam:binaryheap). U Rustu ona broji od 0, pa su deca na `2i + 1` i `2i + 2`.

## Koliko čvorova ima

Puno stablo sa `h` nivoa ima 1 + 2 + 4 + ... = 2ʰ − 1 čvorova. Kod potpunog je nepoznat samo poslednji nivo: iznad njega je sve puno, a na njemu je od 1 do 2ʰ⁻¹ čvorova.

```rust
/// Broj nivoa potpunog stabla sa `n` čvorova.
fn levels(n: u32) -> u32 {
    n.checked_ilog2().map_or(0, |depth| depth + 1)
}

assert_eq!(levels(0), 0);
assert_eq!(levels(7), 3); // pun poslednji nivo
assert_eq!(levels(8), 4); // jedan čvor više otvara nov nivo
assert_eq!(levels(50_000), 16);
```

Visina je zato najviše oko log₂ n. Rekurzija po potpunom stablu nikad nije duboka, i stack programa nije u opasnosti.

## Bar jedna strana je puna

Ovo je svojstvo na kome počivaju brzi postupci. Poslednji nivo se puni sleva, pa se popunjeni deo završava na jednom od dva mesta:

- **najkasnije na sredini:** desno podstablo na poslednjem nivou nema ništa, a nivoi iznad su mu puni. Desno je puno, samo je za nivo niže;
- **iza sredine:** da bi se tamo stiglo, leva polovina se morala popuniti do kraja. Levo je puno.

```niz
granica levo od sredine  | {x} _ _ _ : _ _ _ _
tačno na sredini         | {x} {x} {x} {x} : _ _ _ _
desno od sredine         | {x} {x} {x} {x} : {x} _ _ _
```

Koje je puno, kažu visine, a visina se meri silaskom **samo ulevo**, jer je skroz leva grana uvek najduža. Iste visine znače da je levo puno; niža desna znači da je desno puno. Pošto je i preostala strana potpuno stablo, postupak se ponavlja na njoj.

Isto na brojevima, bez pravljenja stabla. Čvor postoji ako mu je redni broj najviše `n`:

```rust
/// Broj nivoa ispod čvora `i`, računajući i njega, samo levom granom.
fn height(i: u32, n: u32) -> u32 {
    if i > n { 0 } else { 1 + height(2 * i, n) }
}

/// Ima li podstablo čvora `i` sve nivoe pune: i desna grana je jednako duga.
fn is_perfect(i: u32, n: u32) -> bool {
    let mut right = i;
    let mut depth = 0;
    while right <= n {
        depth += 1;
        right = 2 * right + 1;
    }
    depth == height(i, n)
}

for n in 1..=1_000 {
    let (left, right) = (height(2, n), height(3, n));
    // Visine se razlikuju najviše za 1, i kažu koja strana je puna.
    assert!(left == right || left == right + 1);
    assert!(is_perfect(if left == right { 2 } else { 3 }, n));
}
```

Zadatak [222](problem:0222#zadatak) to pokazuje na slici, za svaki položaj granice, a [rešenje preko visina](problem:0222#visine) od toga pravi brojanje u O(log² n).

## Granica se može i tražiti

Mesta na poslednjem nivou su red u kom su prvo sva popunjena, pa sva prazna. To je tačno ono što traži [binarna pretraga](pojam:binarna-pretraga), a put do svakog mesta se čita iz bitova njegovog broja. Tako radi [treće rešenje](problem:0222#mesta) istog zadatka.

## Da li je stablo potpuno

Obilazak po nivoima, u kom se upisuju i prazna mesta, odgovara odmah: posle prvog praznog ne sme više da bude čvorova.

```rust
/// `nodes` je zapis po nivoima, a None je prazno mesto.
fn is_complete(nodes: &[Option<i32>]) -> bool {
    nodes.iter().skip_while(|node| node.is_some()).all(|node| node.is_none())
}

assert!(is_complete(&[Some(1), Some(2), Some(3), Some(4)]));
assert!(!is_complete(&[Some(1), Some(2), Some(3), None, Some(4)]));
```

Ova provera je O(n), pa nema svrhe pre postupka koji baš O(n) izbegava. Potpunost mora da sledi iz toga kako je stablo napravljeno.

## Kada ne pomaže

- **Stablo nije potpuno.** Postupci preko visina tada vrate pogrešan broj, bez greške i bez upozorenja. Za proizvoljno stablo ostaje [obilazak svih](problem:0222#obilazak).
- **Stablo je ionako u nizu.** Tada je broj čvorova dužina niza, i nema šta da se traži.
- **Stablo pretrage koje se menja.** Dodavanje u sredinu bi pomerilo skoro sve vrednosti da bi oblik ostao potpun. Zato se tamo traži samo uravnoteženost.

## Zamke

- **2ʰ − 1 za celo stablo.** Formula važi samo kad je i poslednji nivo pun. Sa jednim čvorom na dnu promaši skoro za polovinu.
- **Visina desnom granom.** U potpunom stablu desna grana sme da bude za jedan kraća, pa meri pogrešnu visinu. Meri se levom.
- **Brojanje od 0 i od 1.** Formule za decu se razlikuju. Pravilo da je zapis broja put od korena važi za brojanje od 1.
- **Granica tačno na sredini.** Obe strane su pune, ali različitih visina, pa se ne sme uzeti bilo koja visina.
