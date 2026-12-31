use std::fmt;
use std::str::FromStr;

/// Iznos u parama: 1205 je 12 dinara i 5 para.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Money {
    pub cents: i64,
}

#[derive(Debug, PartialEq)]
pub struct ParseMoneyError;

impl fmt::Display for ParseMoneyError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str("iznos se piše kao 12.05")
    }
}

impl std::error::Error for ParseMoneyError {}

/// Uvek dve cifre za pare. `FromStr` čita sve što ovo ispiše.
impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        // Znak ide posebno; bez njega nema ni negativnog ostatka.
        let size = self.cents.unsigned_abs();
        let digits = format!("{}.{:02}", size / 100, size % 100);
        // Dopisuje minus i poštuje širinu, na primer `{:>10}`.
        f.pad_integral(self.cents >= 0, "", &digits)
    }
}

/// Čita oblik iz `Display`, i još „12“ i „12.5“ kako pišu ljudi.
impl FromStr for Money {
    type Err = ParseMoneyError;

    fn from_str(text: &str) -> Result<Self, Self::Err> {
        // Znak se skida prvi: u „-0.05“ ga sam broj 0 ne bi sačuvao.
        let (minus, rest) = match text.strip_prefix('-') {
            Some(rest) => (true, rest),
            None => (false, text),
        };
        let (whole, frac) = rest.split_once('.').unwrap_or((rest, "00"));
        let scale = match frac.len() {
            1 => 10,
            2 => 1,
            _ => return Err(ParseMoneyError),
        };
        // `parse` bi primio i „+5“, pa se cifre proveravaju ovde.
        let mut signs = whole.bytes().chain(frac.bytes());
        if !signs.all(|b| b.is_ascii_digit()) {
            return Err(ParseMoneyError);
        }
        let whole: u64 = whole.parse().map_err(|_| ParseMoneyError)?;
        let frac: i128 = frac.parse().map_err(|_| ParseMoneyError)?;
        // Šire od i64, da stane i najmanji iznos pre dodavanja znaka.
        let size = i128::from(whole) * 100 + frac * scale;
        let cents = if minus { -size } else { size };
        let cents = i64::try_from(cents).map_err(|_| ParseMoneyError)?;
        Ok(Money { cents })
    }
}

/// Po jedan iznos u redu.
pub fn save(list: &[Money]) -> String {
    list.iter().map(|m| format!("{m}\n")).collect()
}

pub fn load(text: &str) -> Vec<Result<Money, ParseMoneyError>> {
    text.lines().map(str::parse).collect()
}
