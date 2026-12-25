//! Gruba sila: svaki uređen par, dva kraja ka sredini.

pub fn palindrome_pairs(words: Vec<String>) -> Vec<Vec<i32>> {
    /// Da li se spoj čita isto sa obe strane. Spojen tekst se ne pravi:
    /// slovo na mestu k je u prvoj reči, ili posle nje u drugoj.
    fn joined_is_palindrome(first: &[u8], second: &[u8]) -> bool {
        let total = first.len() + second.len();
        let letter = |k: usize| {
            if k < first.len() {
                first[k]
            } else {
                second[k - first.len()]
            }
        };
        // prva razlika prekida poređenje
        (0..total / 2).all(|k| letter(k) == letter(total - 1 - k))
    }

    let mut pairs = Vec::new();
    for (i, first) in words.iter().enumerate() {
        for (j, second) in words.iter().enumerate() {
            // redosled je važan, pa se proveravaju i (i, j) i (j, i)
            let (a, b) = (first.as_bytes(), second.as_bytes());
            if i != j && joined_is_palindrome(a, b) {
                pairs.push(vec![i as i32, j as i32]);
            }
        }
    }
    pairs
}
