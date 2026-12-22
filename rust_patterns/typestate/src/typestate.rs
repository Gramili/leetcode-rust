/// Tri stanja su tri tipa. Prva dva nemaju podatke ni veličinu.
pub struct Closed;
pub struct Open;

/// Ime korisnika postoji samo dok je neko prijavljen.
pub struct LoggedIn {
    user: String,
}

/// Stanja u kojima veza postoji, pa može i da se zatvori.
pub trait Online: sealed::Sealed {}
impl Online for Open {}
impl Online for LoggedIn {}

/// Modul je privatan, pa spolja niko ne može da doda svoje stanje.
mod sealed {
    pub trait Sealed {}
    impl Sealed for super::Open {}
    impl Sealed for super::LoggedIn {}
}

/// `S` je stanje. Vrednost i tip se uvek menjaju zajedno.
#[must_use]
pub struct Connection<S> {
    wire: Vec<String>,
    state: S,
}

#[derive(Debug, PartialEq)]
pub struct EmptyName;

/// Neuspela prijava: veza kakva je bila, i razlog.
pub type Failed = (Connection<Open>, EmptyName);

impl Connection<Closed> {
    /// Jedini način da se dođe do veze: počinje se od zatvorene.
    #[allow(clippy::new_without_default)]
    pub fn new() -> Self {
        let wire = Vec::new();
        Connection {
            wire,
            state: Closed,
        }
    }

    pub fn open(mut self) -> Connection<Open> {
        self.wire.push("HELLO".to_string());
        self.become_state(Open)
    }
}

impl Connection<Open> {
    /// Prelaz može da ne uspe. Tada se otvorena veza vraća nazad, jer
    /// bi je inače neuspela prijava progutala.
    pub fn login(mut self, user: &str) -> Result<Connection<LoggedIn>, Failed> {
        if user.is_empty() {
            return Err((self, EmptyName));
        }
        self.wire.push(format!("LOGIN {user}"));
        let user = user.to_string();
        Ok(self.become_state(LoggedIn { user }))
    }
}

impl Connection<LoggedIn> {
    /// Stanje se ne menja, pa je dovoljno `&mut self`. Provere nema:
    /// kad se metoda izvršava, prijava je sigurno prošla.
    pub fn send(&mut self, text: &str) {
        let user = &self.state.user;
        self.wire.push(format!("SEND {user}: {text}"));
    }
}

impl<S: Online> Connection<S> {
    /// Ista metoda za otvorenu i za prijavljenu vezu.
    pub fn close(mut self) -> Connection<Closed> {
        self.wire.push("BYE".to_string());
        // Staro stanje se odbacuje, a sa njim i prijava.
        self.become_state(Closed)
    }
}

impl<S> Connection<S> {
    /// Redovi poslati serveru; ovo sme u svakom stanju.
    pub fn wire(&self) -> &[String] {
        &self.wire
    }

    /// Jedino mesto gde se menja tip. Privatno, pa prelaze određuju
    /// samo metode iznad.
    fn become_state<T>(self, state: T) -> Connection<T> {
        let wire = self.wire;
        Connection { wire, state }
    }
}
