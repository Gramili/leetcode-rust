---
title: Lagrangian relaxation
serbian: Kazna umesto ograničenja
summary: Uslov „najviše k komada“ se skine, a svaki komad se naplati; polovljenjem se nađe cena pri kojoj ih ostane baš toliko.
related: binarna-pretraga, dinamicko-programiranje, dp-sa-stanjima, pohlepni-izbor, izbor-k-tog-elementa, jedan-red-tabele
---
## Ideja

Mnogi zadaci traže najbolji izbor od **najviše k** delova: k trgovina, k rezova, k grupa. Bez tog uslova su često laki. Uslov ih otežava jer se uz svaki međurezultat mora pamtiti i koliko je delova potrošeno, pa tabela poraste k puta.

Umesto da se broji, može da se naplati. Svaki uzet deo košta `fee`. Ko ima previše delova, plaća previše, pa se sam od sebe odluči za manje. Što je kazna veća, to je delova manje, i prava kazna se nađe [polovljenjem](pojam:binarna-pretraga). Na kraju se naplaćeno vrati.

U literaturi se sreće kao *Lagrangian relaxation*, a među takmičarima kao *aliens trick* ili *λ-optimization*.

## Na najjednostavnijem primeru

Iz spiska dobitaka treba uzeti najviše k. Ovde bi naravno bilo dovoljno sortirati, ali se lepo vidi šta kazna radi: ostaju samo dobici veći od nje.

```niz
dobici             | 8 5 4 1
posle kazne 2      | [6] [3] [2] ~-1
posle kazne 4      | [4] [1] ~0 ~-3
```

Za k = 2 je dovoljna kazna 4. Ostane 4 + 1 = 5, a vrati se 2 · 4 = 8. Ukupno je 13, isto što i 8 + 5.

```rust
fn best_with_at_most(gains: &[i32], k: i32) -> i32 {
    // Šta se isplati kad svaki komad košta `fee`: zbir i broj komada.
    let with_fee = |fee: i32| {
        let worth = gains.iter().filter(|&&g| g > fee);
        worth.fold((0, 0), |(sum, count), g| (sum + g - fee, count + 1))
    };
    let (mut low, mut high) = (0, gains.iter().copied().max().unwrap_or(0).max(0));
    while low < high {
        let fee = low + (high - low) / 2;
        if with_fee(fee).1 <= k {
            high = fee;
        } else {
            low = fee + 1;
        }
    }
    with_fee(low).0 + low * k
}

assert_eq!(best_with_at_most(&[4, 8, 1, 5], 2), 13);
assert_eq!(best_with_at_most(&[4, 8, 1, 5], 9), 18); // ograničenje ne smeta
assert_eq!(best_with_at_most(&[3, 3, 3], 2), 6); // svi su jednaki
```

Prava korist dolazi kad spisak dobitaka **nije poznat**, a problem bez ograničenja ume da se reši jednim prolazom. Tada `with_fee` postaje taj prolaz.

## Gde se vidi na delu

U zadatku [Best Time to Buy and Sell Stock IV](problem:0188#kazna) se trguje najviše k puta. Sa kaznom su dovoljna dva [stanja](pojam:dp-sa-stanjima), „drži“ i „ne drži“, umesto 2k njih. Jedan prolaz je O(n), a prolaza ima oko log C, gde je C najveća cena. Broj k se u složenosti ne pojavljuje.

## Zašto je tačno

Neka `best(j)` bude najbolji rezultat sa najviše j delova, a `left(fee)` najveća vrednost izraza `best(j) − fee · j` po svim j.

**Nikad premalo.** Najbolji izbor sa najviše k delova plati najviše `fee · k`. Zato je `left(fee) + fee · k ≥ best(k)` za svaku kaznu koja nije negativna.

**Za pravu kaznu tačno.** Jednakost važi kad je izbor sa k delova među najboljima baš za tu kaznu. Da bi takva kazna postojala, svaki sledeći deo mora da doprinosi **najviše koliko prethodni**:

```niz
delova j       | 0 1 2 3 4
best(j)        | 0 8 13 17 18
doprinos       | _ (8) (5) (4) (1)
```

Tada se kaže da je `best` konkavna funkcija. Kazna između dva susedna doprinosa odvaja delove koji se isplate od onih koji se ne isplate.

## Kad uslov ne važi

Neka jedan deo donosi 1, a dva zajedno 10. Doprinosi su 1 i 9, dakle rastu. Nijedna kazna neće dati rešenje sa jednim delom: ili se isplate oba, ili nijedan.

```rust
let best = [0, 1, 10]; // best[j] za najviše j delova
let left = |fee: i32| (0..3).map(|j| best[j as usize] - fee * j).max().unwrap();
// Za k = 1 tačan odgovor je 1, a najmanje što kazna može da da je 5.
let found = (0..=10).map(|fee| left(fee) + fee).min().unwrap();
assert_eq!(found, 5);
```

Program ne javlja grešku, nego vrati broj koji je prevelik. Zato se postupak ne koristi dok se opadanje doprinosa ne dokaže, ili bar ne proveri grubom silom na mnogo malih ulaza.

## Složenost

Vreme je cena jednog rešavanja bez ograničenja, puta logaritam raspona kazni. Memorija je ona koju traži rešavanje bez ograničenja. Isplati se kad je k veliko. Za malo k je obično brže i jednostavnije da se broj delova prati direktno.

## Zamke

- **Vraća se `fee · k`, a ne `fee` puta nađeni broj.** Kad ima jednakih doprinosa, nađeni broj može da bude manji od k iako bi k jednako vredelo. Primer sa tri trojke gore to pokazuje: nađeno je 0 komada, a vraća se 2 · 3.
- **Pravilo za nerešeno.** Kod iste vrednosti uvek uzmi manji broj delova, ili uvek veći. Ako se bira čas ovako, čas onako, polovljenje može da skrene na pogrešnu stranu.
- **Cele kazne.** Ako su svi rezultati celi brojevi, i doprinosi su celi, pa je dovoljno probati cele kazne. Za razlomljene vrednosti se polovi zadati broj puta.
- **„Tačno k“ umesto „najviše k“.** Tada kazna sme da bude i negativna, dakle nagrada, i raspon mora da krene ispod nule.
