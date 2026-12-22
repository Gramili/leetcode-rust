/// Component: sve što ume da kaže svoj iznos, i cena i svaki omotač.
pub trait Price {
    fn amount(&self) -> u32;
}

/// ConcreteComponent: sama cena, najdublji sloj.
pub struct Base(pub u32);

impl Price for Base {
    fn amount(&self) -> u32 {
        self.0
    }
}

/// Decorator: deset odsto manje od onoga što je unutra.
pub struct Discount<P>(pub P);

impl<P: Price> Price for Discount<P> {
    fn amount(&self) -> u32 {
        // Prvo se pita unutrašnji sloj, ma šta on bio.
        let inner = self.0.amount();
        inner - inner / 10
    }
}

/// Decorator: 200 dinara manje, ali nikad ispod nule.
pub struct Coupon<P>(pub P);

impl<P: Price> Price for Coupon<P> {
    fn amount(&self) -> u32 {
        self.0.amount().saturating_sub(200)
    }
}

/// Decorator: 300 dinara za dostavu.
pub struct Delivery<P>(pub P);

impl<P: Price> Price for Delivery<P> {
    fn amount(&self) -> u32 {
        self.0.amount() + 300
    }
}

/// I kutija sa cenom je cena, pa omotač može da stane i oko nje.
impl<P: Price + ?Sized> Price for Box<P> {
    fn amount(&self) -> u32 {
        (**self).amount()
    }
}

/// Slaže omotače redom sa spiska: prvi je najbliži ceni.
pub fn wrap(base: u32, extras: &[&str]) -> Box<dyn Price> {
    let mut price: Box<dyn Price> = Box::new(Base(base));
    for &extra in extras {
        // Dosadašnja cena ulazi u nov omotač i postaje njegova.
        price = match extra {
            "popust" => Box::new(Discount(price)),
            "kupon" => Box::new(Coupon(price)),
            "dostava" => Box::new(Delivery(price)),
            _ => price,
        };
    }
    price
}

/// Klijent: vidi samo `Price`, a ne i koliko slojeva ima ispod.
pub fn receipt(price: &dyn Price) -> String {
    format!("za naplatu: {} din", price.amount())
}
