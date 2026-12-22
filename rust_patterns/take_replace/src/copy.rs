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
                // Spisak je samo pozajmljen, pa novo stanje dobija svoj.
                let sealed = items.clone();
                // Ovde stari spisak nestaje, zajedno sa tekstovima.
                self.state = State::Sealed { items: sealed };
            }
            (State::Sealed { items }, Event::Send(code)) => {
                // Isto i ovde: kopija, pa brisanje originala.
                let contents = items.clone();
                self.state = State::Sent {
                    items: contents,
                    code,
                };
            }
            // Stanje nije dirnuto, pa se ništa i ne vraća.
            _ => return Err(Rejected),
        }
        Ok(())
    }
}
