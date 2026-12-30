---
title: Prefix sums
serbian: Prefiksni zbirovi
summary: Zbirovi od početka niza do svakog mesta. Zbir bilo kog dela je tada razlika dva broja.
related: prefiksni-zbirovi-u-tabeli, niz-razlika, kadaneov-algoritam, prefiksni-proizvodi, prefiksni-maksimumi, scan, trazenje-dopune, hashmap, klizni-prozor, niz, fold, fenvikovo-stablo, segmentno-stablo
---
## Ideja

Neka je `P[k]` zbir prvih k brojeva. Zbir dela od mesta a do mesta b, bez samog b, dobija se jednim oduzimanjem, jer se zajednički početak poništi:

```niz
niz  | 3 1 4 1 5 9
P    | 0 3 4 8 9 14 23
```

Zbir brojeva 4, 1, 5 (mesta 2, 3 i 4) je `P[5] − P[2]`, dakle 14 − 4 = 10.

```rust
fn prefix_sums(nums: &[i32]) -> Vec<i64> {
    let mut sums = Vec::with_capacity(nums.len() + 1);
    let mut sum = 0;
    sums.push(0); // zbir nula brojeva
    for &x in nums {
        sum += i64::from(x);
        sums.push(sum);
    }
    sums
}

let sums = prefix_sums(&[3, 1, 4, 1, 5, 9]);
assert_eq!(sums, [0, 3, 4, 8, 9, 14, 23]);
assert_eq!(sums[5] - sums[2], 10); // 4 + 1 + 5
assert_eq!(sums[6] - sums[0], 23); // ceo niz
```

