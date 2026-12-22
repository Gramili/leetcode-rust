/// Dan u nedelji, 0 je ponedeljak.
pub type Day = u8;

/// Šta se desilo na kasi, sa iznosom sa računa.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Change {
    Bought(i32),
    Returned(i32),
    Spent(i32),
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Event {
    pub day: Day,
    pub what: Change,
}

/// Pravilo kojim se od događaja dobijaju bodovi.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Rule {
    Old,
    Fixed,
}

/// Koliko jedan događaj menja bodove.
pub fn effect(what: Change, rule: Rule) -> i32 {
    match (what, rule) {
        (Change::Bought(total), _) => total / 100,
        (Change::Returned(_), Rule::Old) => 0,
        (Change::Returned(total), Rule::Fixed) => -(total / 100),
        (Change::Spent(n), _) => -n,
    }
}

/// Zapamćen međuzbir: bodovi posle prvih `seen` događaja.
pub struct Snapshot {
    pub points: i32,
    pub seen: usize,
    // Kojim pravilom je izračunat.
    pub rule: Rule,
}

/// Snimak se pravi na svaka tri događaja.
pub const EVERY: usize = 3;

pub struct Account {
    pub rule: Rule,
    events: Vec<Event>,
    pub snapshot: Option<Snapshot>,
}

impl Account {
    pub fn new(rule: Rule) -> Self {
        Account {
            rule,
            events: vec![],
            snapshot: None,
        }
    }

    /// Upis bez provere stanja; ona je ista kao u `events`.
    pub fn record(&mut self, event: Event) {
        self.events.push(event);
        let seen = self.events.len();
        if seen.is_multiple_of(EVERY) {
            let (points, _) = self.read(seen);
            let rule = self.rule;
            self.snapshot = Some(Snapshot { points, seen, rule });
        }
    }

    /// Bodovi posle prvih `end` događaja, i koliko ih je pročitano.
    fn read(&self, end: usize) -> (i32, usize) {
        // Vredi samo snimak istog pravila, i ne noviji od pitanja.
        let usable = |s: &&Snapshot| s.rule == self.rule && s.seen <= end;
        let (start, from) = match self.snapshot.as_ref().filter(usable) {
            Some(s) => (s.points, s.seen),
            None => (0, 0),
        };
        let rest = &self.events[from..end];
        let sum: i32 = rest.iter().map(|e| effect(e.what, self.rule)).sum();
        (start + sum, rest.len())
    }

    pub fn now(&self) -> (i32, usize) {
        self.read(self.events.len())
    }

    pub fn on_day(&self, day: Day) -> (i32, usize) {
        self.read(self.events.partition_point(|e| e.day <= day))
    }
}
