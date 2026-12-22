//! Stepenice iz gornjeg desnog ugla: svako poređenje odbaci red ili kolonu.

/// Vreme O(m + n), dodatna memorija O(1).
pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    // Koliko je kolona sleva još u igri.
    let mut width = matrix[0].len();
    for row in &matrix {
        // Veći od traženog: i sve ispod njega je veće, otpada kolona.
        while width > 0 && row[width - 1] > target {
            width -= 1;
        }
        // Kolona više nema, pa nema ni gde da se traži.
        if width == 0 {
            return false;
        }
        if row[width - 1] == target {
            return true;
        }
        // Manji od traženog: i sve levo je manje, otpada red.
    }
    false
}
