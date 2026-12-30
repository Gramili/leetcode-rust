//! Biranje lampica: vraćanje unazad, uz odbacivanje nemogućih vremena.

pub fn read_binary_watch(turned_on: i32) -> Vec<String> {
    /// Vrednosti lampica: četiri za sate, pa šest za minute.
    const LAMPS: [(u32, u32); 10] = [
        (8, 0),
        (4, 0),
        (2, 0),
        (1, 0),
        (0, 32),
        (0, 16),
        (0, 8),
        (0, 4),
        (0, 2),
        (0, 1),
    ];

    /// Pali još `left` lampica, i to samo među onima u `lamps`.
    fn light(
        lamps: &[(u32, u32)],
        left: usize,
        (hour, minute): (u32, u32),
        times: &mut Vec<String>,
    ) {
        // Lampice samo dodaju, pa se preveliko vreme više ne popravlja.
        if hour > 11 || minute > 59 {
            return;
        }
        if left == 0 {
            times.push(format!("{hour}:{minute:02}"));
            return;
        }
        // Sledeća upaljena sme da bude ona iza koje ih ostaje dovoljno.
        // One pre nje ostaju ugašene, pa se isti skup ne pravi dvaput.
        let last = lamps.len() - left;
        for (i, &(h, m)) in lamps[..=last].iter().enumerate() {
            light(&lamps[i + 1..], left - 1, (hour + h, minute + m), times);
        }
    }

    let mut times = Vec::new();
    light(&LAMPS, turned_on as usize, (0, 0), &mut times);
    times
}
