use std::sync::mpsc::{self, Receiver, Sender};

/// Termometar drži po jedan ulaz u red za svakog slušaoca.
#[derive(Default)]
pub struct Sensor {
    pub count: usize,
    listeners: Vec<Sender<i32>>,
}

impl Sensor {
    /// Prijava vraća drugi kraj reda. Ko ga drži, taj sluša.
    pub fn subscribe(&mut self) -> Receiver<i32> {
        let (sender, receiver) = mpsc::channel();
        self.listeners.push(sender);
        receiver
    }

    /// Ostavlja vrednost u svakom redu i ne čeka da je iko pročita.
    fn publish(&mut self, value: i32) {
        // Greška znači da je primalac nestao, pa se i red izbacuje.
        self.listeners.retain(|tx| tx.send(value).is_ok());
    }

    pub fn measure(&mut self, value: i32) {
        self.count += 1;
        self.publish(value);
    }

    pub fn correct(&mut self, fixed: i32) {
        self.publish(fixed);
    }
}

pub fn run(limit: i32, events: &[&str]) -> String {
    let mut sensor = Sensor::default();
    let display = sensor.subscribe();
    let alarm = sensor.subscribe();
    let peak = sensor.subscribe();

    for event in events {
        let Ok(value) = event.trim_start_matches('~').parse() else {
            continue;
        };
        if event.starts_with('~') {
            sensor.correct(value);
        } else {
            sensor.measure(value);
        }
    }
    let count = sensor.count;
    // Bez ovoga bi petlje ispod čekale sledeću vrednost zauvek.
    drop(sensor);

    // Slušalac je običan prolaz kroz svoj red, sa svojim podacima.
    let shown = display.iter().last().unwrap_or_default();
    let rung = alarm.iter().filter(|&value| value > limit).count();
    let max = peak.iter().max().unwrap_or(i32::MIN);
    format!("merenja {count}, displej {shown}, alarma {rung}, maks {max}")
}
