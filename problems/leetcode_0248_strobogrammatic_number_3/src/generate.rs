//! Nabrajanje: napravi sve takve brojeve svih dužina, pa izbaci višak.

pub fn strobogrammatic_in_range(low: String, high: String) -> i32 {
    const PAIRS: [(u8, u8); 5] = [
        (b'0', b'0'),
        (b'1', b'1'),
        (b'6', b'9'),
        (b'8', b'8'),
        (b'9', b'6'),
    ];

    /// Popunjava par po par ka sredini i broji gotove koji su u opsegu.
    fn fill(at: usize, digits: &mut [u8], low: &[u8], high: &[u8]) -> i32 {
        let n = digits.len();
        if at == n.div_ceil(2) {
            // kao tekst smeju da se porede samo brojevi iste dužine
            let big_enough = n > low.len() || &*digits >= low;
            let small_enough = n < high.len() || &*digits <= high;
            return i32::from(big_enough && small_enough);
        }
        let right = n - 1 - at;
        let mut count = 0;
        for (front, back) in PAIRS {
            let leading_zero = front == b'0' && at == 0 && n > 1;
            let split_middle = at == right && front != back;
            if !leading_zero && !split_middle {
                digits[at] = front;
                digits[right] = back;
                count += fill(at + 1, digits, low, high);
            }
        }
        count
    }

    // svaka dužina od kraće do duže granice
    (low.len()..=high.len())
        .map(|n| {
            let mut digits = vec![b'0'; n];
            fill(0, &mut digits, low.as_bytes(), high.as_bytes())
        })
        .sum()
}
