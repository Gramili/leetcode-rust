---
title: Forward and backward passes
serbian: Dva prolaza u suprotnim smerovima
summary: Uslov koji gleda na obe strane razloži se na dva jednostrana. Jedan prolaz sleva reši levu stranu, drugi zdesna desnu, i rezultati se spoje.
related: prefiksni-maksimumi, prefiksni-proizvodi, prefiksni-zbirovi, pohlepni-izbor, dinamicko-programiranje, dva-pokazivaca, najblizi-manji, niz, rev
---
## Ideja

Neki uslovi za mesto i gledaju na obe strane odjednom: „veći od oba suseda“, „najviši stub levo i najviši desno“, „najbolja trgovina pre i najbolja posle“. Jednim prolazom sleva se tako nešto teško računa, jer u trenutku kad se stigne do mesta i, desna strana još nije pročitana.

Trik je da se uslov rastavi na dva dela, od kojih svaki gleda **samo na jednu stranu**:

- prolaz sleva nadesno računa sve što zavisi od levog dela niza;
- prolaz zdesna nalevo računa sve što zavisi od desnog dela;
- na kraju se za svako mesto dva broja spoje, najčešće sa `max`, `min` ili zbirom.

Svaki prolaz je jednostavan, jer gleda u smeru u kom je sve već poznato. Zajedno su O(n), umesto O(n²) koliko bi koštalo da svako mesto gleda na obe strane iznova.

## Primer: bombone

