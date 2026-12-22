//! Od kraja: devetka postaje nula, a prva druga cifra raste i tu je kraj.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    // iter_mut daje promenljive reference, a rev ih daje od poslednje.
    for digit in digits.iter_mut().rev() {
        // Manja od devet: prenos ovde nestaje, i cifre levo od nje su
        // već tačne. Nema potrebe ni da se pročitaju.
        if *digit < 9 {
            *digit += 1;
            return digits;
        }
        // 9 + 1 = 10: piši nulu, a jedinicu prenesi sledećoj levo.
        *digit = 0;
    }

    // Dovde se stiže samo ako su sve cifre bile devetke, i sve su sada
    // nule. Fali jedinica napred i jedna nula više: 99 + 1 = 100.
    digits[0] = 1;
    digits.push(0);
    digits
}
