//! Stek dužina: za svaki otvoren folder samo dužina puta, sa kosom crtom.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

pub fn length_longest_path(input: String) -> i32 {
    // Dužine puteva otvorenih foldera; najdublji je na vrhu.
    let mut open: Vec<usize> = Vec::new();
    let mut longest = 0;
    for line in input.split('\n') {
        // Koliko je tabulatora skinuto, tolika je dubina.
        let name = line.trim_start_matches('\t');
        let depth = line.len() - name.len();
        // Na dubini d ostaje tačno d predaka. Višak može da bude i veći od
        // jedan, pa je ovo petlja, a ne uslov.
        while open.len() > depth {
            open.pop();
        }
        let before = open.last().copied().unwrap_or(0);
        let length = before + name.len();
        if name.contains('.') {
            longest = longest.max(length);
        } else {
            // Jedan više, za kosu crtu iza imena foldera.
            open.push(length + 1);
        }
    }
    longest as i32
}
