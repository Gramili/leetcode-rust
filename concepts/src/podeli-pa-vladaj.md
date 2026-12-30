---
title: Divide and conquer
serbian: Podeli pa vladaj
summary: Podeli zadatak na nezavisne polovine, reši svaku, pa od dva odgovora sastavi jedan.
related: rekurzija, spajanje-sortiranih-nizova, sortiranje, binarna-pretraga, dinamicko-programiranje, karacubin-algoritam, brzo-stepenovanje, kadaneov-algoritam, najblizi-manji, dp-po-intervalima
---
## Ideja

Postupak ima tri koraka:

1. **Podeli** ulaz na delove, najčešće na dve polovine.
2. **Reši** svaki deo, istim postupkom. Dovoljno mali deo se rešava odmah.
3. **Sastavi** odgovor celine od odgovora delova.

Isplati se kad je sastavljanje jeftino, a rešavanje celine odjednom skupo. Delovi moraju da budu **nezavisni**: odgovor za levu polovinu ne sme da zavisi od toga šta je u desnoj.

## Primer: sortiranje spajanjem

Niz od jednog elementa je uređen. Od dva uređena niza se lako pravi jedan, [spajanjem](pojam:spajanje-sortiranih-nizova). To je dovoljno za ceo algoritam:

```niz
ulaz | 6 2 9 1
podela | (6) (2) [9] [1]
spojeni parovi | (2) (6) [1] [9]
spojeno sve | {1} {2} {6} {9}
```

```rust
fn merge_sort(v: &[i32]) -> Vec<i32> {
    if v.len() <= 1 {
        return v.to_vec(); // dovoljno malo da je već rešeno
    }
    let (left, right) = v.split_at(v.len() / 2);
    let (left, right) = (merge_sort(left), merge_sort(right));

    // Sastavljanje: uvek uzmi manji od dva početka.
    let mut out = Vec::with_capacity(v.len());
    let (mut i, mut j) = (0, 0);
    while i < left.len() && j < right.len() {
        if left[i] <= right[j] {
            out.push(left[i]);
            i += 1;
        } else {
            out.push(right[j]);
            j += 1;
        }
    }
    out.extend_from_slice(&left[i..]);
    out.extend_from_slice(&right[j..]);
    out
}

assert_eq!(merge_sort(&[6, 2, 9, 1]), [1, 2, 6, 9]);
assert_eq!(merge_sort(&[]), []);
```

## Odakle log n

Ako se deo svaki put prepolovi, posle log₂ n deljenja ostaje jedan element. Za milion elemenata to je dvadeset nivoa. Na **svakom** nivou se, gledano zajedno, obradi svih n elemenata. Ukupno je dakle n · log n.

Opšte pravilo je da se sabere posao po nivoima:

| Podela | Posao sastavljanja | Ukupno | Primer |
|---|---|---|---|
| dve polovine | linearan | O(n log n) | sortiranje spajanjem |
| dve polovine | stalan | O(n) | najveći element |
| samo jedna polovina | stalan | O(log n) | [binarna pretraga](pojam:binarna-pretraga) |
| samo jedna polovina | linearan | O(n) | [izbor k-tog elementa](pojam:izbor-k-tog-elementa), u proseku |

## Odozgo ili odozdo

Ista podela može da se izvede na dva načina:

- **Odozgo:** [rekurzija](pojam:rekurzija) deli dok ne dođe do najmanjeg dela, pa sastavlja pri povratku. Prati definiciju, a troši log n mesta na steku.
- **Odozdo:** petlja odmah kreće od najmanjih delova i spaja susedne, pa duplo veće. Nema rekurzije.

```rust
/// Zbir svih, sastavljan u parovima: razmak 1, pa 2, pa 4...
fn sum_in_pairs(mut v: Vec<i64>) -> i64 {
    let mut gap = 1;
    while gap < v.len() {
        for i in (0..v.len() - gap).step_by(2 * gap) {
            v[i] += v[i + gap];
        }
        gap *= 2;
    }
    v.first().copied().unwrap_or(0)
}

assert_eq!(sum_in_pairs(vec![3, 1, 4, 1, 5]), 14);
assert_eq!(sum_in_pairs(vec![]), 0);
```

