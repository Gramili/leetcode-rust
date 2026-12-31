pub trait Power {
    fn watts(&self) -> u64;
}

pub trait Named {
    fn name(&self) -> &'static str;
}

/// Uređaj je i potrošač i nešto što ima ime.
pub trait Device: Power + Named {
    fn hours(&self) -> u64;
}

pub struct Lamp {
    pub watts: u64,
}

impl Power for Lamp {
    fn watts(&self) -> u64 {
        self.watts
    }
}

impl Named for Lamp {
    fn name(&self) -> &'static str {
        "lampa"
    }
}

impl Device for Lamp {
    fn hours(&self) -> u64 {
        4
    }
}

pub struct Fan {
    pub watts: u64,
}

impl Power for Fan {
    fn watts(&self) -> u64 {
        self.watts
    }
}

impl Named for Fan {
    fn name(&self) -> &'static str {
        "ventilator"
    }
}

impl Device for Fan {
    fn hours(&self) -> u64 {
        2
    }
}

/// Ovde se ne vidi ni jedan ni drugi tip.
fn as_named(device: &dyn Device) -> &dyn Named {
    device
}

pub fn run(n: u64) -> String {
    let lamp = Lamp { watts: n };
    let fan = Fan { watts: 10 * n };
    let first = as_named(&lamp);
    let second = as_named(&fan);
    let total = lamp.watts + fan.watts;
    format!("{} {} {total}", first.name(), second.name())
}
