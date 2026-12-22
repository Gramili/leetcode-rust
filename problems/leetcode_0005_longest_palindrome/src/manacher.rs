//! Manacherov algoritam: širi iz sredina, ali preuzmi ono što se već zna
//! iz slike u ogledalu. Vreme O(n), dodatna memorija O(n).

pub fn longest_palindrome(s: String) -> String {
    // Između slova i na krajeve ide razdvajač: aba -> #a#b#a#.
    // Tako svaki palindrom, i paran, ima sredinu na nekom mestu u t.
    let mut t = Vec::with_capacity(2 * s.len() + 1);
    t.push(b'#');
    for byte in s.bytes() {
        t.extend([byte, b'#']);
    }

    // radius[i]: koliko mesta levo i desno od i se poklapa. To je ujedno
    // dužina tog palindroma u polaznom tekstu, bez razdvajača.
    let mut radius = vec![0; t.len()];

    // Palindrom koji do sada seže najdalje udesno: sredina i desni kraj.
    let (mut center, mut right) = (0, 0);
    let mut best = 0;

    for i in 0..t.len() {
        // Unutar tog palindroma sve levo od sredine postoji i desno.
        // Iza desnog kraja se ništa ne zna, pa se uzima najviše do njega.
        let mut r = if i < right {
            radius[2 * center - i].min(right - i)
        } else {
            0
        };

        // Dalje se širi običnim poređenjem, od prvog nepoznatog para.
        while r < i && i + r + 1 < t.len() && t[i - r - 1] == t[i + r + 1] {
            r += 1;
        }
        radius[i] = r;

        // Novi palindrom seže dalje, pa od sada on služi kao ogledalo.
        if i + r > right {
            (center, right) = (i, i + r);
        }
        if r > radius[best] {
            best = i;
        }
    }

    // Mesto u t je dvostruko veće od mesta u s.
    let start = (best - radius[best]) / 2;
    s[start..start + radius[best]].to_string()
}
