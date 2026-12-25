use std::panic::{AssertUnwindSafe, catch_unwind};

// ---- jezgro: ugovor i ono što važi za svaki dodatak ----

/// Broj ugovora koji ovo jezgro razume.
pub const CONTRACT: u32 = 2;

/// Kada dodatak dolazi na red. Redosled u spisku je redosled rada.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Stage {
    Content,
    Length,
    Signature,
}

/// Ugovor: sve što jezgro zna o dodatku.
pub trait Plugin {
    fn name(&self) -> &'static str;
    /// Za koji broj ugovora je dodatak napisan.
    fn contract(&self) -> u32;
    fn stage(&self) -> Stage;
    fn apply(&self, text: &str) -> String;
}

#[derive(Default)]
pub struct Kernel {
    plugins: Vec<Box<dyn Plugin>>,
    /// Dodaci koji ne rade: odbijeni pri ugradnji, ili isključeni.
    pub out: Vec<&'static str>,
}

impl Kernel {
    pub fn install(&mut self, plugin: Box<dyn Plugin>) {
        // Bolje odbiti sada nego otkriti usred slanja.
        if plugin.contract() != CONTRACT {
            self.out.push(plugin.name());
            return;
        }
        self.plugins.push(plugin);
        // Redosled ugradnje važi samo unutar iste faze.
        self.plugins.sort_by_key(|p| p.stage());
    }

    /// Provuci tekst kroz sve dodatke. Poruka izlazi u svakom slučaju.
    pub fn send(&mut self, text: &str) -> String {
        let mut text = text.to_string();
        let out = &mut self.out;
        self.plugins.retain(|plugin| {
            let work = AssertUnwindSafe(|| plugin.apply(&text));
            match catch_unwind(work) {
                Ok(next) => {
                    text = next;
                    true
                }
                // Ostaje tekst od pre njega, a dodatak se isključuje.
                Err(_) => {
                    out.push(plugin.name());
                    false
                }
            }
        });
        text
    }
}

// ---- dodaci: svaki može da stigne iz drugog paketa ----

pub struct Clock;

impl Plugin for Clock {
    fn name(&self) -> &'static str {
        "sat"
    }
    fn contract(&self) -> u32 {
        2
    }
    fn stage(&self) -> Stage {
        Stage::Content
    }
    fn apply(&self, text: &str) -> String {
        let Some((head, hour)) = text.rsplit_once(" u ") else {
            return text.to_string();
        };
        let hour: u32 = hour.parse().expect("iza „u“ stoji broj");
        format!("{head} u {hour}:00")
    }
}

pub struct Cut;

impl Plugin for Cut {
    fn name(&self) -> &'static str {
        "skrati"
    }
    fn contract(&self) -> u32 {
        2
    }
    fn stage(&self) -> Stage {
        Stage::Length
    }
    fn apply(&self, text: &str) -> String {
        text.chars().take(30).collect()
    }
}

pub struct Sign;

impl Plugin for Sign {
    fn name(&self) -> &'static str {
        "potpis"
    }
    fn contract(&self) -> u32 {
        2
    }
    fn stage(&self) -> Stage {
        Stage::Signature
    }
    fn apply(&self, text: &str) -> String {
        format!("{text} - Salon Iva")
    }
}
