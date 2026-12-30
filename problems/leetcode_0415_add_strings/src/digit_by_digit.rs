//! Sabiranje kao na papiru: od poslednje cifre, sa prenosom u levu.

/// Vreme O(n), dodatna memorija O(n), gde je n dužina dužeg broja.
pub fn add_strings(num1: String, num2: String) -> String {
    let mut a = num1.bytes().rev();
    let mut b = num2.bytes().rev();
    // jedno mesto više, za prenos iz najviše cifre
    let mut out = Vec::with_capacity(num1.len().max(num2.len()) + 1);
    let mut carry = 0;
    loop {
        let (x, y) = (a.next(), b.next());
        // staje se tek kad nema ni cifara ni prenosa
        if x.is_none() && y.is_none() && carry == 0 {
            break;
        }
        // kraći broj se ponaša kao da ima nule ispred
        let digit = |c: Option<u8>| c.map_or(0, |c| c - b'0');
        let sum = digit(x) + digit(y) + carry;
        out.push(b'0' + sum % 10);
        carry = sum / 10;
    }
    // cifre su nastajale od poslednje ka prvoj
    out.reverse();
    String::from_utf8(out).unwrap()
}
