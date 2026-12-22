//! Spori i brzi pokazivač: krug se otkrije bez ikakvog pamćenja.

/// Brzi pravi dva koraka dok spori pravi jedan; u krugu se sretnu.
pub fn is_happy(n: i32) -> bool {
    /// Zbir kvadrata cifara.
    fn step(mut n: i32) -> i32 {
        let mut sum = 0;
        while n > 0 {
            let digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        sum
    }

    // brzi kreće korak ispred, jer bi inače bili jednaki već na početku
    let (mut slow, mut fast) = (n, step(n));
    while slow != fast {
        slow = step(slow);
        fast = step(step(fast));
    }
    // i jedinica je krug, dužine jedan: 1 vodi u 1. Susret se uvek
    // desi, i pitanje je samo u kom krugu
    slow == 1
}
