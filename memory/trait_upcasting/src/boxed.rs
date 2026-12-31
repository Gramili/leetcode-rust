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

pub fn run(n: u64) -> String {
    let device: Box<dyn Device> = Box::new(Lamp { watts: n });
    let load = device.watts() * device.hours();
    // Ostaje samo ono što spisku imena treba.
    let named: Box<dyn Named> = device;
    format!("{} {load}", named.name())
}
