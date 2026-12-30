---
title: Meet in the middle
serbian: Susret na sredini
summary: Podeli izbore na dva dela, nabroji svaki posebno, pa spoji parove koji zajedno daju traženo. Od 2ⁿ mogućnosti ostane oko 2^(n/2).
related: gruba-sila, vracanje-unazad, binarna-pretraga, dvosmerna-pretraga-u-sirinu, trazenje-dopune, podskupovi, odsecanje, dva-pokazivaca
---
## Ideja

[Gruba sila](pojam:gruba-sila) nad n izbora prođe kroz sve kombinacije, a njih je 2ⁿ ili više. Ako se izbori podele na dve polovine, svaka ima samo 2^(n/2) kombinacija. Ostaje da se nađe koja leva ide uz koju desnu, a da se ne probaju svi parovi.

To može kad se rezultat **sabira iz dva dela**: za levi deo se zna koliko još nedostaje, pa se u spisku desnih delova traži baš ta vrednost. To je isti potez kao [traženje dopune](pojam:trazenje-dopune) u zadatku [Two Sum](problem:0001), samo što su „brojevi“ ovde zbirovi cele polovine.

| n | sve kombinacije, 2ⁿ | dve polovine, 2 · 2^(n/2) |
|---|---|---|
| 20 | 1.048.576 | 2.048 |
| 40 | oko 10¹² | 2.097.152 |

## Primer: podskup sa zadatim zbirom

```rust
/// Zbirovi svih podskupova.
fn sums(numbers: &[i64]) -> Vec<i64> {
    let mut all = vec![0];
    for x in numbers {
        // svaki dosadašnji zbir, bez x i sa njim
        let with: Vec<i64> = all.iter().map(|sum| sum + x).collect();
        all.extend(with);
    }
    all
}

/// Koliko podskupova ima zbir `target`?
fn count(numbers: &[i64], target: i64) -> usize {
    let (left, right) = numbers.split_at(numbers.len() / 2);
    let mut right = sums(right);
    right.sort_unstable();
    (sums(left).iter())
        .map(|sum| {
            let need = target - sum;
            let from = right.partition_point(|&r| r < need);
            let to = right.partition_point(|&r| r <= need);
            to - from
        })
        .sum()
}

let numbers = [3, 34, 4, 12, 5, 2];
assert_eq!(count(&numbers, 9), 2); // 4 + 5 i 3 + 4 + 2
assert_eq!(count(&numbers, 30), 0);

let all = sums(&numbers);
assert_eq!(all.iter().filter(|&&s| s == 9).count(), 2); // gruba sila
```

Za levi zbir 7 (od 3 i 4) i cilj 9 nedostaje 2, a u uređenom spisku desnih zbirova se ona nađe polovljenjem:

```niz
desni zbirovi | 0 {2} 5 7 12 14 17 19
nedostaje     | {2}
```

## Zašto je tačno

Svaki izbor se na tačno jedan način deli na levi i desni deo. Petlja prođe kroz sve leve delove, a za svaki nađe **sve** desne koji ga dopunjavaju. Zato se nijedan izbor ne izgubi i ne broji dvaput.

## Uslov: delovi moraju da budu nezavisni

Vrednost desnog dela ne sme da zavisi od toga šta je izabrano levo. Kod zbira podskupa to važi samo po sebi. Kod drugih zadataka mesto preseka mora da se bira pažljivo.

U zadatku [Expression Add Operators](problem:0282#susret) se između cifara stavljaju znaci. Presek ispred puta ne valja, jer `*3` nema svoju vrednost dok se ne zna šta je levo. Zato se seče samo ispred plusa ili minusa, a početak uvek sadrži ceo poslednji sabirak.

Najčistiji slučaj je [4Sum II](problem:0454#dve_polovine): po jedan broj iz četiri niza, zbir nula. Polovine su nezavisne same po sebi, a posao padne sa n⁴ na n². Pošto se broje izbori, tabela uz zbir pamti **koliko** parova ga daje.

Presek ne mora da bude na pola. Kad jedna strana raste brže od druge, ili se skuplje obrađuje, pomeri se tako da obe koštaju približno isto.

## Kako se traži drugi deo

- **Uređen spisak i [binarna pretraga](pojam:binarna-pretraga).** Jednake vrednosti stoje jedna do druge, pa se lako uzmu sve. Radi i za pitanje „najbliže cilju“.
- **Heš mapa** od vrednosti ka izborima. Samo za tačno poklapanje.
- **[Dva pokazivača](pojam:dva-pokazivaca)**, kad se oba spiska urede: levi ide naviše, desni naniže.

## Cena je memorija

Vraćanje unazad troši memoriju srazmernu dubini, a ovde ceo spisak jedne strane mora da stane. Za n = 40 je to oko milion zbirova, a za n = 60 već milijarda. Memorija je zato obično ono što prvo ograniči ovu metodu.

## Srodno

[Dvosmerna pretraga u širinu](pojam:dvosmerna-pretraga-u-sirinu) je ista zamisao u grafu: umesto jednog talasa do cilja, dva koja se sretnu na pola puta.

## Kada ne pomaže

- **Malo izbora.** Za nekoliko članova je priprema spiska skuplja od same pretrage.
- **Male cele vrednosti.** Za zbir do nekoliko hiljada je [problem ranca](pojam:problem-ranca) polinomski, dakle mnogo bolji.
- **Dobro odsecanje.** Kad se većina grana odbaci rano, obično [vraćanje unazad](pojam:vracanje-unazad) prođe kroz manje mogućnosti nego što ima jedna polovina.
- **Skoro svaki par je odgovor.** Tada posao određuje broj odgovora, a njega nijedna podela ne smanjuje.
