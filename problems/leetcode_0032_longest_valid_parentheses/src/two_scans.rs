//! Dva prolaza: jedan brojač sleva, pa isto to zdesna za ostatak.
//! Vreme O(n), dodatna memorija O(1).

pub fn longest_valid_parentheses(s: String) -> i32 {
    /// Jedan prolaz brojačem. Vraća najduži nađen deo, mesto iza poslednje
    /// granice i koliko je otvorenih zagrada na kraju ostalo bez para.
    fn scan(s: impl Iterator<Item = u8>, open: u8) -> (usize, usize, i32) {
        let (mut best, mut start, mut depth) = (0, 0, 0);
        for (i, c) in s.enumerate() {
            depth += if c == open { 1 } else { -1 };

            // Zatvorena bez para je granica: deo može da počne tek iza nje.
            start = if depth < 0 { i + 1 } else { start };
            depth = depth.max(0);

            // Na nuli su sve zatvorene, pa je ispravno sve od start do i.
            let valid = if depth == 0 { i + 1 - start } else { 0 };
            best = best.max(valid);
        }
        (best, start, depth)
    }

    let (best, start, depth) = scan(s.bytes(), b'(');

    // Nema otvorenih bez para, pa prvom prolazu ništa nije promaklo.
    if depth == 0 {
        return best as i32;
    }

    // Iza poslednje granice ima viška otvorenih, i brojač zbog njih nije
    // stigao do nule. Zdesna nalevo su baš one granice.
    let rest = s[start..].bytes().rev();
    best.max(scan(rest, b')').0) as i32
}
