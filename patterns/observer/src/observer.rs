use std::cell::Cell;
use std::rc::{Rc, Weak};

/// Observer: sve što termometar zna o onima koji ga slušaju.
pub trait Observer {
    fn update(&self, value: i32);
}

/// Subject: ima spisak prijavljenih i nijedno njihovo ime.
#[derive(Default)]
pub struct Sensor {
    pub count: usize,
    // Slaba veza: prijava ne produžava život slušaocu.
    observers: Vec<Weak<dyn Observer>>,
}

impl Sensor {
    pub fn subscribe<O: Observer + 'static>(&mut self, observer: &Rc<O>) {
        let weak: Weak<O> = Rc::downgrade(observer);
        self.observers.push(weak);
    }

    /// Jedino mesto u programu koje obaveštava.
    fn notify(&mut self, value: i32) {
        self.observers.retain(|weak| match weak.upgrade() {
            Some(observer) => {
                observer.update(value);
                true
            }
            // Slušaoca više nema, pa se briše i njegova prijava.
            None => false,
        });
    }

    pub fn measure(&mut self, value: i32) {
        self.count += 1;
        self.notify(value);
    }

    pub fn correct(&mut self, fixed: i32) {
        self.notify(fixed);
    }
}

/// ConcreteObserver. `Cell` jer `update` dobija samo `&self`.
#[derive(Default)]
pub struct Display {
    pub shown: Cell<i32>,
}

impl Observer for Display {
    fn update(&self, value: i32) {
        self.shown.set(value);
    }
}

pub struct Alarm {
    pub limit: i32,
    pub rung: Cell<usize>,
}

impl Observer for Alarm {
    fn update(&self, value: i32) {
        // Granicu zna alarm, a ne termometar.
        if value > self.limit {
            self.rung.set(self.rung.get() + 1);
        }
    }
}

pub struct Peak {
    pub max: Cell<i32>,
}

impl Observer for Peak {
    fn update(&self, value: i32) {
        self.max.set(self.max.get().max(value));
    }
}

/// Klijent: jedini zna i termometar i sve slušaoce, pa ih ovde spaja.
pub fn run(limit: i32, events: &[&str]) -> String {
    let display = Rc::new(Display::default());
    let alarm = Rc::new(Alarm {
        limit,
        rung: Cell::new(0),
    });
    let peak = Rc::new(Peak {
        max: Cell::new(i32::MIN),
    });
    let mut sensor = Sensor::default();
    sensor.subscribe(&display);
    sensor.subscribe(&alarm);
    sensor.subscribe(&peak);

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
    let (shown, rung) = (display.shown.get(), alarm.rung.get());
    let (count, max) = (sensor.count, peak.max.get());
    format!("merenja {count}, displej {shown}, alarma {rung}, maks {max}")
}
