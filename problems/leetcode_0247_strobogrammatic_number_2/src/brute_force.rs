//! Gruba sila: svaki broj sa n cifara se okrene i proveri.

pub fn find_strobogrammatic(n: i32) -> Vec<String> {
    /// Okreće broj cifru po cifru, zdesna, i poredi ga sa početnim.
    fn same_turned(number: u64) -> bool {
        let (mut rest, mut turned) = (number, 0);
        loop {
            let digit = match rest % 10 {
                6 => 9,
                9 => 6,
                same @ (0 | 1 | 8) => same,
                // ova cifra naopačke ne postoji, pa ostatak nije važan
                _ => return false,
            };
            turned = turned * 10 + digit;
            rest /= 10;
            if rest == 0 {
                return turned == number;
            }
        }
    }

    // prvi broj sa n cifara je 10...0; jedino je jednocifren i broj 0
    let first = if n == 1 { 0 } else { 10_u64.pow(n as u32 - 1) };
    (first..10_u64.pow(n as u32))
        .filter(|number| same_turned(*number))
        .map(|number| number.to_string())
        .collect()
}
