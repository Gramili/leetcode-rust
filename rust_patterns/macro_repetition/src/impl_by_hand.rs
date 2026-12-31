use std::collections::VecDeque;

/// Očitavanja koja čekaju slanje. Uzeto očitavanje izlazi iz reda.
pub struct Station {
    pub battery: VecDeque<u8>,
    pub light: VecDeque<u16>,
    pub pressure: VecDeque<u32>,
}

/// Broj koji ume da se upiše u poruku. Viši bajt ide prvi.
pub trait Wire {
    fn put(self, out: &mut Vec<u8>);
}

impl Wire for u8 {
    fn put(self, out: &mut Vec<u8>) {
        out.extend(self.to_be_bytes());
    }
}

impl Wire for u16 {
    fn put(self, out: &mut Vec<u8>) {
        out.extend(self.to_be_bytes());
    }
}

impl Wire for u32 {
    // Ostalo iz prve verzije protokola, kad je prvi išao niži bajt.
    fn put(self, out: &mut Vec<u8>) {
        out.extend(self.to_le_bytes());
    }
}

/// Poređenje je isto za sve tipove, pa je dovoljna jedna funkcija.
fn at_least<T: PartialOrd>(value: T, min: T) -> T {
    if value < min { min } else { value }
}

/// Jedna poruka, ili `None` kad neki senzor više nema očitavanje.
pub fn message(station: &mut Station) -> Option<Vec<u8>> {
    // Funkcija dobija gotovu vrednost: očitavanje je uzeto jednom.
    let battery = at_least(station.battery.pop_front()?, 1);
    let light = at_least(station.light.pop_front()?, 1);
    let pressure = at_least(station.pressure.pop_front()?, 1);

    let mut out = Vec::new();
    battery.put(&mut out);
    light.put(&mut out);
    pressure.put(&mut out);
    Some(out)
}
