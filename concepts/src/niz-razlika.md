---
title: Difference array
serbian: Niz razlika
summary: Umesto vrednosti se pamte promene između suseda, pa dodavanje celom delu niza košta samo dva upisa.
related: prefiksni-zbirovi, fenvikovo-stablo, pokretna-linija, direktno-adresiranje, prebrojavanje, intervali, scan, sazimanje-koordinata
---
## Problem koji rešava

Dat je niz i mnogo naredbi oblika „od mesta a do mesta b dodaj v“. Vrednosti su potrebne tek na kraju, kad su sve naredbe izvršene. Doslovno izvršavanje za svaku naredbu prođe ceo deo, pa hiljadu naredbi nad delovima od po milion mesta znači milijardu upisa.

Većina tog posla je ista: susedna mesta unutar dela dobijaju isti dodatak. Razlika među njima se ne menja. Menja se samo na **dva** mesta: na početku dela i odmah iza njegovog kraja.

## Ideja

Ne pamti vrednosti, nego koliko se svaka razlikuje od prethodne. Dodavanje broja v delu od a do b (bez b) tada je:

- na mestu a razlika poraste za v;
- na mestu b razlika opadne za v.

Kad su sve naredbe upisane, vrednosti se dobiju jednim sabiranjem sleva. Ovako izgleda dodavanje broja 2 delu od 1 do 4, pa broja 5 delu od 3 do 6:

```niz
mesto     | 0 1 2 3 4 5 6
promene   | _ {2} _ {5} (-2) _ (-5)
zbir      | 0 [2] [2] [7] [5] [5] 0
```

```rust
/// Naredbe su (od, do, koliko), a kraj ne pripada delu.
fn apply(len: usize, commands: &[(usize, usize, i64)]) -> Vec<i64> {
    let mut change = vec![0; len + 1]; // jedno mesto više, za kraj = len
    for &(from, to, amount) in commands {
        change[from] += amount;
        change[to] -= amount;
    }
    let mut sum = 0;
    change[..len]
        .iter()
        .map(|delta| {
            sum += delta;
            sum
        })
        .collect()
}

assert_eq!(apply(7, &[(1, 4, 2), (3, 6, 5)]), [0, 2, 2, 7, 5, 5, 0]);
```

Svaka naredba je O(1), ma koliko deo bio dug, a završno sabiranje O(n).

## Zašto je tačno

Zbir promena do mesta i sadrži +v ako je početak dela na mestu i ili pre njega, a −v ako je i kraj do tada prošao. Unutar dela je dakle uračunato samo +v, pre njega ništa, a posle njega se dva broja ponište. Pošto se naredbe samo sabiraju, svaka se može posmatrati odvojeno, a redosled nije važan.

