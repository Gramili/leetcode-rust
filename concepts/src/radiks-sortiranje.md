---
title: Radix sort
serbian: Radiks sortiranje
summary: Celi brojevi se uređuju bez ijednog poređenja: razvrstaju se po najnižoj cifri, pa po sledećoj, do najviše. Za brojeve fiksne širine to je O(n).
related: sortiranje, prebrojavanje, direktno-adresiranje, mem-swap, niz, kante-po-vrednosti
---
## Čemu služi

Svako sortiranje koje samo **poredi** dva elementa mora u najgorem slučaju da napravi oko n log₂ n poređenja. To je dokazana donja granica: n elemenata ima n! mogućih rasporeda, a svako poređenje odbaci najviše polovinu.

Celi brojevi nude više od poređenja: imaju cifre. Radiks sortiranje (engleski *radix sort*, od latinskog „koren, osnova“) koristi samo cifre, i zato ga ta granica ne obavezuje. Za brojeve od 32 bita je dovoljno četiri prolaza kroz niz, bez obzira na to koliko je niz dug.

## Kako radi

Cifra je ovde jedan **bajt**, pa ih broj tipa `u32` ima četiri, a svaka ima 256 mogućih vrednosti. Postupak ide od najniže cifre:

1. Prebroji koliko brojeva ima koju vrednost tekuće cifre (to je [prebrojavanje](pojam:prebrojavanje)).
2. Iz brojača izračunaj gde počinje svaka vrednost: posle svih sa manjom.
3. Prepiši brojeve u drugi niz, svaki na sledeće slobodno mesto svoje vrednosti, **redom kojim dolaze**.
4. Zameni uloge nizova i pređi na sledeću cifru.

Sa decimalnim ciframa, radi lakšeg čitanja:

```niz
ulaz | 170 45 75 90 2 24 802 66
po jedinicama | {170} {90} 2 802 24 45 75 66
po deseticama | {2} {802} 24 45 66 170 75 90
po stotinama | {2} 24 45 66 75 90 170 {802}
```

## Zašto je tačno

Ključ je korak 3: brojevi sa istom cifrom ostaju u redu kojim su došli. Takvo uređivanje se zove **stabilno**. Posle prolaza po cifri k niz je uređen po ciframa 0..k: po cifri k zato što je to upravo urađeno, a među brojevima sa istom cifrom k po nižim ciframa zato što je taj red sačuvan iz prethodnih prolaza.

Da prolaz nije stabilan, svaki bi kvario prethodni, i na kraju bi niz bio uređen samo po najvišoj cifri.

```rust
fn radix_sort(keys: &mut Vec<u32>) {
    let mut spare = vec![0; keys.len()];
    for shift in [0, 8, 16, 24] {
        let mut start = [0usize; 257];
        for &k in keys.iter() {
            start[(k >> shift & 0xFF) as usize + 1] += 1;
        }
        for b in 0..256 {
            start[b + 1] += start[b]; // gde počinje svaka vrednost bajta
        }
        for &k in keys.iter() {
            let b = (k >> shift & 0xFF) as usize;
            spare[start[b]] = k;
            start[b] += 1;
        }
        std::mem::swap(keys, &mut spare);
    }
}

let mut v = vec![802, 2, 66, 4_000_000_000, 170, 24, 45, 75, 90];
radix_sort(&mut v);
assert_eq!(v, [2, 24, 45, 66, 75, 90, 170, 802, 4_000_000_000]);
```

## Negativni brojevi

`-1i32 as u32` je `0xFFFF_FFFF`, najveći neoznačen broj, pa bi negativni završili posle pozitivnih. Popravka je jedan `^` koji okrene bit znaka: tada −1 postaje `0x7FFF_FFFF`, a 0 postaje `0x8000_0000`, i neoznačen poredak je isti kao označen.

```rust
let flip = |x: i32| x as u32 ^ 1 << 31;
assert!(flip(-1) < flip(0));
assert!(flip(i32::MIN) < flip(-1_000_000_000));
assert!(flip(5) < flip(i32::MAX));
```

## Kada pomaže, a kada ne

- **Pomaže** kod velikih nizova celih brojeva, ili ključeva koji se lako pretvore u cele (vreme, id, cena u parama). Prolazi čitaju niz redom, a to procesor radi najbrže. U zadatku [Longest Consecutive Sequence](problem:0128#bajtovi) je zato brže i od heš skupa i od `sort_unstable`, za hiljadu brojeva i više. Kad je dovoljno da isti brojevi budu zajedno, a poredak nije važan, ne treba ni okretanje bita znaka: [Contains Duplicate](problem:0217#bajtovi).
- **Ne pomaže** za mali niz: samo brojači imaju 4 · 256 mesta. Ispod nekoliko stotina elemenata je obično sortiranje brže, pa se tada i uzima.
- **Ne radi** za ključeve bez fiksne širine i bez cifara: tekst proizvoljne dužine, brojevi u pokretnom zarezu bez posebne pripreme, poređenje po složenom pravilu.
- Traži dodatni niz iste dužine, dakle O(n) memorije, dok `sort_unstable` radi na mestu.
- **Kad ne treba ceo poredak**, nego samo nešto o susedima, [kante po vrednosti](pojam:kante-po-vrednosti) često stignu brže: u zadatku [Maximum Gap](problem:0164#po_bajtovima) radiks uređuje sve, a kante samo ono što može biti odgovor.

## Prečice

- **Preskakanje prolaza.** Ako svi brojevi imaju isti bajt na nekom mestu, prolaz ništa ne bi pomerio. Kod gustih vrednosti (recimo od 0 do 100.000) gornji bajt je isti za sve, pa se jedan prolaz uštedi.
- **Svi brojači odjednom.** Jedan prolaz kroz niz može da prebroji sva četiri bajta, umesto da svaki prolaz broji posebno. Tako radi izabrano rešenje na stranici [Counting and radix sort](celina:algorithms/counting_radix_sort), a tamo su i uređivanje od najviše cifre i `f64`.
- **Veća cifra.** Sa 11 bita ima tri prolaza umesto četiri, ali 2.048 brojača, koji ispadaju iz najbržeg keša. Vredi tek za vrlo velike nizove.

## Složenost

Za n brojeva od w bajtova vreme je O(w · (n + 256)), što je za `u32` O(n). Memorija je O(n) za drugi niz i stalna za brojače.
