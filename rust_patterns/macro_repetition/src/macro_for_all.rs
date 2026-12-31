use std::collections::VecDeque;

/// Očitavanja koja čekaju slanje. Uzeto očitavanje izlazi iz reda.
pub struct Station {
    pub battery: VecDeque<u8>,
    pub light: VecDeque<u16>,
    pub pressure: VecDeque<u32>,
}

/// Nula u protokolu znači „senzor ćuti“, pa se izmerena diže na najmanju.
macro_rules! at_least {
    ($value:expr, $min:expr) => {
        if $value < $min {
            $min
        } else {
            // Ceo izraz stoji i ovde, pa se izvršava još jednom.
            $value
        }
    };
}

/// Radi za svaki tip koji ume `to_be_bytes`, bez ijednog trait-a.
macro_rules! put {
    ($out:expr, $value:expr) => {
        $out.extend($value.to_be_bytes())
    };
}

/// Jedna poruka, ili `None` kad neki senzor više nema očitavanje.
pub fn message(station: &mut Station) -> Option<Vec<u8>> {
    // Argument izgleda kao vrednost, a u makro ulazi kao izraz.
    let battery = at_least!(station.battery.pop_front()?, 1);
    let light = at_least!(station.light.pop_front()?, 1);
    let pressure = at_least!(station.pressure.pop_front()?, 1);

    let mut out = Vec::new();
    put!(out, battery);
    put!(out, light);
    put!(out, pressure);
    Some(out)
}
