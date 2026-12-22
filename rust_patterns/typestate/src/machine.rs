/// Stanje je vrednost, pa može da se sazna tek dok program radi.
pub enum State {
    Closed,
    Open,
    // Ime i ovde postoji samo uz prijavu.
    LoggedIn { user: String },
}

/// Poziv je podatak: stiže iz mreže, iz reda čekanja, od korisnika.
#[derive(Clone, Copy)]
pub enum Call<'a> {
    Open,
    Login(&'a str),
    Send(&'a str),
    Close,
}

/// Jedan tip za sva stanja, pa različite veze staju u isti `Vec`.
pub struct Connection {
    pub wire: Vec<String>,
    pub state: State,
}

impl Connection {
    pub fn apply(&mut self, call: Call) -> Result<(), &'static str> {
        // Svih dvanaest parova na jednom mestu: prvo dozvoljeni.
        match (&self.state, call) {
            (State::Closed, Call::Open) => {
                self.wire.push("HELLO".to_string());
                self.state = State::Open;
            }
            (State::Open, Call::Login(user)) => {
                self.wire.push(format!("LOGIN {user}"));
                let user = user.to_string();
                self.state = State::LoggedIn { user };
            }
            (State::LoggedIn { user }, Call::Send(text)) => {
                self.wire.push(format!("SEND {user}: {text}"));
            }
            (State::Open | State::LoggedIn { .. }, Call::Close) => {
                self.wire.push("BYE".to_string());
                // Celo stanje se zameni, pa ime ne može da zaostane.
                self.state = State::Closed;
            }
            // Zatim odbijeni, svaki sa razlogom.
            (State::Closed, _) => return Err("nije otvorena"),
            (State::Open, Call::Send(_)) => return Err("nije prijavljena"),
            (_, Call::Open) => return Err("već otvorena"),
            (_, Call::Login(_)) => return Err("već prijavljena"),
        }
        Ok(())
    }
}

/// Izvrši pozive redom; vraća redove za server i broj odbijenih.
pub fn run(calls: &[&str]) -> (Vec<String>, usize) {
    let wire = Vec::new();
    let mut conn = Connection {
        wire,
        state: State::Closed,
    };
    let mut refused = 0;
    for &name in calls {
        let call = match name {
            "otvori" => Call::Open,
            "prijavi" => Call::Login("ana"),
            "pošalji" => Call::Send("zdravo"),
            "zatvori" => Call::Close,
            _ => continue,
        };
        // Odgovor se zna tek ovde, dok program radi.
        if conn.apply(call).is_err() {
            refused += 1;
        }
    }
    (conn.wire, refused)
}
