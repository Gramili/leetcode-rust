use std::mem;

/// Šta se traži od paketa.
#[derive(Clone)]
pub enum Event {
    Add(String),
    Seal,
    Send(u32),
}

/// Događaj ne odgovara stanju, na primer slanje otvorenog paketa.
#[derive(Debug, PartialEq)]
pub struct Rejected;

/// Svako stanje nosi svoje podatke: kod postoji tek posle slanja.
#[derive(Debug, PartialEq)]
pub enum State {
    Open { items: Vec<String> },
    Sealed { items: Vec<String> },
    Sent { items: Vec<String>, code: u32 },
}

/// Ono što ostane u polju dok je pravo stanje napolju.
impl Default for State {
    fn default() -> State {
        State::Open { items: Vec::new() }
    }
}

impl State {
    /// Troši staro stanje i pravi novo; spisak se samo preda dalje.
    fn next(self, event: Event) -> Result<State, Rejected> {
        match (self, event) {
            (State::Open { mut items }, Event::Add(name)) => {
                items.push(name);
                Ok(State::Open { items })
            }
            (State::Open { items }, Event::Seal) if !items.is_empty() => {
                // Spisak menja vlasnika, a tekstovi se ne pomeraju.
                Ok(State::Sealed { items })
            }
            (State::Sealed { items }, Event::Send(code)) => {
                // Uz isti spisak sada ide i kod pošiljke.
                Ok(State::Sent { items, code })
            }
            // Staro stanje je ovde potrošeno i nestaje sa spiskom.
            _ => Err(Rejected),
        }
    }
}

pub struct Parcel {
    pub state: State,
}

impl Parcel {
    pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {
        // Od ovog reda u polju stoji prazan otvoren paket.
        let old = mem::take(&mut self.state);
        // Kod greške se izlazi pre nego što se polje popuni.
        self.state = old.next(event)?;
        Ok(())
    }
}