U zadatku [Candy](problem:0135#dva_prolaza) dete sa većom ocenom od suseda mora da dobije više bombona od njega. Pravilo važi za levog **i** za desnog suseda. Prolaz sleva poštuje samo levog: ko je bolji od levog suseda, dobije jednu više od njega. Prolaz zdesna isto to radi za desnog, ali uzima veći od dva broja, da ne pokvari ono što je prvi prolaz postigao.

```niz
ocene          | 1 3 4 5 2
sleva          | 1 2 3 [4] 1
zdesna         | 1 1 1 (2) 1
veće od dva    | 1 2 3 {4} 1
```

Ocena 5 je vrh: sleva traži bar 4 (jer je 4 pre nje dobilo 3), a zdesna bar 2. Uzima se 4.

```rust
fn candy(ratings: &[i32]) -> i32 {
    let n = ratings.len();
    let mut candies = vec![1; n];
    // Sleva: samo levi sused.
    for i in 1..n {
        if ratings[i] > ratings[i - 1] {
            candies[i] = candies[i - 1] + 1;
        }
    }
    // Zdesna: desni sused, bez smanjivanja onoga sleva.
    for i in (0..n.saturating_sub(1)).rev() {
        if ratings[i] > ratings[i + 1] {
            candies[i] = candies[i].max(candies[i + 1] + 1);
        }
    }
    candies.iter().sum()
}

assert_eq!(candy(&[1, 0, 2]), 5);
assert_eq!(candy(&[1, 3, 4, 5, 2]), 11);
assert_eq!(candy(&[5]), 1);
```

## Zašto je tačno

Posle prvog prolaza svako mesto ima najmanju vrednost koja zadovoljava **levi** uslov. To se vidi indukcijom sleva: vrednost mesta i zavisi samo od mesta i − 1, a ono je već konačno.

Drugi prolaz radi isto zdesna, ali vrednost samo povećava. Povećanje nikad ne kvari levi uslov kod mesta i, jer se za njega traži „bar onoliko“. Može li da pokvari levi uslov kod mesta i + 1, koji traži da i + 1 ima više od i? Ne: mesto i raste samo kad je bolje od i + 1, a tada i + 1 nije bolje od i, pa taj uslov ni ne postoji. Mesto i + 1 je obrađeno **pre** mesta i i više se ne menja. Zato je na kraju svaki uslov ispunjen. A pošto je svaka vrednost najveća od dve donje granice, ni jedna ne može da bude manja.

Ključ je da su dve granice nezavisne: leva ne zavisi od rezultata desne, i obrnuto. Kad bi zavisile, dva prolaza ne bi bila dovoljna.

## Tri oblika iste ideje

1. **Dva niza, pa spajanje.** `left[i]` i `right[i]` se računaju posebno, pa `result[i] = f(left[i], right[i])`. Najlakše za proveru, ali troši dva niza. Kod [Trapping Rain Water](problem:0042#maksimumi) to su najviši stub levo i najviši stub desno, a voda je `min(levo, desno) − visina`.
2. **Jedan niz, drugi prolaz ga dopuni.** Kao u primeru gore: drugi prolaz odmah spaja i ne pamti svoj broj. Kad treba samo ukupan zbir, i on se računa u drugom prolazu.
3. **Jedan niz i jedan broj.** Kod [Best Time to Buy and Sell Stock III](problem:0123#dva_prolaza) prvi prolaz zapiše najbolju zaradu levo od svake granice, a drugi ide zdesna sa jednim brojem i odmah traži najbolji zbir.

Dva prolaza ne moraju ni da idu jedan za drugim. Kod [Maximum Product Subarray](problem:0152#od_pocetka_i_kraja) se u istom krugu množi sleva i zdesna: najbolji deo uvek dodiruje bar jednu ivicu svog dela između nula, pa su dovoljni proizvodi od leve i do desne ivice. Dva proizvoda ne zavise jedan od drugog, pa ih procesor računa istovremeno.

Isto rade i [prefiksni maksimumi](pojam:prefiksni-maksimumi) i [prefiksni zbirovi](pojam:prefiksni-zbirovi) kad se računaju sa oba kraja. Proizvod svih ostalih brojeva bez deljenja je još jedan primer: proizvod levo puta proizvod desno. Kod [Product of Array Except Self](problem:0238#u_mestu) drugi prolaz dovršava ono što je prvi zapisao u isti niz; opšti oblik je na stranici [Prefiksni proizvodi](pojam:prefiksni-proizvodi).

Kad se traži najmanji od svih osim jednog, ova dva prolaza rade, ali nisu neophodna: dovoljna su dva najmanja broja. Obe varijante su u zadatku [Paint House II](problem:0265#sa_obe_strane).

## Kada ne pomaže

- Kad vrednost na mestu zavisi od **konačnih** vrednosti obe strane, koje se i same menjaju. Tada dva prolaza ne konvergiraju, i treba ponavljati do stabilnog stanja ili obrađivati redom po nekom ključu (kod Candy, [po oceni](problem:0135#po_oceni)).
- Kad je niz kružan. Prolaz sleva tada ne zna šta je levo od mesta 0. Ponekad pomaže da se niz pročita dvaput, ponekad drugačija ideja; kod [Gas Station](problem:0134#najniza_tacka) se krug „preseče“ na najnižoj tački zbira.
- Kad drugi prolaz može da se zameni brojanjem. Kod Candy dužina pada određuje sve bombone u njemu, pa se ceo zadatak reši [jednim prolazom](problem:0135#nagibi), bez niza.

## Zamke

- **Drugi prolaz mora da uzme `max`, a ne da prepiše.** `candies[i] = candies[i + 1] + 1` bi obrisao ono što je izračunao prvi prolaz, pa bi vrh dobio premalo kad mu je levi uspon duži od desnog pada.
- **Granice petlje.** Prolaz zdesna počinje od `n − 2` i čita `i + 1`. Kod praznog niza `n - 1` ispod nule pada u `usize`; `saturating_sub` ili rana provera to sprečavaju.
- **Jednaki susedi.** Ako uslov traži „strogo veće“, jednak sused ne nameće ništa, i ne sme da se tretira kao manji.
- **Isti niz za oba smera.** Kad drugi prolaz menja niz koji i sam čita, mora da ide tačno suprotnim redom od svoje zavisnosti: zdesna čita već obrađeno `i + 1`.

## Složenost

Dva prolaza su 2n koraka, dakle O(n). Memorija je jedan ili dva niza dužine n, osim kad drugi prolaz može da radi sa jednim brojem. Kad se ista stvar može izračunati jednim prolazom bez niza, to je obično brže: kod Candy je jedan prolaz u merenju bio brži od dva na svim rasporedima.
