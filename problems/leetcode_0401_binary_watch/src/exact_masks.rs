//! Maske sa tačno toliko jedinica: Gosperov postupak nad deset lampica.

pub fn read_binary_watch(turned_on: i32) -> Vec<String> {
    const LAMPS: u32 = 10;

    let mut times = Vec::new();
    // Najmanja maska: sve upaljene lampice su na desnom kraju.
    let mut mask = (1_u32 << turned_on) - 1;
    while mask < 1 << LAMPS {
        // Gornja četiri bita su sat, a donjih šest minuti.
        let (hour, minute) = (mask >> 6, mask & 0b11_1111);
        if hour < 12 && minute < 60 {
            times.push(format!("{hour}:{minute:02}"));
        }
        // Bez upaljenih lampica postoji samo jedna maska, i nema grupu
        // jedinica koju bi trebalo pomeriti.
        if mask == 0 {
            break;
        }
        // Prenos gasi najnižu grupu jedinica i pali nulu iznad nje.
        let shift = mask.trailing_zeros();
        let moved = mask + (1 << shift);
        // Ostatak grupe se vraća na desni kraj.
        mask = moved | (mask ^ moved) >> (shift + 2);
    }
    times
}
