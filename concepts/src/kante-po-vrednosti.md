---
title: Value buckets
serbian: Kante po vrednosti
summary: Opseg vrednosti se podeli na jednake delove, a svaki broj ide u kantu u koju pada. Bez ijednog poređenja se zna koji su brojevi blizu, a od kante se često pamti samo najmanji i najveći.
related: div-euclid, golubiji-princip, radiks-sortiranje, prebrojavanje, direktno-adresiranje, kante-po-obrascu, sortiranje, niz
---
## Čemu služi

Mnoga pitanja o brojevima zavise samo od toga koji su brojevi **blizu** jedan drugom: razmaci, gomile, susedi po veličini. Uređivanje to daje, ali košta O(n log n). Kante daju grub raspored za O(n): broj x ide u kantu `(x − lo) / širina`, pa su brojevi iz iste kante sigurno bliže od jedne širine, a kante dolaze redom.

Ovo nisu [kante po obrascu](pojam:kante-po-obrascu): tamo kanta skuplja *slične zapise* po zajedničkom ključu (reči koje se razlikuju u jednom slovu), i jedan zapis ide u više kanti. Ovde svaki broj ide u tačno jednu kantu, po svojoj **veličini**, i kante su uređene.

## Kako radi

```niz
brojevi | 13 2 61 7 40 99 5 47
kante širine 14 | 2–13:0 _:1 40:2 47:3 61:4 _:5 99:6
```

Ovo je primer iz zadatka [Maximum Gap](problem:0164#kante). Najmanji broj je 2, najveći 99, širina 14. Broj 40 ide u kantu (40 − 2) / 14 = 2. Kanta 0 ima četiri broja, ali se od njih pamte samo 2 i 13.

```rust
/// Za svaku kantu najmanji i najveći broj, ili None ako je prazna.
fn buckets(nums: &[u32], width: u32) -> Vec<Option<(u32, u32)>> {
    let lo = *nums.iter().min().unwrap();
    let hi = *nums.iter().max().unwrap();
    let mut out = vec![None; ((hi - lo) / width) as usize + 1];
    for &x in nums {
        let b = out[((x - lo) / width) as usize].get_or_insert((x, x));
        b.0 = b.0.min(x);
        b.1 = b.1.max(x);
    }
    out
}

let b = buckets(&[13, 2, 61, 7, 40, 99, 5, 47], 14);
assert_eq!(b[0], Some((2, 13)));
assert_eq!(b[1], None);
assert_eq!(b[2], Some((40, 40)));
assert_eq!(b[6], Some((99, 99)));
```

## Zašto je tačno

Kanta k pokriva vrednosti od lo + k · w do lo + k · w + w − 1. Zato:

- dva broja iz iste kante se razlikuju najviše za w − 1;
- svaki broj iz kante k je manji od svakog broja iz kante k + 1.

Prvo kaže šta se unutar kante može zanemariti, a drugo da je redosled kanti redosled vrednosti. Kad je pitanje takvo da ga unutrašnjost kante ne može promeniti, dovoljno je pamtiti njene krajeve. Koliko je široka kanta da bi to važilo, kaže obično [golubiji princip](pojam:golubiji-princip).

## Koliko košta

Jedan prolaz za lo i hi, jedan za raspoređivanje, jedan kroz kante: O(n + broj kanti). Kad je kanti O(n), sve je O(n). Po broju se radi jedno deljenje i dva upisa u nasumičnu kantu; za velike nizove je to skuplji deo, jer kante ne staju u najbrži keš.

## Kada ne pomaže

- **Pitanje zavisi od reda unutar kante.** Medijana, k-ti po veličini ili svi razmaci traže da se kanta uredi. Tada su kante samo prvi korak (bucket sort), i dobitak zavisi od toga koliko su brojevi ravnomerni.
- **Vrednosti nisu brojevi** ili nema smislenog „rastojanja“. Tekst se razvrstava po slovima, a to je već [radiks sortiranje](pojam:radiks-sortiranje).
- **Mali niz.** Pravljenje kanti košta više nego `sort_unstable` za desetak brojeva.

## Zamke

- **Širina 0.** Kad su svi brojevi isti, hi − lo je 0, i deljenje bi bilo sa nulom. Taj slučaj se reši pre svega.
- **Negativne vrednosti.** Kad se ne oduzima najmanji broj, `x / širina` zaokružuje ka nuli, pa kanta 0 ispadne skoro dvostruko šira. Uzmi [div_euclid](pojam:div-euclid).
- **Poslednja kanta.** Sa n kanti i indeksom `(x − lo) · n / (hi − lo)` broj hi dobija indeks n, van niza. Treba ili kanta više, ili zaokruživanje širine naviše.
- **Prelivanje.** `x − lo` može biti veće od `i32::MAX` i kad su oba broja `i32`; računaj u `u32` ili `i64`.
- **Prazna kanta.** Oznaka za prazno, (`u32::MAX`, 0) ili `None`, ne sme da uđe u račun kao pravi broj.

## Gde se sreće

- Najveći razmak u nizu brojeva bez uređivanja: [Maximum Gap](problem:0164#kante).
- Da li među poslednjih k brojeva ima neki sličan: [Contains Duplicate III](problem:0220#kante). Kanta je široka t + 1, pa su brojevi iz iste kante sigurno dovoljno blizu, a osim nje se gledaju samo dve susedne. Kante se ne drže u nizu nego u mapi, jer ih ima mnogo, a popunjenih malo.
- Odgovor koji ne može da pređe n: [H-Index](problem:0274#brojanje) ima n + 1 kantu, a sve vrednosti od n naviše idu u poslednju.
- Najčešćih k brojeva: [Top K Frequent Elements](problem:0347#kante) ima kantu za svaki **broj pojavljivanja**, pa se najčešći čitaju od poslednje kante.
- Histogram: broj vrednosti po rasponu, na primer koliko zahteva je trajalo 0–10 ms, 10–20 ms...
- Mreža za blizinu u prostoru: tačke se razvrstaju u kvadrate, pa se susedi traže samo u susednim kvadratima.
- Bucket sort, kad su vrednosti ravnomerno rasute.
