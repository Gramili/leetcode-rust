//! Rekurzija po jedinicama: koliko milijardi, pa isto pitanje za ostatak.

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
    // od najveće: uzima se prva koja staje u broj
    const UNITS: [(i32, &str); 4] = [
        (1_000_000_000, "Billion"),
        (1_000_000, "Million"),
        (1_000, "Thousand"),
        (100, "Hundred"),
    ];

    fn words(n: i32) -> String {
        if n < 20 {
            return SMALL[n as usize].to_string();
        }
        let (head, rest) = if n < 100 {
            (TENS[n as usize / 10].to_string(), n % 10)
        } else {
            let fits = UNITS.into_iter().find(|u| n >= u.0);
            let (unit, name) = fits.unwrap();
            // koliko puta staje je opet broj, pa se piše istim pravilom
            (format!("{} {name}", words(n / unit)), n % unit)
        };
        // bez ovoga bi 20 bilo "Twenty Zero"
        if rest == 0 {
            head
        } else {
            format!("{head} {}", words(rest))
        }
    }

    words(num)
}
