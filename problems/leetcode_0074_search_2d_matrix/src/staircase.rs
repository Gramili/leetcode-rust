//! Od gornjeg desnog ugla: svako poređenje odbaci ceo red ili kolonu.
//! Vreme O(m + n), dodatna memorija O(1).

pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    // Kolone desno od ovog broja su već odbačene. Kreće se od svih.
    let mut width = matrix[0].len();

    for row in &matrix {
        // Polje row[width - 1] je najveće u preostalom delu reda i
        // najmanje u preostalom delu svoje kolone.
        while width > 0 && row[width - 1] > target {
            // I sve ispod njega je veće, pa kolona otpada cela.
            width -= 1;
        }
        if width > 0 && row[width - 1] == target {
            return true;
        }
        // Najveći preostali u redu je manji od traženog, pa otpada
        // ceo red. Sledeći krug petlje silazi za jedan.
    }

    false
}
