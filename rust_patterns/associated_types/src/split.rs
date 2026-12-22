use std::ops::Mul;

/// Dužina u metrima.
#[derive(Clone, Copy)]
pub struct Meters(pub u32);
/// Površina u kvadratnim metrima.
pub struct Area(pub u32);
/// Cena jednog kvadratnog metra.
pub struct Price(pub u32);
/// Iznos u dinarima.
pub struct Money(pub u32);

// Oblik iz biblioteke: desna strana je parametar, rezultat pridružen.
//     trait Mul<Rhs = Self> { type Output; ... }

/// Dužina puta broj ostaje dužina.
impl Mul<u32> for Meters {
    type Output = Meters;
    fn mul(self, count: u32) -> Meters {
        Meters(self.0 * count)
    }
}

/// Isti levi tip, druga desna strana: nov `impl` je dozvoljen.
impl Mul<Meters> for Meters {
    type Output = Area;
    fn mul(self, width: Meters) -> Area {
        Area(self.0 * width.0)
    }
}

impl Mul<Price> for Area {
    type Output = Money;
    fn mul(self, price: Price) -> Money {
        Money(self.0 * price.0)
    }
}

/// Cena trave: `n` traka iste dužine i širine.
pub fn cost(length: Meters, n: u32, width: Meters, price: Price) -> Money {
    // Svaki međurezultat sledi iz dva tipa koja su već poznata.
    length * n * width * price
}
