//! Preko teksta: zapiši cifre, obrni ih i pročitaj kao broj.
//! Vreme O(log n), dodatna memorija O(log n): n je vrednost broja x,
//! pa je log n broj njegovih cifara.

pub fn reverse(x: i32) -> i32 {
    // Znak ostavljamo po strani, jer bi se i minus obrnuo: "321-".
    // unsigned_abs vraća u32, u koji staje i 2147483648, vrednost od
    // i32::MIN bez znaka. Obično abs() bi za taj broj prekoračilo.
    let text = x.unsigned_abs().to_string();

    // rev ide kroz znakove od kraja, a collect od njih pravi nov tekst.
    let reversed: String = text.chars().rev().collect();

    // parse sam odbacuje vodeće nule i javlja grešku ako broj ne staje.
    match reversed.parse::<i32>() {
        // Sada može da se vrati i znak.
        Ok(value) if x < 0 => -value,
        Ok(value) => value,
        // Ne staje u i32: zadatak za taj slučaj traži nulu.
        Err(_) => 0,
    }
}
