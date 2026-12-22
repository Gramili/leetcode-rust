//! Tabela: podniska je palindrom ako su joj krajevi jednaki, a
//! unutrašnjost palindrom. Vreme O(n²), dodatna memorija O(n²).

pub fn longest_palindrome(s: String) -> String {
    let bytes = s.as_bytes();
    let n = bytes.len();

    // table[i][j] kaže da li je deo od i do j, uključujući oba, palindrom.
    let mut table = vec![vec![false; n]; n];

    // Najduži do sada, kao početak i dužina. Jedno slovo uvek postoji.
    let (mut best_start, mut best_len) = (0, n.min(1));
    for (i, row) in table.iter_mut().enumerate() {
        row[i] = true;
    }

    // Idemo od kraćih ka dužim: kad stignemo do dužine len, unutrašnjost,
    // koja je za dva kraća, već je upisana u tabelu.
    for len in 2..=n {
        for i in 0..=n - len {
            let j = i + len - 1;
            // Dva susedna slova nemaju unutrašnjost, pa je dovoljno da
            // budu jednaka.
            let inside = len == 2 || table[i + 1][j - 1];
            if bytes[i] == bytes[j] && inside {
                table[i][j] = true;
                // Dužine samo rastu, pa je nov palindrom bar jednako dug
                // kao dosadašnji. Pamtimo prvi od svake dužine.
                if len > best_len {
                    (best_start, best_len) = (i, len);
                }
            }
        }
    }

    s[best_start..best_start + best_len].to_string()
}
