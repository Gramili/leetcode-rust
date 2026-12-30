//! Prosti činioci: od njih se sastave delioci, a uzme najveći do korena.

/// Deli dok može, pa je granica koren ostatka, a ne cele površine.
pub fn construct_rectangle(area: i32) -> Vec<i32> {
    let root = f64::from(area).sqrt() as i32;
    // svi delioci do korena, od činilaca izvađenih do sada
    let mut divisors = Vec::with_capacity(64);
    divisors.push(1);
    let mut rest = area;
    let mut prime = 2;
    while rest > 1 {
        if prime * prime > rest {
            // nema manjeg činioca, dakle ostatak je i sam prost
            prime = rest;
        }
        let known = divisors.len();
        let mut power = 1;
        while rest % prime == 0 {
            rest /= prime;
            power *= prime;
            // preveliki stepen ne može da bude deo širine
            if power <= root {
                for i in 0..known {
                    let next = divisors[i] * power;
                    if next <= root {
                        divisors.push(next);
                    }
                }
            }
        }
        // posle dvojke dolaze samo neparni
        prime += if prime == 2 { 1 } else { 2 };
    }
    let width = divisors.into_iter().fold(1, i32::max);
    vec![area / width, width]
}
