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

/// Jedan pokušaj naplate. Potpis kaže samo: može da ne uspe.
pub fn pay(
    bank: &mut Bank,
    // Onako kako je kupac upisao.
    amount: &str,
    card: Card,
) -> Result<u32, Box<dyn Error>> {
    // Upitnik svaku grešku spakuje u kutiju, koje god vrste bila.
    let amount: u32 = amount.parse()?;
    bank.charge(card)?;
    Ok(amount)
}

/// Pozivalac: najviše tri pokušaja, a odluka zavisi od greške.
pub fn settle(bank: &mut Bank, amount: &str, card: Card) -> Outcome {
    for _ in 0..3 {
        let error = match pay(bank, amount, card) {
            Ok(paid) => return Outcome::Paid(paid),
            Err(error) => error,
        };
        // Vrste koje mogu da budu unutra pozivalac mora da zna sam.
        if error.is::<ParseIntError>() {
            return Outcome::FixAmount;
        }
        match error.downcast_ref::<BankError>() {
            Some(BankError::Timeout) => {}
            Some(BankError::CardExpired) => return Outcome::OtherCard,
            Some(BankError::CardStolen) => return Outcome::Refused,
            // Nešto čega se niko nije setio završi ovde.
            None => return Outcome::Refused,
        }
    }
    Outcome::Later
}
