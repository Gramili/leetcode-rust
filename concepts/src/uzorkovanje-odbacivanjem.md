---
title: Rejection sampling
serbian: Uzorkovanje odbacivanjem
summary: Slučajan izbor iz neugodnog skupa: biraj iz većeg i lakšeg, a sve što je van traženog odbaci i pokušaj ponovo.
related: slucajni-brojevi, rezervoarsko-uzorkovanje, fiser-jejtsovo-mesanje, modularna-aritmetika, matematika, cifra-po-cifra, inverzna-raspodela
---
## Ideja

Treba slučajan član nekog skupa, svaki sa istom šansom, a za taj skup nema gotovog načina. Ali postoji **veći** skup iz kog se lako bira. Tada:

1. izaberi slučajnog člana većeg skupa;
2. ako pripada traženom, to je odgovor;
3. ako ne pripada, zaboravi ga i ponovi.

Najkraći primer: poštena kockica ima šest strana, a treba broj od 1 do 5. Baci je, a ako padne 6, baci ponovo.

```rust
/// `roll` daje broj od 1 do 6.
fn one_to_five(mut roll: impl FnMut() -> u32) -> u32 {
    loop {
        let value = roll();
        if value <= 5 {
            return value;
        }
    }
}

// Zadata bacanja: dve šestice se preskoče.
let mut rolls = [6, 6, 3].into_iter();
assert_eq!(one_to_five(|| rolls.next().unwrap()), 3);
```

## Zašto je ravnomerno

Neka veći skup ima N članova, a traženi k. U jednom pokušaju svaki traženi član izlazi sa šansom 1/N. To je **isti** broj za sve. Odbacivanje ne menja odnose među njima, samo ih sve zajedno uveća sa 1/N na 1/k.

Drugim rečima: ako se zna da je izbor pao u traženi skup, svaki njegov član je jednako verovatan.

To važi i za ono što je **odbačeno**: ako se zna da je izbor pao u višak, svaki član viška je takođe jednako verovatan. Na tome počiva ušteda opisana niže.

## Koliko pokušaja treba

Pokušaj uspe sa šansom p = k / N. Očekivan broj pokušaja E se dobije iz jedne rečenice: jedan pokušaj se uvek potroši, a sa šansom 1 − p se sve ponavlja.

`E = 1 + (1 − p) · E`, dakle **E = 1/p**.

| traženo | od | uspeh | očekivano pokušaja |
|---|---|---|---|
| 5 | 6 | 5/6 | 1,2 |
| 40 | 49 | 40/49 | 1,225 |
| 10 | 49 | 10/49 | 4,9 |
| 1 | 1.000 | 1/1.000 | 1.000 |

Gornja granica ne postoji, ali dugačak niz promašaja je vrlo redak: šansa da ih bude m zaredom je (1 − p) na stepen m. Poslednji red pokazuje kada ovo **nije** dobar izbor: kad je traženi skup mali deo većeg.

## Od manjeg izvora do većeg raspona

Izvor daje 7 vrednosti, a treba ih 10. Dva bacanja se **poređaju**, kao dve cifre u osnovi 7, i nastane 49 jednako verovatnih ishoda. Uzme se najveći umnožak broja 10 koji staje, 40, a ostalih 9 se odbaci. Rezultat je poslednja cifra.

```rust
let mut times = [0; 10];
let mut rejected = 0;
for a in 0..7 {
    for b in 0..7 {
        let cell = a * 7 + b;
        if cell < 40 {
            times[cell % 10] += 1;
        } else {
            rejected += 1;
        }
    }
}
assert_eq!(times, [4; 10]); // svaki rezultat iz četiri ishoda
assert_eq!(rejected, 9);
```

