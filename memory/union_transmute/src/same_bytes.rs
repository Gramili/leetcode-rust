use std::mem::transmute;

/// Četiri bajta kao jedan broj, na dva načina.
// Bez ovoga prevodilac javi da za ovo postoji bezbedna funkcija.
#[allow(unnecessary_transmutes)]
pub fn run(n: u8) -> String {
    let bytes = [n, 1, 0, 0];
    // SAFETY: oba tipa imaju 4 bajta, i svaki u32 je ispravan.
    let raw = unsafe { transmute::<[u8; 4], u32>(bytes) };
    let named = u32::from_ne_bytes(bytes);
    format!("{raw} {named}")
}
