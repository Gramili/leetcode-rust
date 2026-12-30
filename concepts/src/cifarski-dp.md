---
title: Digit DP
serbian: Dinamičko programiranje po ciframa
summary: Koliko brojeva do granice ima neko svojstvo cifara: prati se granica cifru po cifru, a slobodan ostatak se ne nabraja nego računa.
related: cifra-po-cifra, dinamicko-programiranje, memoizacija, dp-sa-stanjima, prefiksni-zbirovi, leksikografski-poredak, kombinacije, konacni-automat
---
## Kakva pitanja rešava

„Koliko brojeva od `a` do `b` ima svojstvo koje zavisi od njihovih **cifara**?“ Na primer: nema dve jednake cifre zaredom, zbir cifara je deljiv sa 7, ne sadrži četvorku, ili se vidi isto i naopačke.

Opseg ume da ima milijarde milijardi brojeva, a cifara je i tada samo osamnaest. Digit DP radi posao srazmeran broju **cifara**. Naziv znači dinamičko programiranje nad ciframa; na srpskom nema ustaljenog imena.

## Prvo: od dve granice na jednu

Opseg od `a` do `b` je razlika dva početka: svi do `b`, bez onih ispod `a`. Isti potez kao kod [prefiksnih zbirova](pojam:prefiksni-zbirovi). Ostaje jedno pitanje: koliko ih ima do jedne granice?

## Ključno zapažanje

Uzmi broj manji od granice, iste dužine. Do nekog mesta su im cifre iste, a na prvom mestu gde se razlikuju broj ima **manju** cifru. Sve posle toga je slobodno: šta god da stoji, broj ostaje manji.

```niz
granica | 5 2 7 4
prva manja | [3] _ _ _
ista, pa manja | (5) [1] _ _
dve iste, pa manja | (5) (2) [6] _
sve iste | (5) (2) (7) (4)
```

Svaki broj do granice je u tačno jednom od tih redova. Prazna mesta se ne nabrajaju. Dovoljno je znati na koliko načina mogu da se popune, a to ne zavisi od granice.

## Dva dela rešenja

1. **Tabela slobodnih ostataka.** Koliko ima načina da se popuni k mesta, ako je do sada važno samo *stanje*. To je pravo [dinamičko programiranje](pojam:dinamicko-programiranje): red za k mesta se računa iz reda za k − 1.
2. **Hod po granici.** Za svako mesto se saberu ostaci za sve manje cifre, pa se pređe na istu cifru i ide dalje.

Stanje je ono što od prethodnih cifara treba zapamtiti da bi se ostatak ispravno popunio. Za „nema dve iste zaredom“ je to poslednja cifra. Za „zbir je deljiv sa 7“ je zbir do sada, po modulu 7. Što je manje stanja, to je tabela manja.

## Primer: bez dve jednake cifre zaredom

Ovde je dovoljno pratiti poslednju cifru. Kad je ona poznata, sledeća sme da bude bilo koja od preostalih devet, pa slobodan ostatak od k mesta ima 9ᵏ mogućnosti. Tabela se svodi na stepene:

```rust
/// Koliko brojeva od 1 do `bound` nema dve jednake cifre zaredom.
fn count(bound: u64) -> u64 {
    let digits: Vec<u64> = bound
        .to_string()
        .bytes()
        .map(|b| u64::from(b - b'0'))
        .collect();
    let n = digits.len();

    // kraći brojevi: prva cifra nije nula, svaka sledeća je jedna od devet
    let mut total: u64 = (1..n).map(|len| 9_u64.pow(len as u32)).sum();

    let mut previous = None;
    for (i, &digit) in digits.iter().enumerate() {
        let first = u64::from(i == 0); // na početku ne sme nula
        let smaller = (first..digit).filter(|d| Some(*d) != previous).count();
        total += smaller as u64 * 9_u64.pow((n - i - 1) as u32);
        if previous == Some(digit) {
            return total; // granica sama krši pravilo, dalje se ne prati
        }
        previous = Some(digit);
    }
    total + 1 // i sama granica ispunjava uslov
}

// poređenje sa prebrojavanjem jedan po jedan
let slow = |bound: u64| {
    (1..=bound)
        .filter(|x| x.to_string().as_bytes().windows(2).all(|w| w[0] != w[1]))
        .count() as u64
};
for bound in 1..3000 {
    assert_eq!(count(bound), slow(bound));
}
assert_eq!(count(999_999_999_999_999_999), 168_856_464_709_124_010);
```

Poslednji red odgovara na pitanje o milijardu milijardi brojeva, u osamnaest koraka.

## Primer: zbir cifara deljiv sa 7

