//! Odobravanje troška: svako odobrava do svog iznosa, a preko toga
//! prosleđuje nadređenom. Lanac može i da se završi bez odgovora.

/// Zahtev koji putuje kroz lanac.
struct Expense {
    who: &'static str,
    amount: u32,
}

/// Handler: jedna osoba. Svi su istog tipa, razlikuju se po podacima.
struct Approver {
    name: &'static str,
    limit: u32,
    next: Option<Box<Approver>>,
}

impl Approver {
    /// Ko odobrava, ili `None` kad niko u lancu nema toliko ovlašćenje.
    fn approve(&self, e: &Expense) -> Option<&str> {
        // Svoj trošak niko ne odobrava sam sebi, ma koliki bio.
        let own = e.who == self.name;
        if !own && e.amount <= self.limit {
            return Some(self.name);
        }
        // `?` ovde znači: nema nadređenog, zahtev je ispao iz lanca.
        self.next.as_ref()?.approve(e)
    }
}

/// Nadređeni, ako ga ima. Lanac se sastavlja od kraja, kao i svaka lista.
type Next = Option<Approver>;

fn link(name: &'static str, limit: u32, next: Next) -> Approver {
    Approver {
        name,
        limit,
        next: next.map(Box::new),
    }
}

fn main() {
    let director = link("Vera", 100_000, None);
    let manager = link("Marko", 20_000, Some(director));
    let lead = link("Ana", 5_000, Some(manager));

    let expenses = [
        Expense {
            who: "Ivan",
            amount: 3_000,
        },
        Expense {
            who: "Ivan",
            amount: 18_000,
        },
        Expense {
            who: "Ana",
            amount: 900,
        },
        Expense {
            who: "Ivan",
            amount: 250_000,
        },
    ];
    for e in &expenses {
        // Prevodilac traži da se obradi i slučaj bez odgovora.
        let by = lead.approve(e).unwrap_or("niko, ide na sednicu");
        println!("{} {}: {by}", e.who, e.amount);
    }
}