Ovo je zadatak [Implement Rand10() Using Rand7()](problem:0470#odbacivanje). Zašto zbir dva bacanja ili ostatak bez odbacivanja ne valjaju, vidi se tamo na [stupcima](problem:0470#zamka).

## Višak ne mora da se baci

Palo je jedno od 9 polja viška, i svako je jednako verovatno. To je besplatan slučajan broj od 0 do 8. Uz još jedno bacanje ima 63 ishoda, od kojih je dobro 60:

```rust
/// Vrednost od 0 do target - 1 iz izvora sa `sides` jednakih ishoda.
fn below(target: u32, sides: u32, mut roll: impl FnMut() -> u32) -> u32 {
    let (mut value, mut range) = (0, 1);
    loop {
        // value je uvek ravnomeran u 0..range
        value = value * sides + roll();
        range *= sides;
        let rest = range % target;
        if value < range - rest {
            return value % target;
        }
        value -= range - rest;
        range = rest;
    }
}

// Prođe sve nizove od tri bacanja i prebroji gotove rezultate.
let mut times = [0; 10];
for code in 0..343 {
    let (mut left, mut used) = (code, 0);
    let got = below(10, 7, || {
        used += 1;
        let digit = left % 7;
        left /= 7;
        digit
    });
    if used <= 3 {
        times[got as usize] += 1;
    }
}
assert_eq!(times, [34; 10]); // 340 od 343, svi jednako
```

Očekivan broj bacanja tako pada sa 2,45 na 329/150, oko 2,19, a [manje nije moguće](problem:0470#visak).

Za izvor od 64 bita se ne isplati: višak je tamo toliko redak da je jednostavnije baciti ponovo.

## Primena van brojeva

Tačka u krugu: slučajna tačka u kvadratu oko njega, odbačena ako je van. Krug zauzima π/4 kvadrata, oko 78,5 %, pa u proseku treba oko 1,27 pokušaja.

```rust
// Umesto slučajnih, sve tačke jedne mreže u kvadratu.
let n = 1000;
let mut inside = 0;
for i in 0..n {
    for j in 0..n {
        let x = (i as f64 + 0.5) / n as f64 * 2.0 - 1.0;
        let y = (j as f64 + 0.5) / n as f64 * 2.0 - 1.0;
        if x * x + y * y <= 1.0 {
            inside += 1;
        }
    }
}
let share = inside as f64 / (n * n) as f64;
assert!((share - std::f64::consts::FRAC_PI_4).abs() < 0.001);
```

Uobičajena greška je da se umesto toga izaberu ugao i poluprečnik, oba ravnomerno. Tačke se tada gomilaju oko centra, jer mali krugovi dobiju isto tačaka kao veliki. Ispravka je koren, [Inverse transform sampling](pojam:inverzna-raspodela). Oba načina, i zamka, su u zadatku [Generate Random Point in a Circle](problem:0478#odbacivanje).

Isto se radi i kad je skup zadat uslovom: slučajan radni dan (izaberi dan, odbaci vikend), slučajan slobodan broj porta, slučajno prazno polje table.

## Zamke

- **Nejednak izvor.** Ako veći skup nije ravnomeran, nije ni rezultat. Zbir dve kockice nije dobar polazni skup.
- **Popravljanje umesto odbacivanja.** „Ako padne van, uzmi najbliži dozvoljen“ daje tom najbližem veću šansu. Odbačen pokušaj sme samo da se ponovi, ili da se od viška nastavi kao gore.
- **Skoro prazan skup.** Traženje jednog slobodnog mesta među hiljadu zauzetih traje u proseku hiljadu pokušaja. Tada napravi spisak slobodnih i izaberi iz njega.
- **Prazan skup.** Petlja se nikad ne završi. Pre nje proveri da traženi član postoji.
- **Merenje vremena.** Broj pokušaja je slučajan, pa je i vreme. Gde je bitno da se izvana ništa ne sazna, to se posebno razmatra.
- **Provera.** Kad je ishoda malo, prebroj ih sve, kao u primerima iznad. Uzorak ne vidi malu nejednakost. Više o tome je na stranici [Random numbers](pojam:slucajni-brojevi).

## Razlika od rezervoara

[Reservoir sampling](pojam:rezervoarsko-uzorkovanje) bira pošteno iz toka čija se dužina ne zna, i svaki element vidi jednom. Ovde se skup zna, ali se iz njega ne ume direktno birati. Prvi postupak menja odluku usput, a drugi pokušaje ponavlja.
