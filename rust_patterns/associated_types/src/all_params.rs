/// Dužina u metrima.
#[derive(Clone, Copy)]
pub struct Meters(pub u32);
/// Površina u kvadratnim metrima.
pub struct Area(pub u32);
/// Površina u arima; jedan ar je 100 kvadratnih metara.
pub struct Ares(pub u32);
/// Cena jednog kvadratnog metra.
pub struct Price(pub u32);
/// Iznos u dinarima.
pub struct Money(pub u32);

/// Oba tipa su parametri, pa oba bira pozivalac, i `Out`.
pub trait Times<Rhs, Out> {
    fn times(self, rhs: Rhs) -> Out;
}

impl Times<u32, Meters> for Meters {
    fn times(self, count: u32) -> Meters {
        Meters(self.0 * count)
    }
}

impl Times<Meters, Area> for Meters {
    fn times(self, width: Meters) -> Area {
        Area(self.0 * width.0)
    }
}

/// Dodato kasnije, za dvorišta. Isti par, drugi rezultat.
impl Times<Meters, Ares> for Meters {
    fn times(self, width: Meters) -> Ares {
        Ares(self.0 * width.0 / 100)
    }
}

impl Times<Price, Money> for Area {
    fn times(self, price: Price) -> Money {
        Money(self.0 * price.0)
    }
}

/// Cena trave: `n` traka iste dužine i širine.
pub fn cost(length: Meters, n: u32, width: Meters, price: Price) -> Money {
    let strip = length.times(n);
    // Bez napisanog tipa ovaj red se više ne prevodi.
    let floor: Area = strip.times(width);
    floor.times(price)
}