Kad stanja ima više, tabela je stvarno tabela. `free[k][r]` je broj načina da se popuni k mesta tako da zbir, zajedno sa dosadašnjim ostatkom r, bude deljiv sa 7. Vodeće nule ovde ne smetaju, jer ne menjaju zbir, pa kraći brojevi ne traže poseban slučaj.

```rust
/// Koliko brojeva od 0 do `bound` ima zbir cifara deljiv sa 7.
fn count(bound: u64) -> u64 {
    let digits: Vec<usize> = bound
        .to_string()
        .bytes()
        .map(|b| usize::from(b - b'0'))
        .collect();
    let n = digits.len();

    // nijedno mesto: uspeva samo ako je zbir već deljiv
    let mut free = vec![[0_u64; 7]; n + 1];
    free[0][0] = 1;
    for k in 1..=n {
        for r in 0..7 {
            free[k][r] = (0..10).map(|d| free[k - 1][(r + d) % 7]).sum();
        }
    }

    let (mut total, mut rest) = (0, 0);
    for (i, &digit) in digits.iter().enumerate() {
        for smaller in 0..digit {
            total += free[n - i - 1][(rest + smaller) % 7];
        }
        rest = (rest + digit) % 7;
    }
    total + u64::from(rest == 0)
}

let digit_sum = |x: u64| -> u64 {
    x.to_string().bytes().map(|b| u64::from(b - b'0')).sum()
};
let slow = |bound: u64| (0..=bound).filter(|x| digit_sum(*x) % 7 == 0).count() as u64;
for bound in 0..3000 {
    assert_eq!(count(bound), slow(bound));
}
```

Posao je broj cifara, puta broj stanja, puta deset.

## Oblik sa rekurzijom

Često se isto piše kao funkcija sa [memoizacijom](pojam:memoizacija), koja bira cifru po cifru i nosi tri podatka:

- **mesto** na kom se stoji;
- **stanje**, ono što je važno od prethodnih cifara;
- **da li se još prati granica**. Dok se prati, cifra ide najviše do cifre granice. Čim se izabere manja, ide do 9, i više se ne vraća na praćenje.

Rezultat sme da se pamti samo kad se granica **ne** prati, jer tada ne zavisi od nje. Deo koji je prati je jedan jedini put, pa se ionako ne ponavlja. Hod po granici iz prethodnih primera je taj put, napisan kao petlja.

## Kad je desna polovina određena levom

U zadatku [Strobogrammatic Number III](problem:0248#cifra_po_cifra) se broje brojevi koji se vide isto i naopačke. Cifra na početku tu određuje cifru na kraju, pa slobodnih mesta ima upola manje. Granica se prati samo do sredine.

Na kraju ostaje jedan broj, čija je leva polovina ista kao u granici. Njegova desna polovina nije izabrana nego izračunata, i može da bude i veća od granice. Zato se poredi posebno. To je razlika u odnosu na primere iznad, gde je poslednji broj uvek sama granica.

## Kad može i jednostavnije

Ako se broje **cifre**, a ne brojevi, mesta su često nezavisna i svako se računa za sebe. Tako radi [Number of Digit One](problem:0233#mesto): koliko puta je jedinica na jedinicama, koliko na deseticama. Isti zadatak ima i [rešenje po vodećoj cifri](problem:0233#vodeca), koje je već na pola puta do ovog postupka.

Kad je granica okrugla, 10ⁿ, ni nje nema šta da se prati. U zadatku [Count Numbers with Unique Digits](problem:0357#po_duzini) ostaje samo proizvod broja izbora po mestima.

## Na šta paziti

- **Vodeće nule.** Kod nekih svojstava ne smetaju (zbir cifara), a kod nekih menjaju odgovor („nema dve iste zaredom“, „ne sadrži nulu“). Tada se kraći brojevi broje posebno, ili se u stanje doda „broj još nije počeo“.
- **Sama granica.** Hod po granici broji strogo manje. Ona se dodaje na kraju, i to samo ako i sama ima traženo svojstvo.
- **Donja granica.** Oduzimaju se brojevi **ispod** nje. Ko oduzme i nju, izgubi jedan broj baš kad ona ispunjava uslov.
- **Granica koja prekida.** Čim njena cifra prekrši pravilo, petlja mora da stane. Dalje bi se brojali brojevi koji ga već krše.
- **Veličina brojeva.** Odgovor raste skoro kao i sam opseg, pa često traži `u64`, ili ostatak pri deljenju nekim brojem kad ga zadatak propiše.

## Kada ne pomaže

- Svojstvo ne zavisi od cifara nego od vrednosti: da li je broj prost, ili potpun kvadrat. Iz cifara se to ne vidi uz malo stanja.
- Stanje mora da pamti skoro sve prethodne cifre. Tabela je tada velika koliko i samo nabrajanje.
- Traže se sami brojevi, a ne koliko ih je. Tada mora da se [nabraja](pojam:vracanje-unazad).
