//! Gotova tabela: za svaku cifru na svakom mestu zapis je unapred napisan.
//! Četiri čitanja i jedno spajanje: vreme O(1), dodatna memorija O(1).

pub fn int_to_roman(num: i32) -> String {
    // Cifra je indeks u redu. Prazan tekst za nulu: nula se ne piše.
    const THOUSANDS: [&str; 4] = ["", "M", "MM", "MMM"];
    const HUNDREDS: [&str; 10] = [
        "", "C", "CC", "CCC", "CD", // 0 do 4
        "D", "DC", "DCC", "DCCC", "CM", // 5 do 9
    ];
    const TENS: [&str; 10] = [
        "", "X", "XX", "XXX", "XL", // 0 do 4
        "L", "LX", "LXX", "LXXX", "XC", // 5 do 9
    ];
    const ONES: [&str; 10] = [
        "", "I", "II", "III", "IV", // 0 do 4
        "V", "VI", "VII", "VIII", "IX", // 5 do 9
    ];

    // Zadatak garantuje broj od 1 do 3999, pa pretvaranje ništa ne gubi.
    let n = num as usize;

    // concat unapred sabere dužine, pa memoriju zauzima samo jednom.
    [
        THOUSANDS[n / 1000],
        HUNDREDS[n / 100 % 10],
        TENS[n / 10 % 10],
        ONES[n % 10],
    ]
    .concat()
}
