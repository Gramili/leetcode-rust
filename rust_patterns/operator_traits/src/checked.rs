#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Currency {
    Rsd,
    Eur,
}

/// Iznos sa valutom, u celim jedinicama te valute.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Money {
    pub amount: i64,
    pub currency: Currency,
}

impl Money {
    /// Zbir, ako postoji. Ime podseća na iste metode kod brojeva.
    pub fn checked_add(self, other: Money) -> Option<Money> {
        // Dve valute nemaju zbir dok neko ne kaže kurs.
        if self.currency != other.currency {
            return None;
        }
        // Prevelik iznos je drugi razlog da zbira nema.
        let amount = self.amount.checked_add(other.amount)?;
        Some(Money { amount, ..self })
    }
}

/// Zbir u dinarima, ili redni broj prvog računa koji ne može da uđe.
pub fn total(prices: &[Money]) -> Result<Money, usize> {
    let mut sum = Money {
        amount: 0,
        currency: Currency::Rsd,
    };
    for (i, price) in prices.iter().enumerate() {
        sum = sum.checked_add(*price).ok_or(i + 1)?;
    }
    Ok(sum)
}
