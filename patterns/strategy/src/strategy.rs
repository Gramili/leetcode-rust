/// Strategy: jedan način da se iz mase dobije cena.
pub trait Tariff {
    fn name(&self) -> &'static str;
    fn price(&self, kilos: u32) -> u32;
}

/// ConcreteStrategy: polazna cena i dodatak za svaki kilogram.
pub struct Post {
    pub start: u32,
    pub per_kilo: u32,
}

impl Tariff for Post {
    fn name(&self) -> &'static str {
        "pošta"
    }
    fn price(&self, kilos: u32) -> u32 {
        self.start + self.per_kilo * kilos
    }
}

/// Prvih `included` kilograma je u ceni, ostali se doplaćuju.
pub struct Courier {
    pub start: u32,
    pub included: u32,
    pub extra: u32,
}

impl Tariff for Courier {
    fn name(&self) -> &'static str {
        "kurir"
    }
    fn price(&self, kilos: u32) -> u32 {
        self.start + self.extra * kilos.saturating_sub(self.included)
    }
}

/// Dve veličine pretinca, bez računanja po kilogramu.
pub struct Locker;

impl Tariff for Locker {
    fn name(&self) -> &'static str {
        "paketomat"
    }
    fn price(&self, kilos: u32) -> u32 {
        if kilos > 3 { 500 } else { 300 }
    }
}

/// Context: ima ponuđene tarife, a nijednu formulu.
pub struct Checkout {
    pub offered: Vec<Box<dyn Tariff>>,
}

impl Checkout {
    pub fn cheapest(&self, kilos: u32) -> Option<&dyn Tariff> {
        let tariffs = self.offered.iter().map(|tariff| tariff.as_ref());
        tariffs.min_by_key(|tariff| tariff.price(kilos))
    }
}

/// Klijent: jedini zna koja tarifa stoji iza kog naziva.
pub fn tariff(name: &str) -> Option<Box<dyn Tariff>> {
    match name {
        "pošta" => Some(Box::new(Post {
            start: 200,
            per_kilo: 60,
        })),
        "kurir" => Some(Box::new(Courier {
            start: 380,
            included: 2,
            extra: 30,
        })),
        "paketomat" => Some(Box::new(Locker)),
        _ => None,
    }
}

pub fn run(names: &[&str], grams: u32) -> String {
    let kilos = grams.div_ceil(1000);
    let offered = names.iter().filter_map(|name| tariff(name)).collect();
    let checkout = Checkout { offered };
    let Some(best) = checkout.cheapest(kilos) else {
        return "nema ponuđenih načina".to_string();
    };
    // I predlog i naplata pitaju isti objekat.
    let (promised, charged) = (best.price(kilos), best.price(kilos));
    format!("{}: obećano {promised}, naplaćeno {charged}", best.name())
}
