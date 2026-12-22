//! Grupe od tri cifre zdesna: reči se skupe unazad, pa se spisak okrene.

pub fn number_to_words(num: i32) -> String {
    #[rustfmt::skip]
    const SMALL: [&str; 20] = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
        "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
    ];
    #[rustfmt::skip]
    const TENS: [&str; 10] = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy",
        "Eighty", "Ninety",
    ];

    if num == 0 {
        return "Zero".to_string();
    }
    let mut words = Vec::new();
    let mut rest = num as usize;
    for name in ["", "Thousand", "Million", "Billion"] {
        // poslednje tri cifre, pa ih skini sa broja
        let group = rest % 1000;
        rest /= 1000;
        if group == 0 {
            // prazna grupa nema ni svoje ime
            continue;
        }
        // sve ide obrnutim redom: prvo ono što se poslednje izgovara
        words.push(name);
        let low = group % 100;
        if low < 20 {
            words.push(SMALL[low]);
        } else {
            words.push(SMALL[low % 10]);
            words.push(TENS[low / 10]);
        }
        if group >= 100 {
            words.push("Hundred");
            words.push(SMALL[group / 100]);
        }
    }
    // prazni tekstovi stoje umesto nula i umesto imena poslednje grupe
    words.retain(|word| !word.is_empty());
    words.reverse();
    words.join(" ")
}
