//! Uređena mapa iz standardne biblioteke: adresa je broj, a mreža je opseg.
use std::collections::BTreeMap;

#[derive(Default)]
pub struct Hosts {
    map: BTreeMap<u32, u32>,
}

impl Hosts {
    /// Vraća staru vrednost, ako je adresa već bila upisana.
    pub fn insert(&mut self, address: u32, value: u32) -> Option<u32> {
        self.map.insert(address, value)
    }

    pub fn get(&self, address: u32) -> Option<u32> {
        self.map.get(&address).copied()
    }

    /// Sve adrese koje se sa `net` slažu u prvih `len` bajtova, redom.
    pub fn under(&self, net: u32, len: u32, mut see: impl FnMut(u32, u32)) {
        // Bajtovi posle početka idu od samih nula do samih jedinica.
        let rest = u32::MAX.checked_shr(8 * len).unwrap_or(0);
        let range = net & !rest..=net | rest;
        for (&address, &value) in self.map.range(range) {
            see(address, value);
        }
    }
}
