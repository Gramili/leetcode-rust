/// Osam prava u jednom bajtu; pravo broj n je bit broj n.
pub fn run(n: u32) -> String {
    // Dozvoljeno je samo čitanje, bit 0.
    let mut flags = 0b0000_0001_u8;
    let mask = 1_u8 << n;
    // Uključi: gde maska ima jedinicu, biće jedinica.
    flags |= mask;
    let on = flags;
    // Pitaj: ostaje samo traženi bit.
    let has = flags & mask != 0;
    // Isključi: obrnuta maska čuva sve osim tog bita.
    flags &= !mask;
    format!("{on:08b} {flags:08b} {has}")
}
