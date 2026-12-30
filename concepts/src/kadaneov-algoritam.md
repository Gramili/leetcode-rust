---
title: Kadane's algorithm
serbian: Kadaneov algoritam
summary: Najveći zbir neprekidnog dela niza u jednom prolazu: za svako mesto se pamti samo najbolji zbir koji se tu završava.
related: prefiksni-zbirovi, dinamicko-programiranje, fold, pohlepni-izbor, klizni-prozor, podeli-pa-vladaj, dp-sa-stanjima, dva-prolaza-u-suprotnim-smerovima
---
## Ideja

Traži se neprekidan deo niza sa najvećim zbirom. Delova ima oko n²/2, pa se ne mogu svi pregledati. Umesto pitanja „koji je deo najbolji“ postavlja se uže: koliki je najbolji zbir dela koji se **završava baš ovde**?

Za to postoje samo dve mogućnosti. Deo je ili sam sadašnji broj, ili je sadašnji broj dodat na najbolji deo koji se završava na prethodnom mestu. Drugo se isplati samo ako je taj prethodni zbir veći od nule.

```niz
niz             | -2 1 -3 4 -1 2 1 -5 4
završava se tu  | -2 1 -2 4 3 5 {6} 1 5
najbolje dovde  | -2 1 1 4 4 5 {6} 6 6
```

```rust
fn max_sub_array(nums: &[i32]) -> i32 {
    let (mut best, mut ending) = (i32::MIN, 0);
    for &x in nums {
        ending = ending.max(0) + x; // nastavi, ili kreni od x
        best = best.max(ending);
    }
    best
}

assert_eq!(max_sub_array(&[-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
assert_eq!(max_sub_array(&[5, 4, -1, 7, 8]), 23);
```

Svaki deo negde mora da se završi. Ako se za svaki mogući kraj zna najbolji, najveći među njima je odgovor.

## Zašto sme da se odbaci negativan zbir

Neka je najbolji zbir do prethodnog mesta −3. Bilo koji deo koji bi ga uključio imao bi za 3 manji zbir nego isti taj deo bez njega. To ne zavisi od brojeva koji tek dolaze, pa odluka nikad ne mora da se ispravlja.

Važno je šta se **ne** odbacuje. Jedan negativan broj ne prekida deo. U gornjem primeru je −1 između 4 i 2 ostao, jer je zbir posle njega i dalje bio pozitivan. Prekida se tek kad ceo zbir padne ispod nule.

## Koji je to postupak

To je [dinamičko programiranje](pojam:dinamicko-programiranje) u najmanjem obliku. Tabela bi imala po jedno polje za svako mesto, ali polje zavisi samo od prethodnog, pa je dovoljan jedan broj.

Ista vrednost može da se dobije i drugačije: to je [zbir od početka](pojam:prefiksni-zbirovi) umanjen za najmanji raniji takav zbir. U zadatku [Maximum Subarray](problem:0053#kadane) su upoređena oba zapisa, i još dva načina.

Kad postoji i gornja granica za zbir, postupak sam ne daje odgovor, ali daje dobru procenu: ako najveći zbir staje u granicu, on je rešenje, a ako nije bolji od već nađenog, taj niz ne treba ni gledati. Tako radi [Max Sum of Rectangle No Larger Than K](problem:0363#kadane_pa_spajanje).

## Kad je potreban i sam deo

Pamti se gde je poslednji put krenulo ispočetka. Kad se nađe bolji zbir, zapišu se oba kraja:

```rust
use std::ops::Range;

fn best_range(nums: &[i32]) -> Range<usize> {
    let (mut best, mut range) = (i32::MIN, 0..0);
    let (mut ending, mut start) = (0, 0);

    for (i, &x) in nums.iter().enumerate() {
        if ending < 0 {
            (ending, start) = (0, i); // stari deo samo smeta
        }
        ending += x;
        if ending > best {
            (best, range) = (ending, start..i + 1);
        }
    }
    range
}

let nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
assert_eq!(best_range(&nums), 3..7);
assert_eq!(nums[best_range(&nums)], [4, -1, 2, 1]);
```

## Srodni zadaci

**Najmanji zbir.** Zameni se `max` sa `min`. Isto se dobije i kad se svim brojevima okrene znak.

**Kružni niz.** Deo sme da pređe sa kraja na početak. Tada ono što je **izostavljeno** čini običan neprekidan deo, pa je odgovor ukupan zbir umanjen za najmanji zbir dela. Poseban slučaj su svi negativni brojevi, gde bi se izostavilo sve.

**Najveći proizvod.** Negativan broj menja znak, pa najmanji proizvod može jednim korakom da postane najveći. Zato se nose oba:

```rust
fn max_product(nums: &[i32]) -> i32 {
    let (mut best, mut high, mut low) = (i32::MIN, 1, 1);
    for &x in nums {
        let (a, b) = (high * x, low * x);
        high = x.max(a).max(b);
        low = x.min(a).min(b);
        best = best.max(high);
    }
    best
}

assert_eq!(max_product(&[2, 3, -2, 4]), 6);
assert_eq!(max_product(&[-2, 3, -4]), 24);
```

Ovo je [DP sa stanjima](pojam:dp-sa-stanjima) sa dva stanja. Zadatak [Maximum Product Subarray](problem:0152#najveci_i_najmanji) ga prikazuje korak po korak, i poredi ga sa rešenjem bez stanja: proizvodi od [oba kraja niza](problem:0152#od_pocetka_i_kraja), ispočetka posle svake nule. To drugo je u merenju bilo brže, jer dva proizvoda ne čekaju jedan drugog.

**Kupi pa prodaj.** Iz cena se naprave dnevne razlike. Zarada od kupovine do prodaje je zbir razlika između ta dva dana, dakle najbolji deo tog niza.

## Složenost

Vreme je O(n), memorija O(1). Bolje ne može, jer svaki broj utiče na odgovor i mora da se pročita.

## Kada ne pomaže

- **Uslov nije samo najveći zbir.** Za zbir tačno k, ili za najkraći deo sa zbirom bar k, potrebni su prefiksni zbirovi uz još neku strukturu.
- **Delova ima više.** Za najviše k delova koji se ne preklapaju potrebna je prava tabela.
- **Niz se menja između pitanja.** Svako pitanje bi tražilo nov prolaz. Tada pomaže [podeli pa vladaj](pojam:podeli-pa-vladaj), sa odgovorima delova sačuvanim u stablu.

## Na šta paziti

- **Početna vrednost.** Ako `best` krene od nule, niz samih negativnih brojeva vrati 0. To je tačno samo ako je dozvoljen i prazan deo.
- **Prekoračenje.** Zbir može da bude veći od svakog pojedinačnog broja. Za niz od 100.000 brojeva do 10.000 je najviše milijarda, i staje u `i32`.
