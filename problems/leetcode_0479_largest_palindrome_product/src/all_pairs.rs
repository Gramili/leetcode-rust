//! Svi parovi činilaca: pomnoži, i zapamti najveći palindrom.

/// Prolazi kroz svaki par brojeva od n cifara, od najvećih naniže.
pub fn largest_palindrome(n: i32) -> i32 {
    fn is_palindrome(number: i64) -> bool {
        let (mut rest, mut reversed) = (number, 0);
        while rest > 0 {
            reversed = reversed * 10 + rest % 10;
            rest /= 10;
        }
        reversed == number
    }

    let end = 10_i64.pow(n as u32);
    // za n = 1 je ovo 1, pa ni nula nije činilac
    let start = end / 10;
    let mut best = 0;
    for a in (start..end).rev() {
        // b do a: obrnut par daje isti proizvod
        for b in (start..=a).rev() {
            let product = a * b;
            // jeftino poređenje prvo, a cifre samo kad bi proizvod pobedio
            if product > best && is_palindrome(product) {
                best = product;
            }
        }
    }
    // ostatak tek sada: od ostataka se ne vidi koji je broj veći
    (best % 1337) as i32
}
