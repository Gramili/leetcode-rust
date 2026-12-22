use std::error::Error;
use std::fmt;
use std::num::ParseIntError;

/// Kartica kojom se plaća, onako kako je vidi banka.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Card {
    Valid,
    Expired,
    Stolen,
}

/// Šta prodavnica radi sa uplatom, kad je sve gotovo.
#[derive(Debug, PartialEq)]
pub enum Outcome {
    Paid(u32),
    FixAmount,
    OtherCard,
    Refused,
    Later,
}

/// Sve što banka ume da odgovori kad ne naplati.
#[derive(Debug, PartialEq)]
pub enum BankError {
    Timeout,
    CardExpired,
    CardStolen,
}

impl fmt::Display for BankError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Timeout => "vreme je isteklo",
            Self::CardExpired => "kartici je isteklo važenje",
            Self::CardStolen => "kartica je ukradena",
        })
    }
}

impl Error for BankError {}

/// Sve što može da krene loše u `pay`. Prvi uzrok ostaje unutra.
#[derive(Debug, PartialEq)]
pub enum PayError {
    Amount(ParseIntError),
    Bank(BankError),
}

impl From<ParseIntError> for PayError {
    fn from(error: ParseIntError) -> Self {
        Self::Amount(error)
    }
}

impl From<BankError> for PayError {
    fn from(error: BankError) -> Self {
        Self::Bank(error)
    }
}

/// Rečenica samo za ovaj sloj. Uzrok se ne ponavlja: daje ga `source`.
impl fmt::Display for PayError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Amount(_) => "iznos nije broj",
            Self::Bank(_) => "banka nije naplatila",
        })
    }
}

impl Error for PayError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            Self::Amount(error) => Some(error),
            Self::Bank(error) => Some(error),
        }
    }
}

/// Zamenjuje pravu banku: prvih `late` poziva ostane bez odgovora.
pub struct Bank {
    pub late: u32,
    pub calls: u32,
}

impl Bank {
    pub fn charge(&mut self, card: Card) -> Result<(), BankError> {
        self.calls += 1;
        if self.calls <= self.late {
            return Err(BankError::Timeout);
        }
        match card {
            Card::Valid => Ok(()),
            Card::Expired => Err(BankError::CardExpired),
            Card::Stolen => Err(BankError::CardStolen),
        }
    }
}

/// Jedan pokušaj naplate. Potpis kaže i šta sve može da ne uspe.
pub fn pay(
    bank: &mut Bank,
    // Onako kako je kupac upisao.
    amount: &str,
    card: Card,
) -> Result<u32, PayError> {
    // Oba upitnika zovu From: svaki uzrok dobije svoju varijantu.
    let amount: u32 = amount.parse()?;
    bank.charge(card)?;
    Ok(amount)
}

/// Pozivalac: najviše tri pokušaja, a odluka zavisi od greške.
pub fn settle(bank: &mut Bank, amount: &str, card: Card) -> Outcome {
    use BankError::{CardExpired, CardStolen, Timeout};
    for _ in 0..3 {
        // Bez grane `_`: nova varijanta mora da dobije svoju odluku.
        match pay(bank, amount, card) {
            Ok(paid) => return Outcome::Paid(paid),
            Err(PayError::Bank(Timeout)) => {}
            Err(PayError::Amount(_)) => return Outcome::FixAmount,
            Err(PayError::Bank(CardExpired)) => return Outcome::OtherCard,
            Err(PayError::Bank(CardStolen)) => return Outcome::Refused,
        }
    }
    Outcome::Later
}
