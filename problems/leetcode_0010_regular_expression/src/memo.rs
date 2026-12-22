//! Rekurzija sa pamćenjem: svako pitanje (i, j) se rešava samo jednom.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn is_match(s: String, p: String) -> bool {
    /// Odgovori na pitanja; None znači da pitanje još nije rešeno.
    type Memo = Vec<Vec<Option<bool>>>;

    /// Da li obrazac od mesta j opisuje ceo tekst od mesta i?
    fn go(s: &[u8], p: &[u8], i: usize, j: usize, memo: &mut Memo) -> bool {
        if j == p.len() {
            return i == s.len();
        }
        // Isto pitanje je već rešeno nekim drugim putem.
        if let Some(known) = memo[i][j] {
            return known;
        }

        // Prvo slovo ostatka postoji i odgovara znaku p[j].
        let fits = i < s.len() && (p[j] == s[i] || p[j] == b'.');

        let answer = if p.get(j + 1) == Some(&b'*') {
            // Nula ponavljanja, ili uzmi jedno slovo i ostani na j.
            go(s, p, i, j + 2, memo) || (fits && go(s, p, i + 1, j, memo))
        } else {
            fits && go(s, p, i + 1, j + 1, memo)
        };

        // Zapamti i „da“ i „ne“. Skupa su upravo ponovljena „ne“.
        memo[i][j] = Some(answer);
        answer
    }

    let (s, p) = (s.as_bytes(), p.as_bytes());
    // Red više za prazan ostatak teksta. Prazan ostatak obrasca se
    // rešava na početku funkcije, pa kolonu ne traži.
    let mut memo: Memo = vec![vec![None; p.len()]; s.len() + 1];
    go(s, p, 0, 0, &mut memo)
}
