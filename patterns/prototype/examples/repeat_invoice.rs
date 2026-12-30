//! Račun po uzoru na prošlomesečni: šta sme da se kopira, a šta ne.

/// Prototype. Nema `Clone`: potpuna kopija računa ne sme da postoji.
struct Invoice {
    number: u32,
    paid: bool,
    details: Details,
}

/// Deo koji se slobodno prepisuje, pa on jeste `Clone`.
#[derive(Clone)]
struct Details {
    buyer: String,
    items: Vec<(String, u32)>,
}

impl Invoice {
    fn new(number: u32, details: Details) -> Invoice {
        Invoice {
            number,
            paid: false,
            details,
        }
    }

    /// Nov račun po ovom: broj je nov, a plaćanje kreće ispočetka.
    fn repeat(&self, number: u32) -> Invoice {
        Invoice::new(number, self.details.clone())
    }

    fn show(&self) {
        let sum: u32 = self.details.items.iter().map(|i| i.1).sum();
        let state = if self.paid { "plaćen" } else { "čeka" };
        let buyer = &self.details.buyer;
        println!("{}: {buyer}, {sum} din, {state}", self.number);
    }
}

fn main() {
    let details = Details {
        buyer: "Knjižara".to_string(),
        items: vec![("održavanje".to_string(), 3000)],
    };
    let mut march = Invoice::new(41, details);
    march.paid = true;

    let mut april = march.repeat(57);
    // U aprilu je bilo i dodatnog posla.
    april.details.items.push(("nova strana".to_string(), 1500));

    march.show();
    april.show();
}
