---
title: Canonical form
serbian: Kanonski oblik
summary: Od svih jednakovrednih zapisa izaberi jedan stalan, pa se poređenje svodi na običnu jednakost.
related: hashmap, sortiranje, prebrojavanje, hes-tabela, grupisanje-uzastopnih, entry, preskakanje-duplikata, bijekcija, sprag-grandi, serijalizacija
---
## Ideja

Nekad su dve stvari „iste“, iako ne izgledaju isto. Reči `kosa` i `soka` imaju ista slova. Razlomci 1/2 i 3/6 su isti broj. Trojke [1, 2, 3] i [3, 1, 2] su isti skup.

Umesto posebnog poređenja za svaki par, svaka stvar se prevede u **jedan dogovoren oblik**, isti za sve koje se smatraju jednakim. Taj oblik se zove kanonski. Posle toga je dovoljan `==`.

```niz
kosa -> akos | k o s a {a} {k} {o} {s}
soka -> akos | s o k a {a} {k} {o} {s}
kasa -> aaks | k a s a (a) (a) (k) (s)
```

## Dva uslova

Dobar oblik mora da ispuni oba:

1. **Iste stvari daju isti oblik.** Inače se deo parova ne prepozna.
2. **Različite stvari daju različit oblik.** Inače se spoji ono što nije isto.

Skup slova ispunjava samo prvi: `kosa` i `kosaa` imaju isti skup, a nisu anagrami. Sama reč ispunjava samo drugi. Sortirana slova ispunjavaju oba.

## Šta se time dobija

Od n stvari može da se napravi oko n² / 2 parova. Sa kanonskim oblikom se radi samo n prevođenja, a jednake zatim skupi [mapa](pojam:hashmap):

```rust
use std::collections::HashMap;

fn key(word: &str) -> Vec<char> {
    let mut letters: Vec<char> = word.chars().collect();
    letters.sort_unstable();
    letters
}

let mut groups: HashMap<Vec<char>, Vec<&str>> = HashMap::new();
for word in ["kosa", "osa", "soka", "kasa"] {
    groups.entry(key(word)).or_default().push(word);
}
assert_eq!(groups[&key("sako")], ["kosa", "soka"]);
assert_eq!(groups.len(), 3);
```

Ako mapa nije poželjna, ceo spisak se [sortira](pojam:sortiranje) po kanonskom obliku, pa se [grupišu uzastopni](pojam:grupisanje-uzastopnih).

## Više oblika za istu stvar

Kanonski oblik nije jedinstven. Za anagrame su dobra oba:

| Oblik | Pravljenje za reč dužine k | Veličina |
|---|---|---|
| sortirana slova | O(k log k) | k |
| broj svakog slova | O(k) | 26 |

```rust
fn count(word: &str) -> [u8; 26] {
    let mut count = [0; 26];
    for c in word.bytes() {
        count[usize::from(c - b'a')] += 1;
    }
    count
}

assert_eq!(count("kosa"), count("soka"));
assert_ne!(count("kosa"), count("kasa"));
```

Drugi radi samo za malu azbuku i, sa jednim bajtom, za reči do 255 slova. Poređenje oba oblika, sa merenjima, je u zadatku [Group Anagrams](problem:0049#broj_slova).

## Još primera

- **Razlomak:** podeli oba broja najvećim zajedničkim deliocem, a znak drži u brojiocu.
- **Skup brojeva:** sortiran niz. Zato se u zadatku [3Sum](problem:0015) trojke grade od sortiranog niza, pa se ista trojka prepozna bez posebnog poređenja.
- **Isto do pomeraja:** od svakog člana oduzmi prvi, a ako su vrednosti u krugu, uzmi ostatak. Tako se grupišu [reči pomerene u azbuci](problem:0249#udaljenost_od_prvog); vidi [Modularna aritmetika](pojam:modularna-aritmetika).
- **Par bez redosleda:** `(min(a, b), max(a, b))`.
- **Oblik reči:** svako slovo zameni rednim brojem prvog pojavljivanja. `egg` i `add` postaju 0, 1, 1. Umesto rednog broja može i [mesto prvog pojavljivanja](problem:0205#kanonski).

```rust
/// Koji je po redu bio ovaj znak kad se prvi put pojavio?
fn shape(word: &str) -> Vec<usize> {
    let mut seen = Vec::new();
    word.chars()
        .map(|c| {
            seen.iter().position(|&x| x == c).unwrap_or_else(|| {
                seen.push(c);
                seen.len() - 1
            })
        })
        .collect()
}

assert_eq!(shape("egg"), shape("add"));
assert_ne!(shape("egg"), shape("abc"));
```

## Stablo kao tekst

I stablo može da se zapiše kao tekst: prvo čvor, pa levi deo, pa desni. Da bi oblik bio dobar, u zapis moraju da uđu i **prazna mesta**. Bez njih drugi uslov ne važi, jer stablo sa levim i stablo sa desnim detetom daju isti niz brojeva. Iza svakog broja ide i zarez, inače su 1 pa 12 isto što i 11 pa 2.

Tako radi [zapis u tekst](problem:0100#zapis) u zadatku Same Tree. Tamo se porede samo dva stabla, pa je direktno poređenje brže. Zapis se isplati kad stabala ima mnogo i kad služi kao ključ u mapi.

## Oblik ili otisak

Kratak broj izračunat od stvari, na primer zbir slova, nije kanonski oblik. On ispunjava samo prvi uslov: iste stvari daju isti broj, ali i neke različite. Takav **otisak** može da ubrza posao, ali svako poklapanje mora još da se proveri. Primer je [kotrljajući heš](pojam:kotrljajuci-hes).

Mapa iznutra radi baš to: po hešu nađe mesto, pa zatim uporedi cele ključeve. Zato je ključ u mapi pravi oblik, a ne heš koji je neko sam izračunao.

## Zamke

- **Oblik skuplji od poređenja.** Ako se porede samo dve stvari, direktna provera je često brža od pravljenja dva oblika.
- **Zaboravljen slučaj.** Razlomak sa negativnim imeniocem, prazna reč, veliko i malo slovo: svaki mora da ima jasan odgovor na pitanje „da li je to isto“.
- **Sadržaj koji se menja.** Ako se stvar posle izmeni, njen oblik u mapi je zastareo. Zato ključ treba da bude kopija, a ne pogled.
