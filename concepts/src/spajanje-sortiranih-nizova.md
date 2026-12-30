---
title: Merging sorted arrays
serbian: Spajanje sortiranih nizova
summary: Od dva uređena niza napravi jedan, tako što se uvek porede samo dva početka.
related: dva-pokazivaca, sortiranje, podeli-pa-vladaj, binaryheap, povezana-lista, dodavanje-na-kraj-liste
---
## Ideja

Date su dve uređene gomile karata, najmanja je gore. Da bi se dobila jedna uređena gomila, ne treba ih mešati. Pogledaju se dve gornje karte, manja ide na novu gomilu, i tako dok se jedna ne isprazni. Ostatak druge se samo doda na kraj.

Najmanji od svih elemenata je sigurno na početku jednog od dva niza, jer sve ostalo stoji iza nečeg manjeg ili jednakog. Zato kandidata ima samo **dva**, ma koliko nizovi bili dugi.

```niz
a | (1) 4 6
b | (2) 3 9
rezultat | _ _ _ _ _ _
```

```niz
a | ~1 (4) 6
b | (2) 3 9
rezultat | {1} _ _ _ _ _
```

```niz
a | ~1 (4) 6
b | ~2 ~3 (9)
rezultat | {1} {2} {3} _ _ _
```

## Kod

To su [dva pokazivača](pojam:dva-pokazivaca), samo svaki ide po svom nizu:

```rust
fn merge(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut out = Vec::with_capacity(a.len() + b.len());
    let (mut i, mut j) = (0, 0);
    while i < a.len() && j < b.len() {
        if a[i] <= b[j] {
            out.push(a[i]);
            i += 1;
        } else {
            out.push(b[j]);
            j += 1;
        }
    }
    // Bar jedan ostatak je prazan, pa se stvarno dodaje samo drugi.
    out.extend_from_slice(&a[i..]);
    out.extend_from_slice(&b[j..]);
    out
}

assert_eq!(merge(&[1, 4, 6], &[2, 3, 9]), [1, 2, 3, 4, 6, 9]);
assert_eq!(merge(&[], &[5, 7]), [5, 7]);
assert_eq!(merge(&[], &[]), []);
```

## Zašto je tačno

Posle svakog koraka važe dve tvrdnje: rezultat je uređen, i ništa u njemu nije veće od onoga što je ostalo. Na početku je rezultat prazan, pa obe važe. Korak dodaje najmanji od preostalih, pa važe i posle njega.

Kad se jedan niz isprazni, ostatak drugog je uređen i nije manji ni od čega u rezultatu. Zato se dodaje bez ijednog poređenja.

## Koliko košta

Svako poređenje smesti jedan element, pa ih je najviše m + n − 1. Vreme je **O(m + n)**. Nizovima treba i O(m + n) memorije za rezultat, jer se elementi negde moraju prepisati.

Kod [povezanih lista](pojam:povezana-lista) memorija nije potrebna: čvorovi ostaju gde jesu, a menjaju se samo veze. To je zadatak [Merge Two Sorted Lists](problem:0021#zamena).

## Spajanje bez dodatnog niza

Nekad prvi niz ima dovoljno praznog mesta na kraju za oba, kao u zadatku [Merge Sorted Array](problem:0088#od_kraja). Ako bi se pisalo od početka, pregazili bi se elementi koji još nisu pročitani. Zato se ide **od kraja**, i uvek se upisuje veći:

```niz
početak | 1 4 (6) _ _ [_]
b | 2 3 (9)
posle 1 koraka | 1 4 (6) _ [_] {9}
posle 2 koraka | 1 (4) ~6 [_] {6} {9}
```

```rust
/// Prvih m mesta u a je popunjeno, a iza njih ima mesta za ceo b.
fn merge_into(a: &mut [i32], mut m: usize, b: &[i32]) {
    let mut n = b.len();
    while n > 0 {
        // Mesto m + n - 1 je uvek ili prazno ili već pročitano.
        if m > 0 && a[m - 1] > b[n - 1] {
            a[m + n - 1] = a[m - 1];
            m -= 1;
        } else {
            a[m + n - 1] = b[n - 1];
            n -= 1;
        }
    }
}

let mut a = [1, 4, 6, 0, 0, 0];
merge_into(&mut a, 3, &[2, 3, 9]);
assert_eq!(a, [1, 2, 3, 4, 6, 9]);
```

Ako se prvo potroši `b`, ostatak niza `a` je već na svom mestu, pa petlja sme da stane.

## Više od dva niza

Za k nizova postoje tri puta, i sva tri su prikazana u zadatku [Merge k Sorted Lists](problem:0023#poredjenje):

| Način | Vreme | Napomena |
|---|---|---|
| Jedan po jedan, na isti rezultat | O(k · n) | prvi elementi se prelaze iznova |
| [Hip](pojam:binaryheap) sa k početaka | O(n log k) | radi i kad podaci tek stižu |
| U parovima, pa dobijene u parovima | O(n log k) | bez dodatne memorije kod lista |

Treći način, primenjen na nizove od po jednog elementa, jeste **sortiranje spajanjem**. Opisan je na stranici [Podeli pa vladaj](pojam:podeli-pa-vladaj).

Nizovi ne moraju ni da postoje unapred. U zadatku [Ugly Number II](problem:0264#tri_pokazivaca) se spajaju dvostruki, trostruki i petostruki članovi niza koji upravo nastaje. Isti broj tamo stiže iz više nizova, pa se pomera **svaki** pokazivač koji ga je dao.

Kad treba samo prvih k članova spoja, hip staje posle k koraka. Ako se uz to zna da i počeci nizova rastu, ne mora ni da počne sa svima: naredni niz se otvara tek kad je uzet početak prethodnog. Tako rade [Find K Pairs with Smallest Sums](problem:0373#gomila) i [Kth Smallest Element in a Sorted Matrix](problem:0378#gomila).

## Isti hod, drugo pitanje

Kad se po dva uređena niza ide istovremeno, ne mora da se pravi spoj. Istim hodom se nalaze:

- **[presek](pojam:presek-skupova)**: zapiši samo kad su dva početka jednaka, pa pomeri oba;
- **razlika**: zapiši početak prvog kad je manji od početka drugog;
- **medijana**: broj korake i stani na pola, kao u zadatku [4](problem:0004#dva_pokazivaca).

```rust
use std::cmp::Ordering;

fn intersection(a: &[i32], b: &[i32]) -> Vec<i32> {
    let (mut i, mut j, mut out) = (0, 0, Vec::new());
    while i < a.len() && j < b.len() {
        match a[i].cmp(&b[j]) {
            Ordering::Less => i += 1,
            Ordering::Greater => j += 1,
            Ordering::Equal => {
                out.push(a[i]);
                i += 1;
                j += 1;
            }
        }
    }
    out
}

assert_eq!(intersection(&[1, 3, 4, 8], &[3, 8, 9]), [3, 8]);
```

## Na šta paziti

- **Oba ulaza moraju da budu uređena istim redom.** Nad neuređenim se ne prijavljuje greška, samo je rezultat pogrešan.
- **Ostatak.** Glavna petlja staje čim se jedan niz potroši. Ako se zaboravi dodavanje ostatka, nestaju poslednji elementi.
- **Jednaki elementi.** Uslov `<=` uzima prvo iz prvog niza, pa je spajanje stabilno. Sa `<` je spisak brojeva isti, ali jednaki menjaju redosled.
- **Kad ne pomaže.** Ako je jedan niz vrlo kratak, a drugi dugačak, brže je za svaki kratki element naći mesto [binarnom pretragom](pojam:binarna-pretraga).
