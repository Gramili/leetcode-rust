//! Zbir bez prenosa i svi prenosi posebno, pa ispočetka dok prenosa ima.

/// U svakom krugu je `sum` plus `carry` isti broj, po modulu 2^32.
pub fn get_sum(a: i32, b: i32) -> i32 {
    let (mut sum, mut carry) = (a, b);
    while carry != 0 {
        // cela desna strana se računa iz starih vrednosti, pa pomoćna
        // promenljiva ne treba. Pomeranje ulevo sme i nad negativnim
        // brojem: bit koji izađe preko mesta 31 se samo izgubi
        (sum, carry) = (sum ^ carry, (sum & carry) << 1);
    }
    sum
}
