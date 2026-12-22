//! Svaki nov interval proguta sve koje dodiruje među dosadašnjim.
//! Vreme O(n²), dodatna memorija O(1).

pub fn merge(intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Ovde se nikad ne nalaze dva intervala koji se dodiruju.
    let mut merged: Vec<Vec<i32>> = Vec::new();

    for mut current in intervals {
        merged.retain(|other| {
            // Ceo levo ili ceo desno: nemaju ništa zajedničko, pa ostaje.
            if other[1] < current[0] || other[0] > current[1] {
                return true;
            }
            // Dodiruju se: current se proširi na oba, a other izlazi.
            current[0] = current[0].min(other[0]);
            current[1] = current[1].max(other[1]);
            false
        });
        merged.push(current);
    }

    // Redosled do sada zavisi od ulaza; uredi ga s leva nadesno.
    merged.sort_unstable();
    merged
}
