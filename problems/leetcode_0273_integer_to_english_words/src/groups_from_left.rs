//! Grupe od tri cifre sleva: svaka reč ide pravo na kraj odgovora.

pub fn number_to_words(num: i32) -> String {
    #[rustfmt::skip]
    const SMALL: [&str; 20] = [
        "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
        "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
    ];
    #[rustfmt::skip]
    const TENS: [&str; 10] = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy",
        "Eighty", "Ninety",
    ];
    const UNITS: [(usize, &str); 4] = [
        (1_000_000_000, "Billion"),
        (1_000_000, "Million"),
        (1_000, "Thousand"),
        (1, ""),
    ];

    /// Dopiše reč, i razmak ispred nje ako nije prva.
    fn push(out: &mut String, word: &str) {
        if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(word);
    }

    let num = num as usize;
    if num < 20 {
        // jedna reč; samo ovde sme da se pojavi "Zero"
        return SMALL[num].to_string();
    }
    // najduži odgovor ima 112 znakova, pa se memorija traži jednom
    let mut out = String::with_capacity(112);
    for (unit, name) in UNITS {
        // tri cifre koje pripadaju ovoj jedinici
        let group = num / unit % 1000;
        if group == 0 {
            // bez ovoga bi 1.000.000 bilo "One Million Thousand"
            continue;
        }
        if group >= 100 {
            push(&mut out, SMALL[group / 100]);
            push(&mut out, "Hundred");
        }
        let mut low = group % 100;
        if low >= 20 {
            push(&mut out, TENS[low / 10]);
            low %= 10;
        }
        // ostalo je od 1 do 19, jedna reč, ili nula, koja se ne izgovara
        if low > 0 {
            push(&mut out, SMALL[low]);
        }
        if unit > 1 {
            push(&mut out, name);
        }
    }
    out
}
