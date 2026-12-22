//! Usponi i padovi: broji se dužina nagiba, bez niza za bombone.
//! Vreme O(n), dodatna memorija O(1).

use std::cmp::Ordering;

pub fn candy(ratings: Vec<i32>) -> i32 {
    // Prvo dete dobija jednu bombonu.
    let mut total = 1;
    // Dužina sadašnjeg uspona i pada, i visina vrha pre pada.
    let (mut up, mut down, mut peak) = (0, 0, 0);

    for pair in ratings.windows(2) {
        match pair[1].cmp(&pair[0]) {
            Ordering::Greater => {
                // Na usponu svako dobije jednu više od prethodnog.
                up += 1;
                peak = up;
                down = 0;
                total += up + 1;
            }
            Ordering::Equal => {
                // Jednaki susedi ne zavise jedan od drugog: sve iz početka.
                (up, down, peak) = (0, 0, 0);
                total += 1;
            }
            Ordering::Less => {
                // Novo dete na dnu pada dobija 1, a svi pre njega na padu
                // po jednu više. Vrh raste tek kad ga pad prestigne.
                up = 0;
                down += 1;
                total += down + i32::from(down > peak);
            }
        }
    }
    total
}
