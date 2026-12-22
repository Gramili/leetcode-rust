//! Proizvod od početka i proizvod od kraja, oba ispočetka posle nule.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn max_product(nums: Vec<i32>) -> i32 {
    // Najbolji deo uvek dodiruje bar jednu ivicu svog dela između nula:
    // duži deo ima veći proizvod po apsolutnoj vrednosti, a znak se
    // popravi tako što se sa jedne strane odseče do prvog negativnog.
    // Zato su dovoljni proizvodi koji kreću od leve ili od desne ivice.
    let (mut from_left, mut from_right) = (1, 1);
    let mut best = i32::MIN;

    for (&x, &y) in nums.iter().zip(nums.iter().rev()) {
        // Posle nule deo kreće ispočetka: nula se zameni jedinicom.
        from_left = if from_left == 0 { 1 } else { from_left } * x;
        from_right = if from_right == 0 { 1 } else { from_right } * y;
        best = best.max(from_left.max(from_right));
    }
    best
}
