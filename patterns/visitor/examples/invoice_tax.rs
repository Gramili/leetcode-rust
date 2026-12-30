//! Porez na fakturi: vrste stavki se retko menjaju, a poreska pravila
//! često. Svaka država je jedan posetilac.

/// Visitor: po jedna metoda za svaku vrstu stavke.
trait TaxRules {
    fn book(&mut self, price: u32);
    fn food(&mut self, price: u32);
    fn service(&mut self, price: u32, hours: u32);
}

/// Element.
trait Item {
    fn accept(&self, rules: &mut dyn TaxRules);
}

struct Book {
    price: u32,
}
struct Food {
    price: u32,
}
/// Stavka drugačijeg oblika: ima cenu sata i broj sati.
struct Service {
    hourly: u32,
    hours: u32,
}

impl Item for Book {
    fn accept(&self, rules: &mut dyn TaxRules) {
        rules.book(self.price);
    }
}
impl Item for Food {
    fn accept(&self, rules: &mut dyn TaxRules) {
        rules.food(self.price);
    }
}
impl Item for Service {
    fn accept(&self, rules: &mut dyn TaxRules) {
        rules.service(self.hourly * self.hours, self.hours);
    }
}

/// ConcreteVisitor: stopa zavisi samo od vrste stavke.
#[derive(Default)]
struct Home {
    tax: u32,
}

impl TaxRules for Home {
    fn book(&mut self, price: u32) {
        self.tax += price / 10; // 10 %
    }
    fn food(&mut self, price: u32) {
        self.tax += price / 10; // i hrana 10 %
    }
    fn service(&mut self, price: u32, _hours: u32) {
        self.tax += price / 5; // 20 %
    }
}

/// ConcreteVisitor: pravilo koje gleda i prethodne stavke.
#[derive(Default)]
struct Abroad {
    tax: u32,
    free_left: u32,
}

impl TaxRules for Abroad {
    fn book(&mut self, _price: u32) {} // knjige su oslobođene
    fn food(&mut self, price: u32) {
        // Oslobođen je samo deo do ukupne granice.
        let free = price.min(self.free_left);
        self.free_left -= free;
        self.tax += (price - free) / 4; // 25 %
    }
    fn service(&mut self, price: u32, hours: u32) {
        // Kratke usluge se ne oporezuju.
        if hours > 2 {
            self.tax += price / 4;
        }
    }
}

fn main() {
    let invoice: [Box<dyn Item>; 4] = [
        Box::new(Book { price: 1000 }),
        Box::new(Food { price: 600 }),
        Box::new(Food { price: 800 }),
        Box::new(Service {
            hourly: 500,
            hours: 2,
        }),
    ];
    let mut home = Home::default();
    let mut abroad = Abroad {
        tax: 0,
        free_left: 1000,
    };
    for item in &invoice {
        // Ista faktura, dva posetioca, nijedna izmena stavki.
        item.accept(&mut home);
        item.accept(&mut abroad);
        println!("kod kuće {}, napolju {}", home.tax, abroad.tax);
    }
}
