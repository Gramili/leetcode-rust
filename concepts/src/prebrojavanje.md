---
title: Counting
serbian: Prebrojavanje
summary: Za svaki element se pamti koliko puta se pojavljuje, pa redosled prestaje da bude bitan.
related: hashmap, entry, direktno-adresiranje, klizni-prozor, hes-tabela, sortiranje, kanonski-oblik, pokretna-linija, holandska-zastava, parnost
---
## Ideja

Mnoga pitanja ne zavise od toga gde su elementi, nego samo **koliko ih ima**. Da li dve reči imaju ista slova? Koji broj se ponavlja? Da li ima dovoljno kartica? Tada se podaci jednom pročitaju i zamene tabelom: element → broj pojavljivanja.

```niz
banana | b a n a n a
slovo | [a] [b] [n]
broj | 3 1 2
```

Tabela je kraća od podataka, a pitanja nad njom su brza.

## U Rustu

Opšti oblik je [HashMap](pojam:hashmap) i metoda [entry](pojam:entry):

```rust
use std::collections::HashMap;

let mut count: HashMap<char, usize> = HashMap::new();
for letter in "banana".chars() {
    *count.entry(letter).or_insert(0) += 1;
}

assert_eq!(count[&'a'], 3);
assert_eq!(count.get(&'x'), None);   // nije 0, nego ga nema
```

Kad mogućih vrednosti ima malo i poznate su unapred, umesto mape služi običan niz. To je [direktno adresiranje](pojam:direktno-adresiranje), i mnogo je brže:

```rust
let mut count = [0; 26];
for byte in "banana".bytes() {
    count[usize::from(byte - b'a')] += 1;
}
assert_eq!(count[0], 3);   // slovo a
```

## Isti elementi u drugom redu

Dva niza imaju iste elemente, samo drugačije poređane, tačno kad su im tabele iste:

```rust
fn same_letters(a: &str, b: &str) -> bool {
    let count = |word: &str| {
        let mut count = [0; 256];
        for byte in word.bytes() {
            count[usize::from(byte)] += 1;
        }
        count
    };
    count(a) == count(b)
}

assert!(same_letters("rast", "star"));
assert!(!same_letters("rast", "srast"));
assert!(!same_letters("aab", "abb"));
```

To je zadatak [Valid Anagram](problem:0242#brojaci). Kad su slova samo a–z, dovoljno je 26 brojača, a za tekst na bilo kom jeziku broje se znakovi u [mapi](problem:0242#mapa), a ne bajtovi. Različiti znakovi umeju da se sastoje od istih bajtova:

```rust
let bytes = |word: &str| {
    let mut b = word.as_bytes().to_vec();
    b.sort_unstable();
    b
};
// Nijedno zajedničko slovo, a bajtovi su isti: C4, 8D, C5 i A1.
assert_eq!(bytes("čš"), bytes("ġō"));
```

Isto može i [sortiranjem](pojam:sortiranje) oba teksta, u O(n log n) umesto O(n). Sortiranje je kraće za pisanje, a prebrojavanje može da se **popravlja** kad se podaci malo promene, što sortiran spisak ne dozvoljava lako.

[Skup](pojam:hashset) za ovo nije dovoljan. On zna da li nešto postoji, ali ne i koliko puta, pa bi `aab` i `abb` bili isti.

## Ništa suvišno znači da ništa ne nedostaje

Korisna prečica. Traži se da grupa ima tačno zadate elemente. Ako se zna da ih **ukupno** ima koliko treba, dovoljno je proveriti da nijednog nema previše. Da neki nedostaje, zbir bi bio manji.

Zato provera može da stane na prvom suvišnom, i ne mora na kraju da prolazi kroz celu tabelu. Tako radi [gruba sila u zadatku 30](problem:0030#gruba_sila).

Kad su moguće samo tri vrednosti, brojevi su i rezultat: u zadatku [Sort Colors](problem:0075#brojanje) se niz prebroji, pa ispiše iz početka.

## Uz klizni prozor

Tabela za susedni [prozor](pojam:klizni-prozor) se dobija popravkom dva broja: onaj koji uđe se poveća, onaj koji izađe smanji.

```niz
prozor 1 | [b] [a] [n] a n a
prozor 2 | ~b [a] [n] [a] n a
```

Primer: gde sve u tekstu počinje premeštaj date reči?

```rust
fn anagram_starts(text: &str, word: &str) -> Vec<usize> {
    let (text, m) = (text.as_bytes(), word.len());
    // Koliko još takvih slova može da uđe u prozor.
    let mut spare = [0_usize; 256];
    for byte in word.bytes() {
        spare[usize::from(byte)] += 1;
    }
    let (mut left, mut found) = (0, Vec::new());
    for (right, &byte) in text.iter().enumerate() {
        // Oslobodi mesto, a slovo koje se ne traži isprazni ceo prozor.
        while left < right && spare[usize::from(byte)] == 0 {
            spare[usize::from(text[left])] += 1;
            left += 1;
        }
        if spare[usize::from(byte)] == 0 {
            left = right + 1;
            continue;
        }
        spare[usize::from(byte)] -= 1;
        if right + 1 - left == m {
            found.push(left);
        }
    }
    found
}

assert_eq!(anagram_starts("cbaebabacd", "abc"), [0, 6]);
assert_eq!(anagram_starts("abab", "ab"), [0, 1, 2]);
```

Umesto dve tabele, koliko treba i koliko ima, dovoljna je jedna sa razlikom. Isti postupak, samo sa celim rečima umesto slova, je [rešenje zadatka 30](problem:0030#brojevi).

## Ima li dovoljno

Kad se ne pita da li su dve tabele iste, nego da li jedna **pokriva** drugu, broji se zaliha, pa se troši. Prva nula koja zatreba znači „nema dovoljno“, i dalje ne mora da se čita: [Ransom Note](problem:0383#izvor). Može i obrnuto, da se prebroji ono što treba, pa se zaliha čita dok se sve ne nađe.

## Kad je dovoljna parnost

Ponekad broj uopšte nije bitan, nego samo da li je paran. Tada umesto brojača služi jedan bit, a svih 26 staje u jedan broj; vidi [Parity](pojam:parnost) i zadatak [Palindrome Permutation](problem:0266#maska).

## Složenost

Jedan prolaz, O(n). Memorija je O(k), gde je k broj **različitih** elemenata, a ne ukupan broj. Za tekst od milion malih engleskih slova to je i dalje 26 brojeva.

## Na šta paziti

- **Nula i nepostojanje.** Mapa razlikuje ključ sa brojem 0 i ključ kog nema. Kad se dve mape porede, ta razlika smeta: ili obriši ključ kad padne na nulu, ili ne poredi cele mape.
- **Odlazak ispod nule.** Kod tipa `usize` smanjivanje nule prekida program. Zato se prvo proverava, pa tek onda oduzima.
- **Kad je redosled bitan, broj nije dovoljan.** Reči `ab` i `ba` imaju istu tabelu.
