---
title: Combinations
serbian: Kombinacije
summary: Izbor u kom nije bitno kojim redom su elementi uzeti. Većina grešaka dolazi od toga što se isti izbor prebroji više puta.
related: vracanje-unazad, odsecanje, preskakanje-duplikata, problem-ranca, katalanovi-brojevi, permutacije, faktorijel, binomni-koeficijenti, podskupovi, gosperov-postupak
---
## Šta je

Kombinacija je izbor elemenata kod kog **redosled nije bitan**. Ako od 2, 3 i 5 izabereš 2 i 5, dobio si isto kao da si izabrao 5 i 2.

Kad je redosled bitan, reč je o **nizu** ili o **permutaciji**. Razlika je jednostavna, ali od nje zavisi i broj rezultata i način na koji se oni prave.

```niz
kombinacija   | {2} {5}
ista          | 5 2
druga         | [3] [5]
```

U zadacima se to obično prepozna po jednoj rečenici: „redosled u rezultatu nije bitan“ i „rezultat ne sme da sadrži ponovljene kombinacije“.

## Četiri vrste izbora

Pre pisanja koda treba odgovoriti na dva pitanja: da li je redosled bitan, i da li isti element sme da se uzme više puta. Za izbor `k` od `n` elemenata:

- **redosled bitan, ponavljanje dozvoljeno**: `n` na stepen `k`. Tako nastaju šifre i registarski brojevi.
- **redosled bitan, bez ponavljanja**: `n · (n−1) · …`, ukupno `k` činilaca.
- **redosled nije bitan, bez ponavljanja**: prethodni broj podeljen sa `k!`. To se čita „n nad k“.
- **redosled nije bitan, ponavljanje dozvoljeno**: isto što i „n + k − 1 nad k“.

```rust
/// Broj kombinacija k od n elemenata, bez ponavljanja.
fn choose(n: u64, k: u64) -> u64 {
    // Posle svakog koraka je rezultat ceo broj: to je „n−k+i nad i“.
    (1..=k).fold(1, |acc, i| acc * (n - k + i) / i)
}

assert_eq!(choose(5, 2), 10);
assert_eq!(5 * 4 / 2, 10); // isto: parovi sa redosledom, podeljeni sa 2!
assert_eq!(choose(5 + 2 - 1, 2), 15); // isti element sme i dvaput
assert_eq!(5_u64.pow(2), 25); // bitan je i redosled
```

## Glavno pravilo: biraj samo unapred

Kako napraviti sve kombinacije, a nijednu dvaput? Dogovori se o jednom obliku u kom se kombinacija piše, na primer redom kojim elementi stoje u nizu. Svaki izbor tada ima samo jedan ispravan zapis.

U kodu to znači: posle elementa na mestu `i` bira se samo između onih desno od njega.

```rust
/// Sve kombinacije od tačno k elemenata.
fn combinations(items: &[i32], k: usize) -> Vec<Vec<i32>> {
    fn extend(
        rest: &[i32],
        k: usize,
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if k == 0 {
            found.push(chosen.clone());
            return;
        }
        for (i, &x) in rest.iter().enumerate() {
            chosen.push(x);
            // Samo desno od izabranog, zato nema ni ponavljanja.
            extend(&rest[i + 1..], k - 1, chosen, found);
            chosen.pop();
        }
    }
    let mut found = Vec::new();
    extend(items, k, &mut Vec::new(), &mut found);
    found
}

assert_eq!(
    combinations(&[1, 2, 3, 4], 2),
    [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]
);
```

