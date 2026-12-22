//! Od krajeva ka sredini: jedan niz cifara se popunjava i prepravlja.

pub fn find_strobogrammatic(n: i32) -> Vec<String> {
    const PAIRS: [(u8, u8); 5] = [
        (b'0', b'0'),
        (b'1', b'1'),
        (b'6', b'9'),
        (b'8', b'8'),
        (b'9', b'6'),
    ];

    /// Bira par za mesto `left` i njegovo mesto naspram, pa ide ka sredini.
    fn fill(left: usize, digits: &mut [u8], found: &mut Vec<String>) {
        let n = digits.len();
        if left == n.div_ceil(2) {
            // tek gotov broj dobija svoj tekst
            let text = String::from_utf8(digits.to_vec());
            found.push(text.expect("samo cifre"));
            return;
        }
        let right = n - 1 - left;
        for (front, back) in PAIRS {
            // broj duži od jedne cifre ne počinje nulom
            let leading_zero = front == b'0' && left == 0 && n > 1;
            // srednja cifra stoji sama, pa mora da bude ista i okrenuta
            let split_middle = left == right && front != back;
            if leading_zero || split_middle {
                continue;
            }
            // novi par se upiše preko starog, pa nema šta da se vraća
            digits[left] = front;
            digits[right] = back;
            fill(left + 1, digits, found);
        }
    }

    // koliko ih ima: krajevi na 4 načina, ostali parovi na 5, sredina na 3
    let middle = if n % 2 == 1 { 3 } else { 1 };
    let pairs = (1..n / 2).fold(4, |ways, _| ways * 5);
    let count = if n == 1 { 3 } else { pairs * middle };
    let mut found = Vec::with_capacity(count);
    // cifara je najviše 14, pa radni niz ne mora na heap
    fill(0, &mut [b'0'; 14][..n as usize], &mut found);
    found
}
