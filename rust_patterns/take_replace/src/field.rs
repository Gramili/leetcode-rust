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

pub struct Parcel {
    pub state: State,
}

impl Parcel {
    pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {
        match (&mut self.state, event) {
            (State::Open { items }, Event::Add(name)) => {
                items.push(name);
            }
            (State::Open { items }, Event::Seal) if !items.is_empty() => {
                // Iznosi se samo spisak; u starom stanju ostaje prazan.
                let sealed = mem::take(items);
                // Staro stanje nestaje, ali u njemu više nema šta.
                self.state = State::Sealed { items: sealed };
            }
            (State::Sealed { items }, Event::Send(code)) => {
                // Isti potez; broj `code` je običan podatak i ne smeta.
                let contents = mem::take(items);
                self.state = State::Sent {
                    items: contents,
                    code,
                };
            }
            // Odluka je pala pre iznošenja, pa stanje ostaje celo.
            _ => return Err(Rejected),
        }
        Ok(())
    }
}
