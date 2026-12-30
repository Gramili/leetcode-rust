//! Doslovno brisanje: spisak, i u svakom prolazu svaki drugi otpada.

/// Umesto da se čita čas s jedne, čas s druge strane, okreće se spisak.
pub fn last_remaining(n: i32) -> i32 {
    let mut list: Vec<i32> = (1..=n).collect();
    while list.len() > 1 {
        // otpada prvi, treći, peti...; ostaju mesta 1, 3, 5...
        list = list.into_iter().skip(1).step_by(2).collect();
        // sledeći prolaz kreće s drugog kraja
        list.reverse();
    }
    list[0]
}
