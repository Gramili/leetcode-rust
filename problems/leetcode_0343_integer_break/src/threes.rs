//! Same trojke: svaki veći deo se isplati seći, a trojka je najbolji deo.

/// Seče trojke dok ne ostane 2, 3 ili 4, i sve to izmnoži.
pub fn integer_break(n: i32) -> i32 {
    // 2 i 3 bi bilo najbolje ostaviti cele, ali jedan rez je obavezan
    if n <= 3 {
        return n - 1;
    }
    // oduzete dve jedinice čuvaju ostatak od najmanje 2: bez njih bi
    // za 4, 7, 10... na kraju ostala jedinica, a ona ne vredi ništa
    let threes = (n - 2) / 3;
    let last = n - 3 * threes;
    3_i32.pow(threes as u32) * last
}
