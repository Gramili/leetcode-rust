---
title: Skipping duplicates
serbian: Preskakanje duplikata
summary: Kad su jednake vrednosti u sortiranom nizu jedna do druge, ponovljeno rešenje se izbegava jednim poređenjem sa prethodnim brojem.
related: sortiranje, dva-pokazivaca, hashset, niz, dedup, kombinacije, chunk-by, podskupovi, udvostrucavanje
---
## Šta je

Zadatak često traži sve **različite** kombinacije, a u ulazu se iste vrednosti ponavljaju. Tada se ista kombinacija može sastaviti na više načina, od različitih primeraka istog broja.

Jedan izlaz je da se nađe sve, pa da se ponovljeno odbaci. Drugi je da se ponovljeno nikad ni ne napravi. Za to je potreban sortiran niz i jedno poređenje na pravom mestu.

## Osnovni oblik

U sortiranom nizu jednaki brojevi čine grupu. Iz svake grupe se uzme prvi, a ostali se prepoznaju po tome što su jednaki svom prethodniku:

```niz
pre     | 3 1 3 2 1 3
posle   | {1} ~1 {2} {3} ~3 ~3
```

```rust
let mut nums = [3, 1, 3, 2, 1, 3];
nums.sort_unstable();

let mut different = Vec::new();
for i in 0..nums.len() {
    // Prvi element nema prethodnika, zato se prvo proverava i > 0.
    if i > 0 && nums[i] == nums[i - 1] {
        continue;
    }
    different.push(nums[i]);
}
assert_eq!(different, [1, 2, 3]);
```

Redosled uslova je bitan. Operator `&&` ne računa desnu stranu ako je leva netačna, pa se `nums[i - 1]` nikad ne čita za `i = 0`.

## Zašto je tačno

Neka petlja bira prvi broj kombinacije, a ostatak se traži desno od njega. Pretpostavi da na mestima `i - 1` i `i` stoji ista vrednost. Sve što se može sastaviti sa brojem na mestu `i` i brojevima desno od njega, moglo je i sa onim na mestu `i - 1`, jer su isti brojevi i njemu desno. Drugi prolaz zato ne može da donese ništa novo.

Obrnuto ne važi. Prvi u grupi ima jednu mogućnost više: može da se upari sa ostalima **iz svoje grupe**. Otuda najvažnije pravilo:

**Poredi se sa prethodnim, a ne sa sledećim.**

```niz
nums[i] == nums[i - 1] | {-1} ~-1 2
nums[i] == nums[i + 1] | ~-1 (-1) 2
```

U prvom redu se uzima prvo −1, i ono može da se upari sa drugim, pa se nalazi `[-1, -1, 2]`. U drugom redu se prvo −1 preskoči, a drugo desno od sebe ima samo 2. Trojka je izgubljena.

## Isto mesto u kombinaciji, a ne ista vrednost

Jednake vrednosti smeju da stoje u istoj kombinaciji. Ne sme se samo **na istom mestu** dvaput probati ista vrednost, dok je sve pre njega nepromenjeno. Zato svaki nivo petlje ima svoju granicu:

```rust
/// Različiti parovi vrednosti sa dva različita mesta.
fn pairs(mut nums: Vec<i32>) -> Vec<(i32, i32)> {
    nums.sort_unstable();
    let mut result = Vec::new();
    for i in 0..nums.len() {
        if i > 0 && nums[i] == nums[i - 1] {
            continue;
        }
        for j in i + 1..nums.len() {
            // Granica je početak OVE petlje, dakle i + 1, a ne 0.
            if j > i + 1 && nums[j] == nums[j - 1] {
                continue;
            }
            result.push((nums[i], nums[j]));
        }
    }
    result
}

assert_eq!(pairs(vec![2, 1, 2, 2]), [(1, 2), (2, 2)]);
```

