//! Pohlepno: dokle god staje, oduzmi najveću vrednost koja ima zapis.
//! Broj koraka je najviše 15, pa je vreme O(1), kao i dodatna memorija.

pub fn int_to_roman(num: i32) -> String {
    // Sve vrednosti koje imaju svoj zapis, od najveće ka najmanjoj.
    // Parovi sa oduzimanjem (CM, XL...) su ravnopravni sa slovima, pa
    // im nije potrebno nikakvo posebno pravilo.
    const SYMBOLS: [(i32, &str); 13] = [
        (1000, "M"),
        (900, "CM"),
        (500, "D"),
        (400, "CD"),
        (100, "C"),
        (90, "XC"),
        (50, "L"),
        (40, "XL"),
        (10, "X"),
        (9, "IX"),
        (5, "V"),
        (4, "IV"),
        (1, "I"),
    ];

    let mut rest = num;
    let mut roman = String::new();

    for (value, symbol) in SYMBOLS {
        // Ista vrednost može da stane više puta: 3000 je MMM.
        while rest >= value {
            roman.push_str(symbol);
            rest -= value;
        }
        // Ostatak je sada manji od value, pa se na nju više ne vraća.
    }

    roman
}
