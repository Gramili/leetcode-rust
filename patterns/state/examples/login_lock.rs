//! Prijava sa zaključavanjem: stanje je `enum`, a brojač pokušaja i kraj
//! zabrane postoje samo u stanju kome pripadaju.

/// State: tri stanja, svako sa svojim podacima.
#[derive(Debug)]
enum Login {
    Open { failed: u32 },
    Locked { until: u32 },
    Inside,
}

impl Login {
    /// Ceo prelaz je na jednom mestu; vreme (u sekundama) je ulaz.
    fn attempt(self, now: u32, correct: bool) -> Login {
        use Login::{Inside, Locked, Open};
        let until = now + 60; // ako se nalog sada zaključa
        match self {
            // Dok zabrana traje, ni tačna lozinka ne pomaže.
            Locked { until: end } if now < end => self,
            Open { failed: 2 } if !correct => Locked { until },
            Open { failed: n } if !correct => Open { failed: n + 1 },
            // Zabrana je istekla: brojanje kreće iz početka.
            Locked { .. } if !correct => Open { failed: 1 },
            Open { .. } | Locked { .. } => Inside,
            Inside => self,
        }
    }
}

/// Context: drži trenutno stanje jednog naloga.
struct Account {
    login: Login,
}

impl Account {
    fn enter(&mut self, now: u32, password: &str) {
        let correct = password == "tajna";
        // Staro stanje se uzima, a na njegovo mesto ide privremeno.
        let old = std::mem::replace(&mut self.login, Login::Inside);
        self.login = old.attempt(now, correct);
        println!("{now:>3} s: {:?}", self.login);
    }
}

fn main() {
    let login = Login::Open { failed: 0 };
    let mut account = Account { login };
    account.enter(0, "a1"); // prva greška
    account.enter(5, "a2"); // druga greška
    account.enter(9, "a3"); // treća greška
    account.enter(20, "tajna"); // tačno, ali prerano
    account.enter(69, "tajna"); // zabrana je istekla
}
