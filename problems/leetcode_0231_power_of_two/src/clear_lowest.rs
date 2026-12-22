//! Brisanje najnižeg bita: stepen dvojke ima jednu jedinicu i posle nje ništa.

/// Jedno oduzimanje i jedan presek, isto za svaki broj.
pub fn is_power_of_two(n: i32) -> bool {
    // oduzimanje promeni sve od najniže jedinice nadesno, pa presek tu
    // jedinicu obriše; ako posle toga nema ničega, bila je jedina
    n > 0 && n & (n - 1) == 0
}
