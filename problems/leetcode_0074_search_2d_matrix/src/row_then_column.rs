//! Prvo se polovljenjem nađe red, pa u njemu polovljenjem broj.
//! Vreme O(log m + log n), dodatna memorija O(1). Izabrano rešenje.

pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    // Početni brojevi redova rastu, pa se granica između onih koji su
    // najviše target i onih koji su veći nalazi polovljenjem.
    let after = matrix.partition_point(|row| row[0] <= target);

    // Broj može da bude samo u poslednjem redu pre te granice. Ako
    // takvog nema, target je manji od svega u tabeli, i odgovor je ne.
    after
        .checked_sub(1)
        .is_some_and(|r| matrix[r].binary_search(&target).is_ok())
}
