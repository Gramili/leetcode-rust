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
    let small = Box::new(Lamp { watts: n });
    let large = Box::new(Lamp { watts: 10 * n });
    let devices: Vec<Box<dyn Device>> = vec![small, large];
    // Jedan po jedan bi mogli. Ceo niz odjednom ne može.
    let names: Vec<Box<dyn Named>> = devices;
    names[0].name().to_string()
}