Kad bi u drugoj petlji pisalo `j > 0`, par (2, 2) bi bio izgubljen: prvi kandidat za drugi broj jednak je broju na mestu `i`, a to nije ponavljanje, nego drugi primerak. Isti uslov u rekurziji, gde se ponuda prosleđuje kao isečak, crta korak po korak zadatak [Subsets II](problem:0090#vracanje).

## Uz dva pokazivača

Kad poslednja dva broja biraju [dva pokazivača](pojam:dva-pokazivaca), ponavljanje se preskače posle pogotka:

```rust
let nums = [1, 1, 1, 2, 3, 3];
let (mut l, mut r) = (0, nums.len() - 1);
let mut found = Vec::new();

while l < r {
    let sum: i32 = nums[l] + nums[r];
    if sum < 4 {
        l += 1;
    } else if sum > 4 {
        r -= 1;
    } else {
        found.push((nums[l], nums[r]));
        l += 1;
        // Isti levi broj bi tražio isti desni, dakle isti par.
        while l < r && nums[l] == nums[l - 1] {
            l += 1;
        }
    }
}
assert_eq!(found, [(1, 3)]);
```

Dovoljno je pomeriti jednu stranu. Posle toga je levi broj veći, pa je uz stari desni zbir prevelik, i desni se pomera po uobičajenom pravilu. Uslov `l < r` u unutrašnjoj petlji ne sme da se izostavi, jer bi u nizu jednakih brojeva pokazivač izašao van niza.

Ceo postupak se vidi u zadatku [15. 3Sum](problem:0015#dva_pokazivaca), a sa još jednim nivoom u zadatku [18. 4Sum](problem:0018#dva_pokazivaca).

## Preskakanje ili skup

Druga mogućnost je da se sve nađe, a da [HashSet](pojam:hashset) odbaci ponovljeno.

| | Preskakanje | Skup rezultata |
|---|---|---|
| Uslov | niz mora da bude sortiran | radi i bez toga |
| Dodatna memorija | nikakva | čuva rezultat i heš tabelu |
| Ponovljen posao | ne radi se | radi se, pa se odbacuje |
| Opasnost | lako se preskoči previše | kombinacija mora da se uredi pre upisa |

Kad ponavljanja ima mnogo, razlika je velika. Skup rešava posledicu, a preskakanje uklanja uzrok.

## Zašto ne izbaciti duplikate unapred

Metoda [dedup](pojam:dedup) uklanja uzastopne jednake elemente, pa posle sortiranja ostaju samo različiti:

```rust
let mut nums = vec![-1, 2, -1, 0];
nums.sort_unstable();
nums.dedup();

assert_eq!(nums, [-1, 0, 2]);
```

Za kombinacije je to previše. Trojka `[-1, -1, 2]` je ispravna jer −1 postoji dvaput, a posle `dedup` postoji samo jednom. Metoda je na mestu kad se svaka vrednost sme upotrebiti najviše jednom, ili kad se broj pojavljivanja čuva posebno.

## Kada ne pomaže

- **Kad se traže indeksi.** Iste vrednosti sa različitih mesta tada jesu različita rešenja.
- **Kad se broje načini.** I tada se svaki primerak računa, pa se broj pojavljivanja množi umesto da se preskače.
- **Kad redosled niza mora da ostane.** Bez sortiranja jednaki brojevi nisu jedan do drugog, i poređenje sa prethodnim ne govori ništa. Pravilo „ista vrednost na isto mesto samo jednom“ i dalje važi, ali ga proverava skup; vidi sledeći odeljak.
- **Kad se traži samo najbolji zbir.** Ponovljen zbir ne kvari rezultat, kao u zadatku [16. 3Sum Closest](problem:0016#dva_pokazivaca).

## Kad niz ne sme da se uredi

Podniz mora da zadrži redosled iz niza, pa bi sortiranje dodalo i podnizove kojih nema. Tada postoje dva oblika istog pravila:

- **Skup probanih za svako mesto.** Svaki poziv rekurzije ima svoj skup, i vrednost koja je u njemu se preskače. Od svih mesta na kojima isti podniz može da stoji ostaju najlevlja.
- **Broj jednak poslednjem uzetom ne sme da se preskoči.** Skup nije potreban, a ostaju najdesnija mesta.

```rust
/// Različiti podnizovi, svaki tačno jednom, bez sortiranja i bez skupa.
fn subsequences(rest: &[i32], chosen: &mut Vec<i32>, found: &mut Vec<Vec<i32>>) {
    let Some((&x, rest)) = rest.split_first() else {
        found.push(chosen.clone());
        return;
    };
    let last = chosen.last().copied();
    chosen.push(x);
    subsequences(rest, chosen, found);
    chosen.pop();
    if last != Some(x) {
        subsequences(rest, chosen, found);
    }
}

let mut found = Vec::new();
subsequences(&[1, 2, 1], &mut Vec::new(), &mut found);
found.sort();
let expected: [&[i32]; 7] = [&[], &[1], &[1, 1], &[1, 2], &[1, 2, 1], &[2], &[2, 1]];
assert_eq!(found, expected);
```

Oba oblika, sa dokazom, crta zadatak [Non-decreasing Subsequences](problem:0491#probano_na_mestu).

## Zamke

- Poređenje sa sledećim umesto sa prethodnim.
- Granica `j > 0` umesto `j > i + 1` u unutrašnjoj petlji.
- Niz nije sortiran, pa kod radi na nekim primerima, a na drugim ne.
- Preskakanje pre nego što je pogodak upisan.

Najbolja provera su nizovi sa samo jednom vrednošću, kao `[0, 0, 0]`. Na njima svaka od ovih grešaka izađe na videlo.

U zadatku [Combination Sum II](problem:0040#vracanje) isto pravilo važi na svakom nivou rekurzije.

U zadatku [Permutations II](problem:0047#oznake) uslov ima i treći deo: levi jednak broj mora još da bude slobodan.

Isto pravilo radi i bez sortiranja, kad su iste vrednosti već jedna do druge, a red ne sme da se menja. U zadatku [Remove Invalid Parentheses](problem:0301#dve_strane) se iz niza istih zagrada brišu uvek prve, pa nijedan tekst ne nastane dvaput.
