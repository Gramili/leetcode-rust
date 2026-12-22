/// Dužina u metrima.
#[derive(Clone, Copy)]
pub struct Meters(pub u32);
/// Površina u kvadratnim metrima.
pub struct Area(pub u32);
/// Cena jednog kvadratnog metra.
pub struct Price(pub u32);
/// Iznos u dinarima.
pub struct Money(pub u32);

/// Oba tipa su pridružena: svaki tip ih bira jednom, za svagda.
pub trait Times {
    type Rhs;
    type Output;
    fn times(self, rhs: Self::Rhs) -> Self::Output;
}

impl Times for Meters {
    type Rhs = Meters;
    type Output = Area;
    fn times(self, width: Meters) -> Area {
        Area(self.0 * width.0)
    }
}

impl Times for Area {
    type Rhs = Price;
    type Output = Money;
    fn times(self, price: Price) -> Money {
        Money(self.0 * price.0)
    }
}

/// `Meters` je svoj `Rhs` već potrošio, pa za broj treba drugi trait.
pub trait Scale {
    fn scale(self, count: u32) -> Self;
}

impl Scale for Meters {
    fn scale(self, count: u32) -> Meters {
        Meters(self.0 * count)
    }
}

/// Cena trave: `n` traka iste dužine i širine.
pub fn cost(length: Meters, n: u32, width: Meters, price: Price) -> Money {
    // Tipovi se nigde ne pišu, ali je isto množenje dobilo dva imena.
    length.scale(n).times(width).times(price)
}
