//! Traži se prvi broj x takav da brojevi od 1 do x imaju bar n cifara
//! zajedno. Brojanje je jedan kratak zbir, pa je ukupno O(log² n).

pub fn find_nth_digit(n: i32) -> i32 {
    /// Koliko cifara imaju svi brojevi od 1 do x zajedno.
    fn digits_up_to(x: i64) -> i64 {
        let (mut total, mut power) = (0, 1);
        while power <= x {
            // Svaki broj od power do x ima cifru na tom mestu.
            total += x - power + 1;
            power *= 10;
        }
        total
    }

    let n = i64::from(n);
    // Svaki broj ima bar jednu cifru, pa je x najviše n.
    let (mut low, mut high) = (1, n);
    while low < high {
        let middle = low + (high - low) / 2;
        if digits_up_to(middle) >= n {
            // Možda je baš ovaj, a možda neki pre njega.
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    // Koliko je cifara napisano posle tražene.
    let extra = digits_up_to(low) - n;
    (low / 10_i64.pow(extra as u32) % 10) as i32
}
