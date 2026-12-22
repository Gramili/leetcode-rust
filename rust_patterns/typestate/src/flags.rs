/// Veza sa serverom za poruke. Dokle se stiglo, pamte dve zastavice.
#[derive(Default)]
pub struct Connection {
    /// Redovi poslati serveru, redom.
    pub wire: Vec<String>,
    is_open: bool,
    is_logged_in: bool,
    // Prazno dok se niko ne prijavi, a polje postoji uvek.
    user: String,
}

impl Connection {
    pub fn open(&mut self) -> Result<(), &'static str> {
        if self.is_open {
            return Err("već otvorena");
        }
        self.wire.push("HELLO".to_string());
        self.is_open = true;
        Ok(())
    }

    pub fn login(&mut self, user: &str) -> Result<(), &'static str> {
        if !self.is_open {
            return Err("nije otvorena");
        }
        if self.is_logged_in {
            return Err("već prijavljena");
        }
        self.wire.push(format!("LOGIN {user}"));
        self.user = user.to_string();
        self.is_logged_in = true;
        Ok(())
    }

    pub fn send(&mut self, text: &str) -> Result<(), &'static str> {
        // Svaka metoda iz početka proverava dokle se stiglo.
        if !self.is_open {
            return Err("nije otvorena");
        }
        if !self.is_logged_in {
            return Err("nije prijavljena");
        }
        self.wire.push(format!("SEND {}: {text}", self.user));
        Ok(())
    }

    pub fn close(&mut self) -> Result<(), &'static str> {
        if !self.is_open {
            return Err("nije otvorena");
        }
        self.wire.push("BYE".to_string());
        // Prijava važi samo dok traje veza. Druga zastavica ostaje
        // upaljena, i ništa ne podseća da i nju treba ugasiti.
        self.is_open = false;
        Ok(())
    }
}

/// Izvrši pozive redom; vraća redove za server i broj odbijenih.
pub fn run(calls: &[&str]) -> (Vec<String>, usize) {
    let (mut conn, mut refused) = (Connection::default(), 0);
    for &call in calls {
        let done = match call {
            "otvori" => conn.open(),
            "prijavi" => conn.login("ana"),
            "pošalji" => conn.send("zdravo"),
            "zatvori" => conn.close(),
            _ => Err("nepoznat poziv"),
        };
        if done.is_err() {
            refused += 1;
        }
    }
    (conn.wire, refused)
}