Priprema je O(n), a posle nje svako pitanje za zbir dela košta O(1), ma koliko deo bio dug. U svom najčistijem obliku, kao struktura koja se jednom pripremi pa odgovara na pitanja, ovo je zadatak [Range Sum Query](problem:0303#prefiksi).

## Zašto nula na početku

Zbirova ima za jedan više nego brojeva. Najlakše ih je zamisliti kao da stoje **između** brojeva: pre prvog, između prvog i drugog, i tako do mesta iza poslednjeg. Deo je tada ono što je između dve granice.

Bez početne nule bi deo koji počinje na mestu 0 bio poseban slučaj, a to je najčešća greška u ovoj tehnici.

## Pitanje o delu postaje pitanje o dva broja

Pravi dobitak nije samo brzo sabiranje. Uslov za deo niza se pretvara u uslov za **par** brojeva, a parove znamo da tražimo.

**Najveći zbir dela** postaje najveća razlika između jednog zbira i nekog ranijeg. Za svaki kraj je dovoljan najmanji raniji zbir, i on se održava usput:

```rust
fn max_sub_array(nums: &[i32]) -> i32 {
    let (mut sum, mut lowest, mut best) = (0, 0, i32::MIN);
    for &x in nums {
        sum += x;
        best = best.max(sum - lowest);
        lowest = lowest.min(sum);
    }
    best
}

assert_eq!(max_sub_array(&[-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
```

Niz `P` se ovde i ne pravi. To je rešenje izabrano u zadatku [Maximum Subarray](problem:0053#najmanji_pre), a srodno je [Kadaneovom algoritmu](pojam:kadaneov-algoritam).

**Broj delova sa zbirom tačno k** postaje [traženje dopune](pojam:trazenje-dopune): koliko je ranijih zbirova jednako `sum − k`? Raniji se broje u [mapi](pojam:hashmap):

```rust
use std::collections::HashMap;

fn count_with_sum(nums: &[i32], k: i32) -> i32 {
    let mut seen = HashMap::from([(0, 1)]); // zbir pre prvog broja
    let (mut sum, mut count) = (0, 0);
    for &x in nums {
        sum += x;
        count += seen.get(&(sum - k)).copied().unwrap_or(0);
        *seen.entry(sum).or_insert(0) += 1;
    }
    count
}

assert_eq!(count_with_sum(&[1, 2, 3], 3), 2); // [1, 2] i [3]
assert_eq!(count_with_sum(&[1, -1, 0], 0), 3);
```

Isto radi i na **putu kroz stablo**, od pretka ka potomku: u mapi tada smeju da budu samo zbirovi predaka, pa se pri povratku iz čvora njegov zbir skida. Vidi [Path Sum III](problem:0437#tabela-zbirova).

**Najduži deo sa zbirom tačno k** pita isto, ali se u mapi umesto broja pamti **prvo** mesto svakog zbira, jer raniji početak znači duži deo: [Maximum Size Subarray Sum Equals k](problem:0325#mapa).

**Broj delova sa zbirom u opsegu** mapa više ne rešava, jer traženih ranijih zbirova ima mnogo. Tada se broje parovi, uz [sortiranje spajanjem](pojam:sortiranje-spajanjem): [Count of Range Sum](problem:0327#spajanje).

**Deo čiji je zbir deljiv sa k** postaje pitanje da li su dva zbira dala isti ostatak.

Kad su svi brojevi pozitivni, zbirovi rastu, pa se najbliži dovoljan kraj može naći i [binarnom pretragom](pojam:binarna-pretraga). Tako radi jedno od rešenja zadatka [Minimum Size Subarray Sum](problem:0209#prefiksi). Čim se pojavi negativan broj, zbirovi više nisu uređeni i pretraga ne sme da se koristi.

## Tabela umesto niza

Isto radi i u dve dimenzije. `P[r][c]` je zbir pravougaonika od gornjeg levog ugla. Zbir bilo kog pravougaonika se dobija od četiri takva broja: oduzmu se gornji i levi višak, a ugao koji je oduzet dvaput se vrati. Dokaz, obrnuti postupak i primene su na stranici [2D prefix sums](pojam:prefiksni-zbirovi-u-tabeli), a zadatak je [Range Sum Query 2D](problem:0304#uglovi).

```rust
let m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
let mut p = [[0; 4]; 4];
for r in 0..3 {
    for c in 0..3 {
        p[r + 1][c + 1] = m[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c];
    }
}

// Donji desni kvadrat 2 × 2: 5 + 6 + 8 + 9.
assert_eq!(p[3][3] - p[1][3] - p[3][1] + p[1][1], 28);
```

## Obrnuto: niz razlika

Ako se mnogo puta nekom delu niza dodaje isti broj, a čita se tek na kraju, radi se suprotno. Na početak dela se upiše +v, odmah iza kraja −v, i na kraju se naprave prefiksni zbirovi. Svaka izmena tako košta O(1), bez obzira na dužinu dela. Postupak ima i svoju stranicu, [Difference array](pojam:niz-razlika).

```rust
let mut change = [0; 6];
for (from, to, v) in [(0, 3, 2), (2, 5, 10)] {
    change[from] += v;
    change[to] -= v; // mesto odmah iza dela
}
let result: Vec<i32> = change
    .iter()
    .scan(0, |sum, &d| {
        *sum += d;
        Some(*sum)
    })
    .collect();
assert_eq!(result[..5], [2, 2, 12, 10, 10]);
```

## Za šta sve važi

Potrebno je da operacija može da se poništi. Zbir može, oduzimanjem. Isključivo ili (`^`) takođe, jer poništava samo sebe. Najveći broj ne može: iz najvećeg do mesta a i najvećeg do mesta b se ne vidi najveći između njih. Zato [prefiksni maksimumi](pojam:prefiksni-maksimumi) odgovaraju samo na pitanja od početka niza.

Proizvod je između: poništava se deljenjem, ali samo dok nema nule. Kad ne sme da se deli, račun se vodi sa oba kraja; vidi [prefiksni proizvodi](pojam:prefiksni-proizvodi).

## Kada ne pomaže

- **Niz se menja.** Promena jednog broja menja sve kasnije zbirove, dakle O(n). Tada se koristi [Fenvikovo](pojam:fenvikovo-stablo) ili [segmentno stablo](pojam:segmentno-stablo); poređenje je u zadatku [Range Sum Query - Mutable](problem:0307#poredjenje).
- **Svi brojevi su pozitivni i traži se jedan deo.** [Klizni prozor](pojam:klizni-prozor) često radi bez dodatne memorije.
- **Pitanje je samo jedno.** Običan zbir je dovoljan.

## Na šta paziti

- **Prekoračenje.** Zbir od početka može da bude mnogo veći od zbira traženog dela. Za duge nizove uzmi `i64`.
- **Redosled u petlji.** Prvo se koristi ono što je zapamćeno, pa se tek onda dodaje sadašnji zbir. Obrnuto bi brojalo i prazan deo.
- **Granice.** Dogovori se da deo ide od a do b **bez** b. Tada je razlika `P[b] − P[a]`, i nigde nema dodavanja jedinice.
- **Decimalni brojevi.** Oduzimanje dva velika, bliska zbira gubi tačnost.
