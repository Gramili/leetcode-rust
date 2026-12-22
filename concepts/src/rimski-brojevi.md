---
title: Roman numerals
serbian: Rimski brojevi
summary: Zapis sa sedam slova, u kom se vrednosti sabiraju, a četvorke i devetke pišu oduzimanjem.
related: cifra-po-cifra, pohlepni-izbor, tekst, matematika
---
## Sedam slova

| Slovo | I | V | X | L | C | D | M |
|---|---|---|---|---|---|---|---|
| Vrednost | 1 | 5 | 10 | 50 | 100 | 500 | 1000 |

Vrednosti idu naizmenično puta pet, pa puta dva. Zato svako decimalno mesto ima svoje slovo za jedan i slovo za pet, a slovo za deset je već slovo za jedan sledećeg mesta.

Kod naših cifara vrednost zavisi od mesta: dvojka u 200 vredi sto puta više nego u 2. Kod rimskih slova ne zavisi. X je uvek deset, gde god da stoji. Od mesta zavisi samo **znak**, o čemu je reč u nastavku.

## Sabiranje

Slova se pišu od većih ka manjim i sabiraju:

```niz
LVIII = 58 | [L]:50 [V]:5 [I]:1 [I]:1 [I]:1
```

Isto slovo sme da se ponovi najviše tri puta. Slova V, L i D se ne ponavljaju, jer bi dva V bila isto što i jedno X.

## Oduzimanje

Za četiri bi trebalo četiri puta I, a to nije dozvoljeno. Zato se piše „pet manje jedan“: manje slovo **ispred** većeg. Isto važi za devet.

```niz
MCMXCIV = 1994 | [M]:+1000 (C):-100 [M]:+1000 (X):-10 [C]:+100 (I):-1 [V]:+5
```

Dozvoljeno je samo šest parova:

| Par | IV | IX | XL | XC | CD | CM |
|---|---|---|---|---|---|---|
| Vrednost | 4 | 9 | 40 | 90 | 400 | 900 |

Oduzima se uvek slovo za jedan sa istog mesta. Zato 49 nije `IL`, nego `XLIX`: četrdeset, pa devet. Ni 999 nije `IM`, nego `CMXCIX`.

## Pisanje: mesto po mesto

Broj se rastavi na hiljade, stotine, desetice i jedinice, i svako mesto se zapiše nezavisno. Nula se preskoči. Oblik je za sva mesta isti, menjaju se samo slova.

| Cifra | Jedinice | Desetice | Stotine |
|---|---|---|---|
| 1 | I | X | C |
| 2 | II | XX | CC |
| 3 | III | XXX | CCC |
| 4 | IV | XL | CD |
| 5 | V | L | D |
| 6 | VI | LX | DC |
| 7 | VII | LXX | DCC |
| 8 | VIII | LXXX | DCCC |
| 9 | IX | XC | CM |

```rust
/// Jedna cifra, ako su data slova za jedan, pet i deset na tom mestu.
fn digit(d: usize, one: &str, five: &str, ten: &str) -> String {
    match d {
        9 => format!("{one}{ten}"),
        5..=8 => format!("{five}{}", one.repeat(d - 5)),
        4 => format!("{one}{five}"),
        _ => one.repeat(d), // i nula: tekst je tada prazan
    }
}

assert_eq!(digit(7, "I", "V", "X"), "VII");
assert_eq!(digit(7, "X", "L", "C"), "LXX");
assert_eq!(digit(9, "C", "D", "M"), "CM");
assert_eq!(digit(0, "X", "L", "C"), "");
```

Tri načina da se to uradi su u zadatku [Integer to Roman](problem:0012).

## Čitanje: pogled na desnog suseda

Za čitanje nije potrebno znati šest parova. Dovoljno je jedno pravilo: slovo se oduzima ako je desno od njega veće, a inače se dodaje.

```rust
fn value(letter: char) -> i32 {
    match letter {
        'I' => 1,
        'V' => 5,
        'X' => 10,
        'L' => 50,
        'C' => 100,
        'D' => 500,
        'M' => 1000,
        _ => panic!("nije rimsko slovo: {letter}"),
    }
}

fn read(roman: &str) -> i32 {
    let (mut total, mut right) = (0, 0);
    for letter in roman.chars().rev() {
        let v = value(letter);
        total += if v < right { -v } else { v };
        right = v;
    }
    total
}

assert_eq!(read("LVIII"), 58);
assert_eq!(read("MCMXCIV"), 1994);
assert_eq!(read("XLIX"), 49);
```

Čita se zdesna, pa je desni sused uvek već poznat. Korak po korak je to prikazano u zadatku [Roman to Integer](problem:0013#zdesna).

## Najveći broj i nula

Najveći broj koji se ovim slovima piše po pravilima je 3999, `MMMCMXCIX`. Za 4000 bi trebalo slovo za 5000. Najduži zapis u tom opsegu nije za najveći broj, nego za 3888: `MMMDCCCLXXXVIII` ima 15 slova.

Znaka za nulu nema. Zbog toga, i zbog toga što mesto ne određuje vrednost, računanje u ovom zapisu je nezgodno. Za sabiranje i množenje se broj prvo pročita, pa se na kraju opet zapiše.

## Zamke

- **Čitanje ne proverava ispravnost.** Funkcija `read` za `IIII` vraća 4, a za `IC` 99, iako nijedan od tih zapisa nije ispravan. Ako ulaz nije pouzdan, dobijeni broj treba vratiti u zapis i uporediti sa polaznim.
- **Stari natpisi ne prate uvek ova pravila.** Na brojčanicima satova se često vidi `IIII`. U zadacima važi samo stroži oblik opisan ovde.
- **Parovi se ne gledaju preko mesta.** U `XIX` je I ispred drugog X, pa se oduzima. Prvo X stoji ispred I, koje je manje, pa se dodaje.
