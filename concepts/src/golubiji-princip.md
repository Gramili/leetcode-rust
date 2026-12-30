---
title: Pigeonhole principle
serbian: Golubiji princip
summary: Ako n + 1 goluba uđe u n kućica, neka kućica ima bar dva. Isto tako, ako n brojeva ima zbir S, bar jedan je najmanje S / n. Iz toga se dobija granica koja kaže šta se ne mora ni gledati.
related: kante-po-vrednosti, matematika, direktno-adresiranje, ciklicna-zamena, spori-i-brzi-pokazivac, donja-granica-po-ishodima
---
## Šta kaže

Najprostiji oblik: ako se više od n predmeta rasporedi u n kutija, bar jedna kutija ima dva predmeta. Ne kaže koja, ali kaže da takva postoji.

Oblik koji se u zadacima češće koristi je o **prosečnoj vrednosti**: ako n brojeva ima zbir S, bar jedan je veći ili jednak S / n, i bar jedan je manji ili jednak S / n. Da su svi manji od proseka, zbir bi bio manji od S.

## Kako pomaže algoritmu

Princip daje granicu koja važi bez ikakvog računa, pa se sve sa druge strane granice može odbaciti bez gledanja.

U zadatku [Maximum Gap](problem:0164#kante) n brojeva od lo do hi prave n − 1 razmaka koji se sabiraju u hi − lo. Najveći razmak je zato bar (hi − lo) / (n − 1). Ako se opseg podeli na [kante](pojam:kante-po-vrednosti) uže od toga, najveći razmak ne može biti unutar kante, pa se od svake kante pamte samo krajevi.

```rust
/// Najveći razmak susednih u uređenom nizu nikad nije manji
/// od proseka svih razmaka.
fn check(sorted: &[u32]) -> bool {
    let n = sorted.len() as u32;
    let max_gap = sorted.windows(2).map(|w| w[1] - w[0]).max().unwrap();
    let span = sorted[sorted.len() - 1] - sorted[0];
    // max_gap ≥ span / (n − 1), bez deljenja: max_gap · (n − 1) ≥ span
    max_gap * (n - 1) >= span
}

assert!(check(&[2, 5, 7, 13, 40, 47, 61, 99]));
assert!(check(&[0, 10, 20, 30, 40])); // svi jednaki: tačno prosek
assert!(check(&[1, 2, 3, 1000]));
```

## Zašto je tačno

Pretpostavi suprotno: svaki od n brojeva je manji od S / n. Zbir n takvih brojeva je tada manji od n · S / n = S. A zbir je baš S. Pretpostavka ne može da važi.

Za predmete i kutije je isto: da svaka kutija ima najviše jedan predmet, predmeta bi bilo najviše n.

## Drugi primeri

- **Ponovljen broj.** U nizu od n + 1 brojeva sa vrednostima od 1 do n neki se ponavlja. Na tome stoje rešenja koja ponavljanje traže [sporim i brzim pokazivačem](pojam:spori-i-brzi-pokazivac), kao i ona koja princip primene ponovo, [na svaku polovinu opsega](problem:0287#polovljenje).
- **Prvi pozitivan koji nedostaje.** n brojeva ne može da pokrije više od n vrednosti, pa je odgovor između 1 i n + 1. Zato je dovoljan niz oznaka dužine n ([direktno adresiranje](pojam:direktno-adresiranje)), a ne veličine najvećeg broja.
- **Lanac mora u krug.** Kad svaka vrednost vodi na tačno jednu sledeću, a mogućih vrednosti je konačno mnogo, neka se ponovi. Zato se i stalno sabiranje kvadrata cifara uvek zatvori u krug ([Happy Number](problem:0202#zadatak)). Isto važi i za mesto u reči od 100 slova: posle najviše 100 kopija drugog teksta neko mesto se vrati ([Count The Repetitions](problem:0466#kopije)).
- **Najviše dve vrednosti preko trećine.** Tri takve bi zauzele više mesta nego što ih niz ima. Iz istog razloga u uređenom nizu svaka od njih mora da pokrije jedno od dva unapred poznata mesta ([Majority Element II](problem:0229#dva_mesta)).
- **Isti ostatak.** Od n + 1 celih brojeva dva imaju isti ostatak pri deljenju sa n, pa im je razlika deljiva sa n.

## Kada ne pomaže

Princip kaže da nešto postoji, ali ne i gde. Za „koja kutija ima dva“ i dalje treba pretraga. Pomaže tek kad sama granica smanjuje posao: kad zna gde **ne treba** gledati, ili koliko je mali skup mogućih odgovora.

## Zamke

- **Granica je „bar“, ne „tačno“.** Najveći razmak može biti i mnogo veći od proseka; princip samo kaže da nije manji.
- **Zaokruživanje.** Prosek ne mora biti ceo broj. Za cele brojeve važi bar ⌈S / n⌉, ali kad se iz granice pravi širina kante, proveri da li dva broja iz iste kante zaista ostaju ispod nje.
- **Prazan skup.** Sa nula razmaka (jedan broj) prosek nema smisla; takav slučaj se reši posebno.
