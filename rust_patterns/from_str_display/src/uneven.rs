use std::fmt;
use std::str::FromStr;

/// Iznos u parama: 1205 je 12 dinara i 5 para.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Money {
    pub cents: i64,
}

#[derive(Debug, PartialEq)]
pub struct ParseMoneyError;

impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        // Dinari, tačka, pare.
        write!(f, "{}.{}", self.cents / 100, self.cents % 100)
    }
}

impl FromStr for Money {
    type Err = ParseMoneyError;

    fn from_str(text: &str) -> Result<Self, Self::Err> {
        let (whole, frac) = text.split_once('.').ok_or(ParseMoneyError)?;
        let whole: i64 = whole.parse().map_err(|_| ParseMoneyError)?;
        let pare: u8 = frac.parse().map_err(|_| ParseMoneyError)?;
        // Čovek „0.5“ piše za pola dinara, dakle 50 para.
        let pare = if frac.len() == 1 { pare * 10 } else { pare };
        let cents = whole * 100 + i64::from(pare);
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
