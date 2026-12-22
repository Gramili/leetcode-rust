---
title: Complement lookup
serbian: Traženje dopune
summary: Umesto da tražiš par, za svaki element izračunaj šta mu tačno nedostaje i proveri da li si to već video.
related: hes-tabela, hashmap, gruba-sila
---
## Ideja

Mnogi zadaci traže dva elementa koja zajedno zadovoljavaju neki uslov. Deluje kao da su oba nepoznata. Ali čim se jedan izabere, drugi je često **potpuno određen**. Ako je traženi zbir 22, a u ruci je 7, drugi mora da bude 15 i nijedan drugi.

Taj drugi element zovemo **dopuna**. Pitanje „koji par?“ tako postaje „da li dopuna postoji?“, a na to [heš tabela](pojam:hes-tabela) odgovara skoro odmah.

## Osnovni obrazac

Prolazi se kroz niz jednom. Za svaki element se prvo proveri da li je njegova dopuna već viđena, pa se tek onda on zapamti.

```niz
viđeno: 3, 8, 11, 2 | ~3 ~8 ~11 ~2 [7] 15
za 15 treba 7, a 7 je viđen | ~3 ~8 ~11 ~2 (7) {15}
```

```rust
use std::collections::HashMap;

fn find_pair(numbers: &[i32], target: i32) -> Option<(usize, usize)> {
    let mut seen = HashMap::new();
    for (i, &x) in numbers.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - x)) {
            return Some((j, i));
        }
        seen.insert(x, i);
    }
    None
}

assert_eq!(find_pair(&[3, 8, 11, 2, 7, 15], 22), Some((4, 5)));
assert_eq!(find_pair(&[11, 4], 22), None); // 11 se ne uparuje sam sa sobom
```

## Zašto je jedan prolaz dovoljan

Svaki par ima levi i desni član. Kad prolaz stigne do desnog, levi je sigurno već zapamćen. Par se zato uvek otkrije kod desnog člana i ne može da se propusti.

Redosled „prvo traži, pa upiši“ nije sitnica. On garantuje da element ne nađe samog sebe, i to bez ijednog dodatnog uslova.

## Ista ideja u drugom ruhu

Dopuna ne mora da bude razlika do zbira. Bitno je samo da iz jednog elementa može da se izračuna drugi.

**Razlika umesto zbira.** Koliko ima parova čija je razlika k? Za svaki x se traže `x - k` i `x + k`.

**Zbir neprekidnog dela niza** (LeetCode 560). Ako se pamte zbirovi od početka, deo sa zbirom k postoji kad god je neki raniji zbir jednak `trenutni - k`:

```rust
use std::collections::HashMap;

/// Koliko neprekidnih delova niza ima zbir k?
fn count_subarrays(numbers: &[i32], k: i32) -> usize {
    let mut seen = HashMap::from([(0, 1)]); // prazan početak ima zbir 0
    let (mut sum, mut count) = (0, 0);
    for &x in numbers {
        sum += x;
        count += seen.get(&(sum - k)).copied().unwrap_or(0);
        *seen.entry(sum).or_insert(0) += 1;
    }
    count
}

assert_eq!(count_subarrays(&[1, 2, 3], 3), 2); // [1, 2] i [3]
assert_eq!(count_subarrays(&[1, 1, 1], 2), 2);
```

**Anagrami.** Za svaku reč se izračuna ključ, na primer njena slova po abecedi, pa se traži reč sa istim ključem. Tako radi zadatak [Group Anagrams](problem:0049#sortirana_slova), a takav ključ se zove [kanonski oblik](pojam:kanonski-oblik).

## Složenost

Vreme je O(n) u proseku, jer svaki element znači najviše jednu pretragu i jedan upis. Memorija je O(n). To je tipična razmena: plaća se prostorom da bi se uštedelo vreme.

## Kada ne pomaže

- Ako je uslov nejednakost, kao „zbir manji od 22“, dopuna nije jedan broj nego čitav opseg. Tada su bolji [sortiranje](pojam:sortiranje) i [dva pokazivača](pojam:dva-pokazivaca).
- Ako je niz već sortiran, dva pokazivača rade isto bez dodatne memorije.

Korak po korak: [Two Sum, rešenje sa jednim prolazom](problem:0001#hash_jedan_prolaz).

Dopuna ne mora da bude jedan broj: u zadatku [4Sum](problem:0018#zbirovi_parova) paru se traži drugi par.
