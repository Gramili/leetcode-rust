/// Dan u nedelji, 0 je ponedeljak.
pub type Day = u8;

/// Šta se desilo na kasi, sa iznosom sa računa, a ne sa bodovima.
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

/// Kupac nema toliko bodova.
#[derive(Debug, PartialEq)]
pub struct NotEnough;

/// Koliko jedan događaj menja bodove.
pub fn effect(what: Change, rule: Rule) -> i32 {
    match (what, rule) {
        (Change::Bought(total), _) => total / 100,
        // Propust u prvom pravilu: vraćena roba ne skida bodove.
        (Change::Returned(_), Rule::Old) => 0,
        (Change::Returned(total), Rule::Fixed) => -(total / 100),
        (Change::Spent(n), _) => -n,
    }
}

/// Stanje je zbir učinaka. Ništa ne upisuje i nikoga ne zove.
pub fn points(events: &[Event], rule: Rule) -> i32 {
    events.iter().map(|e| effect(e.what, rule)).sum()
}

/// Nalog nema polje sa bodovima.
pub struct Account {
    pub rule: Rule,
    // Privatno: spolja se može samo dopisati, kroz `record`.
    events: Vec<Event>,
}

impl Account {
    pub fn new(rule: Rule) -> Self {
        Account {
            rule,
            events: vec![],
        }
    }

    /// Prvo odluka, pa upis. Odbijen zahtev nije događaj.
    pub fn record(&mut self, event: Event) -> Result<(), NotEnough> {
        if matches!(event.what, Change::Spent(n) if n > self.now()) {
            return Err(NotEnough);
        }
        self.events.push(event);
        Ok(())
    }

    pub fn now(&self) -> i32 {
        points(&self.events, self.rule)
    }

    /// Isti račun, samo nad kraćim početkom spiska.
    pub fn on_day(&self, day: Day) -> i32 {
        let end = self.events.partition_point(|e| e.day <= day);
        points(&self.events[..end], self.rule)
    }
}