```niz
gap = 1 | [3] (1) [4] (1) 5
gap = 2 | [4] ~1 (5) ~1 5
gap = 4 | [9] ~1 ~5 ~1 (5)
kraj | {14} ~1 ~5 ~1 ~5
```

Tako radi zadatak [Merge k Sorted Lists](problem:0023#parovi), samo se umesto sabiranja spajaju liste. Za sabiranje to ne donosi ništa, jer svako sabiranje košta isto. Kod lista cena spajanja zavisi od dužine, pa redosled odlučuje o brzini.

Nekad se svi delovi iste veličine mogu obraditi **jednom operacijom**, pa nema ni rekurzije ni petlje. Tako se [obrću 32 bita](problem:0190#zamene): pet koraka, jer svaki prepolovi veličinu bloka. Postupak je na stranici [Zamena grupa bitova](pojam:zamena-grupa-bitova).

## Zašto redosled sastavljanja menja složenost

Neka treba spojiti k uređenih lista sa ukupno n čvorova. Broj spajanja je uvek k − 1. Ako se svaka nova lista spaja sa dosadašnjim rezultatom, čvorovi iz prve učestvuju u svakom spajanju, i ukupno je O(k · n). U parovima svaki čvor učestvuje najviše jednom po krugu, a krugova je log k.

Pravilo koje odatle sledi: **spajaj ono što je slične veličine**.

## Podela na preprekama

Mesto podele ne mora da bude sredina. Ako se zna da neki element ne može ni u jedno ispravno rešenje, deli se baš na njemu, i spajanja nema: odgovor je najbolji od odgovora komada. U zadatku [Longest Substring with At Least K Repeating Characters](problem:0395#deljenje) prepreka je slovo kojeg u delu ima premalo.

Komadi tada nisu jednaki, pa dubina nije log n. Mora posebno da se pokaže da je ograničena. Tamo svaki komad ima bar jednu vrstu slova manje od celine, pa je nivoa najviše 26.

## Kad ne pomaže

**Delovi se preklapaju.** Ako se isti mali zadatak javlja u mnogo delova, podela ga rešava iznova. Tada treba [dinamičko programiranje](pojam:dinamicko-programiranje), koje pamti odgovore.

**Sastavljanje je skuplje od celine.** Ako spajanje dva odgovora mora da pogleda sve parove između polovina, ukupno je opet O(n²).

**Postoji običan prolaz.** Najveći zbir uzastopnih elemenata može da se nađe podelom u O(n log n), ali jedan prolaz to radi u O(n).

## Dobre osobine

- Delovi su nezavisni, pa mogu da se rešavaju na više jezgara istovremeno.
- Kad je deo dovoljno mali, ceo stane u najbržu memoriju procesora, i to bez ikakvog podešavanja.
- Biblioteke za male delove obično pređu na jednostavniji postupak, na primer sortiranje umetanjem. Podela do jednog elementa je lepa za objašnjavanje, ali ne i najbrža.

## Na šta paziti

- **Najmanji slučaj.** Prazan ulaz mora da bude pokriven. Podela praznog na dve prazne polovine se nikad ne završi.
- **Neparna dužina.** Polovine se tada razlikuju za jedan. Kod petlje odozdo jedan deo ostane bez para i mora da sačeka sledeći krug.
- **Kopiranje.** Delovi u Rustu mogu da budu [isečci](pojam:isecak), `&v[..mid]` i `&v[mid..]`. Nov `Vec` za svaki deo nije potreban.

Kod [Karacubinog algoritma](pojam:karacubin-algoritam) dobitak ne dolazi od same podele, nego od toga što su dovoljna tri dela umesto četiri.
