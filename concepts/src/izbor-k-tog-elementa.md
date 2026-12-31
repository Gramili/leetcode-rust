---
title: Quickselect
serbian: Izbor k-tog elementa
summary: Nađi element koji bi posle sortiranja bio na mestu k, a da se ostalo ne sortira.
related: sortiranje, binarna-pretraga, dva-pokazivaca, isecak, binaryheap, holandska-zastava, prebrojavanje, medijana, dva-hipa, pretraga-po-odgovoru
---
## Pitanje

Koji je treći najmanji broj? Koja je [medijana](pojam:medijana)? Koji rezultat deli najboljih 10 % od ostalih? Sve su to ista pitanja: koji bi element bio na mestu k kad bi niz bio sortiran.

Najlakši odgovor je da se niz sortira i pročita mesto k. To košta O(n log n), a uredi i sve ono što niko nije pitao. Za jedan element je dovoljno manje.

## Glavna ideja: odbaci grupu

Da bi se našao k-ti, ne mora se znati redosled onih ispred njega. Dovoljno je znati **da jesu** ispred. Ako se za celu grupu dokaže da spada među prvih k, ona se odbaci, a k se smanji za njenu veličinu.

Razni algoritmi se razlikuju samo po tome kako dođu do takve grupe.

## Dva sortirana niza

Ako treba odbaciti `skip` najmanjih, iz svakog niza se pogleda grupa od polovine toga i porede se poslednji članovi. Grupa sa manjim poslednjim članom odlazi cela:

```niz
skip = 4, grupe po 2 | 1 (4) 9 12
drugi niz | 2 (3) 5 8
3 < 4, odbaci 2 i 3 | 1 4 9 12
drugi niz | ~2 ~3 5 8
```

Zašto sme: ispred broja 3 može da bude samo 2 iz njegove grupe i 1 iz prve. To je najviše dva broja, a odbacuje ih se četiri.

```rust
/// Element na mestu k (od nule) u uniji dva sortirana niza.
fn kth(mut a: &[i32], mut b: &[i32], mut k: usize) -> i32 {
    while k > 0 && !a.is_empty() && !b.is_empty() {
        let half = k.div_ceil(2);
        let (p, q) = (half.min(a.len()), half.min(b.len()));
        if a[p - 1] <= b[q - 1] {
            a = &a[p..];
            k -= p;
        } else {
            b = &b[q..];
            k -= q;
        }
    }
    match (a.get(k), b.get(k)) {
        (Some(x), Some(y)) => *x.min(y), // ovde je k sigurno 0
        (x, y) => *x.or(y).expect("k mora da bude manje od zbira dužina"),
    }
}

assert_eq!(kth(&[1, 4, 9, 12], &[2, 3, 5, 8], 4), 5);
assert_eq!(kth(&[], &[7, 8, 9], 2), 9);
```

Vreme je O(log k), jer se `k` u svakom krugu otprilike prepolovi. Tako radi i [jedno od rešenja](problem:0004#k_ti) zadatka Median of Two Sorted Arrays.

## Nesortiran niz

Tu se grupa dobija deljenjem: izabere se jedan element, pa se manji prebace levo, a veći desno. Posle toga se zna tačno na kom je mestu izabrani. Nastavlja se samo u delu u kom je k, a drugi se odbacuje. Postupak se zove *quickselect*, i u proseku je **O(n)**. Korak po korak je u zadatku [Kth Largest Element in an Array](problem:0215#izbor), zajedno sa dve zamke od kojih postane O(n²): pivot sa ivice na uređenom nizu, i podela samo na dva dela kad ima mnogo jednakih.

U Rustu ga ne treba pisati:

```rust
let mut numbers = [9, 1, 8, 2, 7, 3];
let k = 2;
let (smaller, kth, larger) = numbers.select_nth_unstable(k);

assert_eq!(*kth, 3);
assert!(smaller.iter().all(|&x| x <= 3)); // ali nisu uređeni
assert!(larger.iter().all(|&x| x >= 3));
```

Za razliku od ručne podele, ova metoda obećava **O(n) i u najgorem slučaju**. [Kako to postiže](problem:0215#biblioteka) je opisano uz isti zadatak. Kako se to obećanje dokazuje, i koliko košta, pokazuje stranica [Quickselect](celina:algorithms/quickselect).

Niz se pri tome izmeni. Ako original treba da ostane, prvo ga kopiraj.

Kad treba zbir k najvećih, poredak se okrene, a onda se uzme sve ispred mesta k. Uslov `k < dužina` je obavezan, jer mesto mora da postoji:

```rust
let mut gains = vec![1, 5, 8, 4];
let k = 2;
if k < gains.len() {
    gains.select_nth_unstable_by(k, |a, b| b.cmp(a));
    gains.truncate(k);
}
assert_eq!(gains.iter().sum::<i32>(), 13);
```

Tako se završava izabrano rešenje za [Best Time to Buy and Sell Stock IV](problem:0188#doline).

## Prvih k, ili podaci koji stižu

Kad brojevi stižu jedan po jedan, deljenje nije moguće. Tada se čuva hip sa k najmanjih do sada. Na vrhu je najveći od njih, pa se za svaki novi broj odmah vidi da li treba da ga zameni:

```rust
use std::collections::BinaryHeap;

fn k_smallest(stream: impl Iterator<Item = i32>, k: usize) -> Vec<i32> {
    let mut heap = BinaryHeap::new(); // na vrhu je najveći
    for x in stream {
        heap.push(x);
        if heap.len() > k {
            heap.pop(); // izbaci najveći
        }
    }
    heap.into_sorted_vec()
}

assert_eq!(k_smallest([9, 1, 8, 2, 7, 3].into_iter(), 3), [1, 2, 3]);
```

Vreme je O(n log k), a memorija O(k), koliko god podataka stiglo.

## Koji način izabrati

| Ulaz | Način | Vreme |
|---|---|---|
| Sortiran niz | `numbers[k]` | O(1) |
| Dva sortirana niza | odbacivanje grupa | O(log k) |
| Nesortiran niz, jedno pitanje | `select_nth_unstable` | O(n) |
| Nesortiran niz, mnogo pitanja | jednom [sortiraj](pojam:sortiranje) | O(n log n) |
| Podaci stižu redom | hip veličine k | O(n log k) |
| Tabela n × n, uređena po redovima i kolonama | [polovljenje vrednosti](problem:0378#po_vrednosti) | O(n log W) |

## Na šta paziti

- **Da li k počinje od nule ili od jedan.** „Treći najmanji“ je na mestu 2. Najviše grešaka za jedan potiče odavde.
- **k-ti najveći** je na mestu `n - k`, kad k počinje od jedan.
- **Jednaki elementi** se broje svaki posebno. Ako se traži k-ti **različit**, duplikate prvo treba ukloniti.
- **Grupa veća od niza.** Kod dva sortirana niza grupa mora da se skrati na dužinu niza, inače se čita van granica.
