//! Isti redosled koraka, dva različita proizvoda: tekst računa i porez.

/// Builder iz knjige: koraci bez ijedne reči o tome šta nastaje.
trait ReceiptBuilder {
    fn item(&mut self, name: &str, price: u32, rate: u32);
    fn total(&mut self, sum: u32);
}

/// ConcreteBuilder: pravi tekst za štampač.
#[derive(Default)]
struct Printed {
    lines: Vec<String>,
}

impl ReceiptBuilder for Printed {
    fn item(&mut self, name: &str, price: u32, _rate: u32) {
        self.lines.push(format!("{name:<6}{price:>5}"));
    }
    fn total(&mut self, sum: u32) {
        self.lines.push(format!("{:<6}{sum:>5}", "ukupno"));
    }
}

impl Printed {
    fn finish(self) -> String {
        self.lines.join("\n")
    }
}

/// ConcreteBuilder: iz istih koraka skuplja porez sadržan u ceni.
#[derive(Default)]
struct Tax {
    amount: u32,
}

impl ReceiptBuilder for Tax {
    fn item(&mut self, _name: &str, price: u32, rate: u32) {
        self.amount += price * rate / (100 + rate);
    }
    /// Zbir porezu ne treba, ali korak postoji za sve.
    fn total(&mut self, _sum: u32) {}
}

impl Tax {
    fn finish(self) -> u32 {
        self.amount
    }
}

/// Director: zna redosled i sabiranje, a ne zna šta se pravi.
fn describe_order(builder: &mut dyn ReceiptBuilder) {
    let mut sum = 0;
    for (name, price, rate) in [("hleb", 110, 10), ("čaj", 240, 20)] {
        builder.item(name, price, rate);
        sum += price;
    }
    builder.total(sum);
}

fn main() {
    let mut printed = Printed::default();
    describe_order(&mut printed);
    println!("{}", printed.finish());

    let mut tax = Tax::default();
    describe_order(&mut tax);
    println!("porez: {}", tax.finish());
}
