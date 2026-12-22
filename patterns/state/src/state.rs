/// State: po jedna metoda za svaku radnju. `None` znači „odbijeno“, i to
/// je podrazumevano, pa stanje piše samo ono što dozvoljava.
pub trait State {
    fn pay(&self) -> Option<Box<dyn State>> {
        None
    }
    fn ship(&self) -> Option<Box<dyn State>> {
        None
    }
    fn cancel(&self) -> Option<Box<dyn State>> {
        None
    }
    fn name(&self) -> &'static str;
}

/// ConcreteState: sva pravila za novu porudžbinu su ovde.
pub struct New;

impl State for New {
    fn pay(&self) -> Option<Box<dyn State>> {
        Some(Box::new(Paid))
    }
    fn cancel(&self) -> Option<Box<dyn State>> {
        // Ništa nije plaćeno, pa nema šta ni da se vrati.
        Some(Box::new(Canceled { refund: false }))
    }
    fn name(&self) -> &'static str {
        "nova"
    }
}

pub struct Paid;

impl State for Paid {
    fn ship(&self) -> Option<Box<dyn State>> {
        Some(Box::new(Shipped))
    }
    fn cancel(&self) -> Option<Box<dyn State>> {
        Some(Box::new(Canceled { refund: true }))
    }
    fn name(&self) -> &'static str {
        "plaćena"
    }
}

/// Krajnje stanje: ne dozvoljava ništa, pa ništa i ne piše.
pub struct Shipped;

impl State for Shipped {
    fn name(&self) -> &'static str {
        "poslata"
    }
}

/// I ovo je krajnje stanje, ali nosi svoj podatak.
pub struct Canceled {
    refund: bool,
}

impl State for Canceled {
    fn name(&self) -> &'static str {
        if self.refund {
            "otkazana uz povraćaj"
        } else {
            "otkazana"
        }
    }
}

/// Context: drži trenutno stanje i ne sadrži nijedno pravilo.
pub struct Order {
    state: Box<dyn State>,
    refused: usize,
}

impl Order {
    fn change(&mut self, next: Option<Box<dyn State>>) {
        match next {
            Some(state) => self.state = state,
            None => self.refused += 1,
        }
    }

    pub fn act(&mut self, action: &str) {
        // Radnja se prosleđuje stanju, kakvo god ono bilo.
        let next = match action {
            "plati" => self.state.pay(),
            "pošalji" => self.state.ship(),
            "otkaži" => self.state.cancel(),
            _ => return,
        };
        self.change(next);
    }
}

pub fn run(actions: &[&str]) -> String {
    let mut order = Order {
        state: Box::new(New),
        refused: 0,
    };
    for action in actions {
        order.act(action);
    }
    format!("{}, odbijeno: {}", order.state.name(), order.refused)
}
