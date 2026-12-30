//! U svakom koraku se pregleda svih 26 slova i uzme najbolje slobodno.

/// Slobodno je slovo koje je poslednji put upisano bar k mesta ranije.
pub fn rearrange_string(s: String, k: i32) -> String {
    let (n, k) = (s.len(), k as usize);
    let mut left = [0_usize; 26];
    for b in s.bytes() {
        left[(b - b'a') as usize] += 1;
    }
    // prvo mesto na kome slovo opet sme da stoji
    let mut free_at = [0_usize; 26];
    let mut answer = String::with_capacity(n);
    for i in 0..n {
        let free = (0..26).filter(|&c| left[c] > 0 && free_at[c] <= i);
        // najviše preostalih: ono najteže nalazi mesta kasnije
        let Some(c) = free.max_by_key(|&c| left[c]) else {
            return String::new();
        };
        left[c] -= 1;
        free_at[c] = i + k;
        answer.push((b'a' + c as u8) as char);
    }
    answer
}