Na delu je u zadatku [Combinations](problem:0077#vracanje), gde petlja uz to ranije staje kad nema dovoljno brojeva. Ovo je [vraćanje unazad](pojam:vracanje-unazad), a granica `i + 1` je sve što kombinacije razlikuje od nizova.

## Jedan znak menja zadatak

Početak sledećeg izbora određuje šta se tačno nabraja:

- `&rest[i + 1..]`: svaki element najviše jednom. Primer je [Combination Sum II](problem:0040#vracanje).
- `&rest[i..]`: isti element sme više puta. Primer je [Combination Sum](problem:0039#vracanje).
- ceo niz, od početka: redosled postaje bitan i nastaju svi nizovi. To radi [gruba sila](problem:0039#gruba_sila), pa mora naknadno da spaja iste.

Ako program vraća previše rezultata, ovo je prvo mesto koje treba pogledati.

## Podskupovi kao binarni brojevi

Kad se svaki element uzima najviše jednom, izbor je isto što i podskup. Za svaki element postoji jedno da ili ne, pa je podskup isto što i binarni broj:

```rust
let items = ['a', 'b', 'c'];
let mut subsets = Vec::new();

for mask in 0..1_u32 << items.len() {
    // Bit i kaže da li je uzet element na mestu i.
    let subset: String = (0..items.len())
        .filter(|i| (mask >> i) & 1 == 1)
        .map(|i| items[i])
        .collect();
    subsets.push(subset);
}
assert_eq!(subsets, ["", "a", "b", "ab", "c", "ac", "bc", "abc"]);
```

Ovo je najkraći način da se nabroje svi podskupovi, ali ne ume da preskoči deo posla. Zato je upotrebljiv do dvadesetak elemenata. Na delu se vidi u [gruboj sili zadatka 40](problem:0040#gruba_sila).

## Kad u ulazu ima jednakih vrednosti

Biranje unapred sprečava da se **ista mesta** iskoriste dvaput. Ne sprečava da se ista **vrednost** uzme sa dva različita mesta:

```niz
niz         | 1 1 7
jedan izbor | {1} ~1 {7} -> 2:1+7
drugi izbor | ~1 {1} {7} -> 2:1+7
```

Postoje tri rešenja:

1. skup koji odbacuje ponovljeno, uz sortiranje svake kombinacije;
2. uslov koji jednaku vrednost na istom mestu preskače, opisan na stranici [Preskakanje duplikata](pojam:preskakanje-duplikata);
3. grupisanje: umesto „koji primerak“ pita se „koliko primeraka“.

Prvo je najjednostavnije, ali se ponovljeno ipak pravi. Druga dva ga nikad ne naprave.

## Koliko ih ima

Broj kombinacija brzo raste, i to treba proveriti pre pisanja koda. Od 30 elemenata se 15 može izabrati na više od 155 miliona načina, a svih podskupova od 30 elemenata je preko milijarde.

```rust
fn choose(n: u64, k: u64) -> u64 {
    (1..=k).fold(1, |acc, i| acc * (n - k + i) / i)
}
assert_eq!(choose(30, 15), 155_117_520);
assert_eq!((0..=30).map(|k| choose(30, k)).sum::<u64>(), 1 << 30);
```

Kad se traže sve kombinacije, ispod tog broja se ne može. Može se, međutim, izbeći sve ono što u rezultat ne ulazi, a o tome govori [odsecanje](pojam:odsecanje).

Kad se traži samo **koliko** ih ima, nabrajanje je pogrešan put. Tada pomaže formula ili tabela, kao kod [problema ranca](pojam:problem-ranca).

## Zamke

- **Poređenje bez sortiranja.** `[2, 5]` i `[5, 2]` su za Rust različiti vektori. Pre stavljanja u skup ili poređenja u testu treba ih sortirati.
- **Brisanje duplikata iz ulaza.** Ako je dozvoljeno potrošiti obe jedinice, one moraju da ostanu u nizu.
- **Prazna kombinacija.** Postoji tačno jedan način da se ne izabere ništa. Zato se rekurzija završava sa jednim praznim rezultatom, a ne bez ijednog.
- **Prekoračenje pri računanju.** Faktorijeli brzo izađu iz opsega: `21!` ne staje u `u64`. Zato `choose` množi i deli naizmenično.
