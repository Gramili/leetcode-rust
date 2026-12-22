---
title: Brute force
serbian: Gruba sila
summary: Isprobaj sve mogućnosti redom. Sporo, ali očigledno tačno i dobro polazište.
related: trazenje-dopune, sortiranje, niz, matematika, pohlepni-izbor, vracanje-unazad, str-find
---
## Ideja

Gruba sila ne koristi nikakvu osobinu zadatka. Nabroji sve moguće odgovore, proveri svaki i zadrži onaj koji valja. Kod traženja para u nizu to znači proveriti sve parove:

```niz
i = 0 | [3] (8) 11 2 7 15
i = 0 | [3] 8 (11) 2 7 15
i = 1 | ~3 [8] (11) 2 7 15
```

```rust
fn has_pair(numbers: &[i32], target: i32) -> bool {
    for i in 0..numbers.len() {
        for j in i + 1..numbers.len() {
            if numbers[i] + numbers[j] == target {
                return true;
            }
        }
    }
    false
}

assert!(has_pair(&[3, 8, 11, 2, 7, 15], 22));
assert!(!has_pair(&[3, 8, 11], 100));
```

## Zašto krenuti od nje

Deluje kao gubljenje vremena, ali ima tri dobra razloga:

- **Razumevanje zadatka.** Ko ne ume da napiše sporo rešenje, obično nije do kraja razumeo šta se traži.
- **Provera.** Grubu silu je teško pogrešiti, pa služi kao merilo. Brže rešenje se pusti na mnogo malih slučajnih ulaza i uporedi sa njom.
- **Trag.** Kad se vidi koji se posao ponavlja, vidi se i šta treba ubrzati.

Ovako izgleda provera bržeg rešenja pomoću sporog:

```rust
use std::collections::HashSet;

fn slow(numbers: &[i32], target: i32) -> bool {
    let n = numbers.len();
    (0..n).any(|i| (i + 1..n).any(|j| numbers[i] + numbers[j] == target))
}

fn fast(numbers: &[i32], target: i32) -> bool {
    let mut seen = HashSet::new();
    numbers.iter().any(|&x| {
        let found = seen.contains(&(target - x));
        seen.insert(x);
        found
    })
}

// Svi nizovi dužine 3 sa vrednostima od 0 do 4 i svi ciljevi do 8.
for code in 0..125 {
    let numbers = [code % 5, code / 5 % 5, code / 25];
    for target in 0..=8 {
        let (a, b) = (slow(&numbers, target), fast(&numbers, target));
        assert_eq!(a, b, "{numbers:?} {target}");
    }
}
```

## Koliko posla ima

| Šta se nabraja | Broj mogućnosti | n = 20 |
|---|---|---|
| Svi elementi | n | 20 |
| Svi parovi | n · (n − 1) / 2 | 190 |
| Sve trojke | oko n³ / 6 | 1.140 |
| Svi podskupovi | 2ⁿ | 1.048.576 |
| Svi redosledi | n! | oko 2,4 · 10¹⁸ |

Gruba procena je da računar u sekundi obavi nekoliko stotina miliona jednostavnih koraka. Iz ograničenja zadatka zato može da se pogodi koja je složenost potrebna. Za n do 10.000 svi parovi su oko 50 miliona, što prolazi. Za n do 100.000 ih je oko pet milijardi, što uglavnom ne prolazi.

## Kako se od nje ide dalje

Pogledaj šta radi unutrašnja petlja.

- Ako **traži određenu vrednost**, zamenjuje je heš tabela: [traženje dopune](pojam:trazenje-dopune).
- Ako bi **redosled pomogao**, sortiraj, pa koristi [dva pokazivača](pojam:dva-pokazivaca).
- Ako **iznova računa isto**, zapamti rezultat, kao kod memoizacije na stranici [rekurzija](pojam:rekurzija).

## Kada je ona pravi izbor

Kad je ulaz mali. U merenju uz [Two Sum](problem:0001#poredjenje) je za deset elemenata gruba sila najbrža od sva četiri rešenja, jer ne zauzima memoriju i ne računa heš. Ako znaš da podataka nikad neće biti mnogo, jednostavnije je bolje.

Pretraga reči u tekstu je primer gde je gruba sila na običnom tekstu sasvim dobra, a na ponovljenim slovima veoma spora: [zadatak 28](problem:0028#gruba_sila).
