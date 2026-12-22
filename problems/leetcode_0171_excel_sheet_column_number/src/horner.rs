//! Sleva nadesno: dosadašnji broj puta 26, pa plus novo slovo.

/// Posle svakog slova `n` je redni broj kolone čiji je naziv sve dotle
/// pročitano. Za "AZB" to su redom kolone A (1), AZ (52) i AZB (1354).
pub fn title_to_number(column_title: String) -> i32 {
    let mut n = 0;
    for letter in column_title.bytes() {
        // A je 1, a ne 0: cifre ovog zapisa idu od 1 do 26
        let digit = i32::from(letter - b'A') + 1;
        // sva ranija slova se pomeraju za jedno mesto ulevo, pa vrede
        // 26 puta više, a novo slovo dolazi na mesto jedinica
        n = n * 26 + digit;
    }
    n
}
