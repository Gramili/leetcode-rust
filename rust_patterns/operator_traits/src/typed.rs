use std::iter::Sum;
use std::ops::Add;

/// Dinari. Sabiraju se samo sa dinarima.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Rsd(pub i64);

/// Evri. Do zbira u dinarima stižu samo preko kursa.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Eur(pub i64);

impl Add for Rsd {
    type Output = Rsd;

    // Desna strana je istog tipa, pa pitanje valute ne postoji.
    fn add(self, other: Rsd) -> Rsd {
        Rsd(self.0 + other.0)
    }
}

/// Da bi `sum()` radio i nad dinarima; prazan zbir je nula.
impl Sum for Rsd {
    fn sum<I: Iterator<Item = Rsd>>(prices: I) -> Rsd {
        prices.fold(Rsd(0), |sum, price| sum + price)
    }
}

impl Eur {
    /// Kurs je u potpisu, pa se vidi da bez njega ne ide.
    pub fn to_rsd(self, rate: i64) -> Rsd {
        Rsd(self.0 * rate)
    }
}

/// Račun kakav stigne spolja: valuta se sazna tek u radu.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Price {
    Rsd(Rsd),
    Eur(Eur),
}

/// Zbir svih računa u dinarima.
pub fn total(prices: &[Price], rate: i64) -> Rsd {
    let in_rsd = prices.iter().map(|price| match *price {
        Price::Rsd(rsd) => rsd,
        Price::Eur(eur) => eur.to_rsd(rate),
    });
    // Ovde su svi iznosi već dinari.
    in_rsd.sum()
}
