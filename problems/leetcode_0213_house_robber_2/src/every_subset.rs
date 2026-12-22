//! Svi izbori: svaki podskup kuća, pa ostaju samo oni bez suseda u krugu.

/// Izbor je broj: bit `i` kaže da li je uzeta kuća `i`.
pub fn rob(nums: Vec<i32>) -> i32 {
    let n = nums.len();
    // u128, jer kuća sme da bude 100
    let allowed = |set: u128| {
        // pomeren za jedno mesto, izbor se sam sa sobom sudari na susedima
        let side_by_side = set & (set << 1) != 0;
        // krug: poslednja kuća je pored prve, osim kad je to ista kuća
        let over_the_seam = n > 1 && set & 1 == 1 && set >> (n - 1) & 1 == 1;
        !side_by_side && !over_the_seam
    };
    let sum = |set: u128| -> i32 {
        let taken = nums.iter().enumerate().filter(|(i, _)| set >> i & 1 == 1);
        taken.map(|(_, value)| value).sum()
    };
    let allowed_sums = (0..1_u128 << n).filter(|&set| allowed(set)).map(sum);
    // prazan izbor je uvek dozvoljen, pa najveći sigurno postoji
    allowed_sums.max().unwrap_or(0)
}
