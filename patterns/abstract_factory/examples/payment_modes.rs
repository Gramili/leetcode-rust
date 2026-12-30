//! Probno i pravo okruženje: naplata i brojevi računa ne smeju da se
//! pomešaju.

/// AbstractProduct: ko uzima novac.
trait Gateway {
    fn charge(&self, amount: u32) -> String;
}

/// AbstractProduct: kako se broje računi.
trait Numbering {
    fn label(&self, n: u32) -> String;
}

/// AbstractFactory: okruženje daje oba dela.
trait Environment {
    fn gateway(&self) -> Box<dyn Gateway>;
    fn numbering(&self) -> Box<dyn Numbering>;
}

// ----- porodica za probu -----
struct FakeCard;
impl Gateway for FakeCard {
    fn charge(&self, amount: u32) -> String {
        format!("{amount} din, novac nije uzet")
    }
}

struct TestNumbers;
impl Numbering for TestNumbers {
    fn label(&self, n: u32) -> String {
        format!("TEST-{n:04}")
    }
}

struct Sandbox;
impl Environment for Sandbox {
    fn gateway(&self) -> Box<dyn Gateway> {
        Box::new(FakeCard)
    }
    fn numbering(&self) -> Box<dyn Numbering> {
        Box::new(TestNumbers)
    }
}

// ----- porodica za stvarni rad -----
struct Bank;
impl Gateway for Bank {
    fn charge(&self, amount: u32) -> String {
        format!("{amount} din, naplaćeno")
    }
}

struct LegalNumbers {
    year: u32,
}
impl Numbering for LegalNumbers {
    fn label(&self, n: u32) -> String {
        format!("{}/{n:04}", self.year)
    }
}

struct Live {
    year: u32,
}
impl Environment for Live {
    fn gateway(&self) -> Box<dyn Gateway> {
        Box::new(Bank)
    }
    /// Podatak iz fabrike prelazi u deo koji ona pravi.
    fn numbering(&self) -> Box<dyn Numbering> {
        Box::new(LegalNumbers { year: self.year })
    }
}

/// Jedino mesto gde se okruženje bira. Nepoznato ime nije ni jedno.
fn environment(name: &str) -> Result<Box<dyn Environment>, String> {
    match name {
        "sandbox" => Ok(Box::new(Sandbox)),
        "live" => Ok(Box::new(Live { year: 2026 })),
        _ => Err(format!("nepoznato okruženje: {name}")),
    }
}

/// Klijent: isti kod u probi i u radu.
fn checkout(env: &dyn Environment, amount: u32) -> String {
    let label = env.numbering().label(1);
    format!("{label}: {}", env.gateway().charge(amount))
}

fn main() {
    for name in ["sandbox", "live", "prod"] {
        match environment(name) {
            Ok(env) => println!("{}", checkout(&*env, 500)),
            Err(why) => println!("{why}"),
        }
    }
}