Zadatak [Range Addition](problem:0370#niz_razlika) je baš ovaj problem, samo što tamo kraj **pripada** delu. Na istoj stranici su i drugi načini, izmereni uz ovaj.

## Dva lica istog postupka

Niz razlika i [prefiksni zbirovi](pojam:prefiksni-zbirovi) su obrnute radnje, kao oduzimanje i sabiranje:

| | Menja se | Pita se | Priprema |
|---|---|---|---|
| prefiksni zbirovi | ništa | zbir bilo kog dela, mnogo puta | niz se jednom sabere |
| niz razlika | ceo deo, mnogo puta | sve vrednosti, jednom | na kraju se jednom sabere |

Od niza se razlike dobiju oduzimanjem suseda, a od razlika niz sabiranjem:

```rust
let values = [3, 7, 7, 4];
let mut deltas = vec![values[0]];
deltas.extend(values.windows(2).map(|pair| pair[1] - pair[0]));
assert_eq!(deltas, [3, 4, 0, -3]);

let back: Vec<i32> = deltas
    .iter()
    .scan(0, |sum, delta| {
        *sum += delta;
        Some(*sum)
    })
    .collect();
assert_eq!(back, values);
```

## Koliko ih traje istovremeno

Najčešća primena je kad svaki zapis dodaje jedan: sastanak, gost u hotelu, otvorena veza. Zbir je tada broj onih koji u tom trenutku traju, a najveći zbir je najveća gužva:

```rust
fn busiest(stays: &[(usize, usize)], days: usize) -> i32 {
    let mut change = vec![0; days + 1];
    for &(arrive, leave) in stays {
        change[arrive] += 1;
        change[leave] -= 1; // na dan odlaska soba je slobodna
    }
    let (mut now, mut most) = (0, 0);
    for delta in change {
        now += delta;
        most = most.max(now);
    }
    most
}

assert_eq!(busiest(&[(1, 5), (2, 8), (5, 9), (3, 4)], 10), 3);
assert_eq!(busiest(&[(1, 3), (3, 6)], 10), 1); // dodir: ista soba
```

Tako radi [jedno od rešenja](problem:0253#promene) zadatka Meeting Rooms II. Kraj i početak u istom trenutku se saberu na istom mestu pre nego što se zbir pogleda, pa se dodir reši sam.

## Kraj pripada ili ne pripada

U primerima gore kraj **ne pripada** delu, pa se minus upisuje baš na njega. Ako pripada, minus ide jedno mesto dalje, na `b + 1`. Greška za jedan se ovde vidi kao gost koji je otišao dan ranije ili kasnije. Zato prvo zapiši koje pravilo važi, pa tek onda kod.

## Kad je osa duga

Niz ima onoliko mesta koliko i osa. Za minute dana je to 1.440, za dane u godini 365, a za milisekunde previše. Tada postoje dva izlaza:

- **Zadrži samo mesta na kojima se nešto menja.** Događaji se urede po mestu i sabiraju redom; to je [pokretna linija](pojam:pokretna-linija). Plaća se uređivanje, a dužina ose više nije važna.
- **Prenumeriši mesta** redom po veličini, pa koristi niz razlika nad malim brojevima; vidi [Coordinate compression](pojam:sazimanje-koordinata).

## U dve dimenzije

Pravougaoniku se dodaje sa četiri upisa: plus u gornjem levom uglu, minus desno od gornjeg desnog i ispod donjeg levog, i opet plus dijagonalno iza donjeg desnog, jer je taj deo oduzet dvaput. Na kraju se sabere po redovima, pa po kolonama:

```rust
let mut d = [[0; 5]; 5];
// Dodaj 1 redovima 1 i 2, u kolonama 1 do 3.
let (top, bottom, left, right) = (1, 3, 1, 4);
d[top][left] += 1;
d[top][right] -= 1;
d[bottom][left] -= 1;
d[bottom][right] += 1;

for r in 0..5 {
    for c in 1..5 {
        d[r][c] += d[r][c - 1];
    }
}
for r in 1..5 {
    for c in 0..5 {
        d[r][c] += d[r - 1][c];
    }
}
assert_eq!(d[1], [0, 1, 1, 1, 0]);
assert_eq!(d[2], [0, 1, 1, 1, 0]);
assert_eq!(d[3], [0; 5]);
```

## Kada ne pomaže

- **Vrednost je potrebna usred naredbi.** Jedno čitanje traži sabiranje od početka, dakle O(n). Kad se izmene i čitanja smenjuju, odgovara [Fenvikovo stablo](pojam:fenvikovo-stablo) nad razlikama: i jedno i drugo je O(log n). Prolaz kroz njega korak po korak je u [zadatku 370](problem:0370#fenvik).
- **Dodatak nije sabiranje.** „Postavi na v“ ili „uzmi veći“ ne može da se poništi na kraju dela. Za najveću vrednost koja važi treba [gomila](problem:0218#gomila).
- **Naredbi je malo i kratke su.** Tada je obično popunjavanje jednostavnije i ne sporije.

## Na šta paziti

- **Dužina.** Niz promena ima jedno mesto više od niza vrednosti. Bez njega deo koji ide do samog kraja izlazi iz granica.
- **Znak.** Promene su i negativne, pa tip mora da bude sa znakom, i kad su same vrednosti uvek pozitivne.
- **Prekoračenje.** Zbir na jednom mestu može da skupi sve naredbe. Ako su dodaci veliki, uzmi `i64`.
- **Decimalni brojevi.** `+v` i `−v` se posle mnogo drugih sabiranja ne ponište tačno, pa iza dela može da ostane sitan ostatak umesto nule.
