use std::ops::Add;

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

impl Add for Money {
    type Output = Money;

    fn add(self, other: Money) -> Money {
        Money {
            amount: self.amount + other.amount,
            // Neka valuta mora da se upiše, pa je uzeta ona sa leve strane.
            currency: self.currency,
        }
    }
}

/// Zbir svih računa; za prazan spisak nema ni valute, ni zbira.
pub fn total(prices: &[Money]) -> Option<Money> {
    prices.iter().copied().reduce(|sum, price| sum + price)
}
