/// Toliko sekundi se čeka kurirska služba, pa se odustaje.
pub const TIMEOUT: u32 = 4;

/// Kurirska služba. Ne javlja se od `from` do `to`, bez `to`.
pub struct Courier {
    pub from: u32,
    pub to: u32,
}

impl Courier {
    /// Pita za cenu dostave. Poziv troši vreme, pa pomera sat.
    pub fn quote(&self, now: &mut u32) -> Option<u32> {
        if (self.from..self.to).contains(now) {
            *now += TIMEOUT;
            return None;
        }
        *now += 1;
        Some(350)
    }
}

/// Porudžbina: kad je kupac dobio odgovor, i da li sa cenom.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Served {
    pub done: u32,
    pub priced: bool,
}

/// Tri stanja prekidača, svako sa podatkom koji samo njemu treba.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum State {
    /// Pozivi prolaze; broje se greške zaredom.
    Closed { failures: u32 },
    /// Pozivi se odbijaju odmah, sve do sekunde `until`.
    Open { until: u32 },
    /// Jedan poziv je pušten na probu, ostali se odbijaju.
    HalfOpen,
}

pub struct Breaker {
    pub state: State,
    /// Posle koliko grešaka zaredom se otvara.
    pub threshold: u32,
    /// Koliko sekundi ostaje otvoren pre probe.
    pub cooldown: u32,
}

impl Breaker {
    /// Sme li poziv sada? Istekla pauza pušta tačno jednu probu.
    pub fn allows(&mut self, now: u32) -> bool {
        match self.state {
            State::Closed { .. } => true,
            State::Open { until } if now >= until => {
                self.state = State::HalfOpen;
                true
            }
            State::Open { .. } | State::HalfOpen => false,
        }
    }

    /// Upisuje ishod poziva koji je bio pušten.
    pub fn record(&mut self, ok: bool, now: u32) {
        let (until, limit) = (now + self.cooldown, self.threshold);
        self.state = match (self.state, ok) {
            // Zakasneo odgovor starog poziva ne menja otvoren prekidač.
            (State::Open { until }, _) => State::Open { until },
            (_, true) => State::Closed { failures: 0 },
            (State::Closed { failures: n }, false) if n + 1 < limit => {
                State::Closed { failures: n + 1 }
            }
            // Prag je dostignut, ili proba nije uspela.
            (_, false) => State::Open { until },
        };
    }
}

/// Isti radnik, ali pre poziva pita prekidač.
pub fn serve(
    arrivals: &[u32],
    courier: &Courier,
    // Živi duže od jedne porudžbine: u njemu je sve što se zna.
    breaker: &mut Breaker,
) -> Vec<Served> {
    let mut now = 0;
    let mut served = Vec::new();
    for &at in arrivals {
        now = now.max(at);
        let mut priced = false;
        if breaker.allows(now) {
            priced = courier.quote(&mut now).is_some();
            breaker.record(priced, now);
        }
        // Bez poziva sat stoji: kupac odmah dobija odgovor bez cene.
        served.push(Served { done: now, priced });
    }
    served
}
