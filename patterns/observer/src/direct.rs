/// Displej pokazuje poslednju vrednost.
#[derive(Default)]
pub struct Display {
    pub shown: i32,
}

/// Alarm broji koliko puta je granica pređena.
pub struct Alarm {
    pub limit: i32,
    pub rung: usize,
}

impl Alarm {
    fn check(&mut self, value: i32) {
        if value > self.limit {
            self.rung += 1;
        }
    }
}

/// Dnevnik pamti najvišu objavljenu vrednost.
pub struct Peak {
    pub max: i32,
}

/// Termometar poznaje svakog ko hoće temperaturu, po imenu i po metodi.
pub struct Sensor {
    pub count: usize,
    pub display: Display,
    pub alarm: Alarm,
    pub peak: Peak,
}

impl Sensor {
    pub fn new(limit: i32) -> Sensor {
        Sensor {
            count: 0,
            display: Display::default(),
            alarm: Alarm { limit, rung: 0 },
            peak: Peak { max: i32::MIN },
        }
    }

    /// Novo merenje: zna se ko sve treba da sazna.
    pub fn measure(&mut self, value: i32) {
        self.count += 1;
        self.display.shown = value;
        self.alarm.check(value);
        self.peak.max = self.peak.max.max(value);
    }

    /// Ispravka poslednjeg merenja, dodata kasnije. Spisak poziva je
    /// napisan ponovo, i jedan nedostaje.
    pub fn correct(&mut self, fixed: i32) {
        self.display.shown = fixed;
        self.peak.max = self.peak.max.max(fixed);
    }
}

/// `7` je novo merenje, a `~9` ispravka poslednjeg.
pub fn run(limit: i32, events: &[&str]) -> String {
    let mut sensor = Sensor::new(limit);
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
    let (shown, rung) = (sensor.display.shown, sensor.alarm.rung);
    let (count, max) = (sensor.count, sensor.peak.max);
    format!("merenja {count}, displej {shown}, alarma {rung}, maks {max}")
}
