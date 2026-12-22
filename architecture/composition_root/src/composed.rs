/// Šta podsetnik traži od sata.
pub trait Clock {
    fn today(&self) -> i64;
}

/// Šta podsetnik traži od pošte.
pub trait Mailer {
    fn send(&mut self, name: &str);
}

/// Podsetnik ne pravi ništa. Sve što mu treba piše u njegovom tipu.
pub struct Reminder<C, M> {
    pub clock: C,
    pub mailer: M,
}

impl<C: Clock, M: Mailer> Reminder<C, M> {
    pub fn run(&mut self, users: &[(&str, i64)]) {
        let today = self.clock.today();
        for &(name, until) in users {
            if (0..=3).contains(&(until - today)) {
                self.mailer.send(name);
            }
        }
    }
}

/// Sat koji pokazuje zadati dan. Pravi bi čitao sistemsko vreme.
pub struct FixedClock(pub i64);

impl Clock for FixedClock {
    fn today(&self) -> i64 {
        self.0
    }
}

/// Pošta koja samo pamti kome je pisala. Prava bi držala vezu.
#[derive(Default)]
pub struct Outbox(pub Vec<String>);

impl Mailer for Outbox {
    fn send(&mut self, name: &str) {
        self.0.push(name.to_string());
    }
}

/// Mesto spajanja: jedino ovde piše koji sat i koja pošta.
pub fn compose(day: i64) -> Reminder<FixedClock, Outbox> {
    let clock = FixedClock(day);
    let mailer = Outbox::default();
    Reminder { clock, mailer }
}
