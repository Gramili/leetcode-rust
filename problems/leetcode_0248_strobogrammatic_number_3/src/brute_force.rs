//! Gruba sila: svaki broj iz opsega se okrene i proveri.

pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {
    /// Okreće broj cifru po cifru, zdesna, i poredi ga sa početnim.
    fn same_turned(number: u64) -> bool {
        let (mut rest, mut turned) = (number, 0);
        loop {
            let digit = match rest % 10 {
                6 => 9,
                9 => 6,
                same @ (0 | 1 | 8) => same,
                _ => return false,
            };
            turned = turned * 10 + digit;
            rest /= 10;
            if rest == 0 {
                return turned == number;
            }
        }
    }

    // petnaest cifara ne staje u u32, a u u64 staje lako
    let low: u64 = low.parse().expect("ceo broj");
    let high: u64 = high.parse().expect("ceo broj");
    (low..=high).filter(|number| same_turned(*number)).count() as i32
}
