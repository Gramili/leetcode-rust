/// Porudžbina je uvek tačno jedno od ovoga, nikad dva odjednom.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum State {
    New,
    Paid,
    Shipped,
    // Podatak postoji samo u stanju u kome nešto znači.
    Canceled { refund: bool },
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Action {
    Pay,
    Ship,
    Cancel,
}

impl Action {
    pub fn parse(name: &str) -> Option<Action> {
        match name {
            "plati" => Some(Action::Pay),
            "pošalji" => Some(Action::Ship),
            "otkaži" => Some(Action::Cancel),
            _ => None,
        }
    }
}

impl State {
    /// Cela tabela prelaza. Nema grane `_` za stanje, pa novo stanje ne
    /// može da se doda dok se ovde ne odluči šta dozvoljava.
    pub fn next(self, action: Action) -> Option<State> {
        use Action::*;
        use State::*;
        match (self, action) {
            (New, Pay) => Some(Paid),
            (New, Cancel) => Some(Canceled { refund: false }),
            (Paid, Ship) => Some(Shipped),
            (Paid, Cancel) => Some(Canceled { refund: true }),
            // Odbijeno, napisano isto tako izričito.
            (New, Ship) | (Paid, Pay) => None,
            (Shipped | Canceled { .. }, _) => None,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            State::New => "nova",
            State::Paid => "plaćena",
            State::Shipped => "poslata",
            State::Canceled { refund: false } => "otkazana",
            State::Canceled { refund: true } => "otkazana uz povraćaj",
        }
    }
}

pub fn run(actions: &[&str]) -> String {
    let (mut state, mut refused) = (State::New, 0);
    for action in actions.iter().filter_map(|name| Action::parse(name)) {
        match state.next(action) {
            Some(next) => state = next,
            None => refused += 1,
        }
    }
    format!("{}, odbijeno: {refused}", state.name())
}
