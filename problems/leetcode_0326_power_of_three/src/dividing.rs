//! Deljenje sa 3: dok je broj deljiv, skini trojku; stepen završi na 1.

/// Skida činioce 3 jedan po jedan i gleda šta je ostalo.
pub fn is_power_of_three(n: i32) -> bool {
    // nula je deljiva i posle svakog deljenja, pa petlja ne bi stala
    if n <= 0 {
        return false;
    }
    let mut rest = n;
    while rest % 3 == 0 {
        rest /= 3;
    }
    // ostao je činilac bez trojki; kod stepena trojke je to samo 1
    rest == 1
}
