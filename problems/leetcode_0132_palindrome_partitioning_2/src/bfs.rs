//! Pretraga u širinu: mesta 0..=n su čvorovi, a palindrom [i, j) je grana
//! od i do j. Najkraći put od 0 do n ima onoliko grana koliko je delova.
//! Vreme O(n²), memorija O(n²) za spisak grana.

use std::collections::VecDeque;

pub fn min_cut(s: String) -> i32 {
    let bytes = s.as_bytes();
    let n = bytes.len();
    // ends[i]: sva mesta j takva da je deo [i, j) palindrom. Nalaze se
    // širenjem iz svake sredine, pa ih nema više nego palindroma.
    let mut ends: Vec<Vec<usize>> = vec![Vec::new(); n];
    for center in 0..2 * n - 1 {
        // Parne sredine su slova, neparne su razmaci između njih.
        let (mut l, mut r) = (center / 2, center / 2 + center % 2);
        while r < n && bytes[l] == bytes[r] {
            ends[l].push(r + 1);
            if l == 0 {
                break;
            }
            l -= 1;
            r += 1;
        }
    }

    // dist[j]: najmanje delova za prvih j slova; MAX znači neposećeno.
    let mut dist = vec![usize::MAX; n + 1];
    dist[0] = 0;
    let mut queue = VecDeque::from([0]);
    while let Some(i) = queue.pop_front() {
        // Duži palindromi su na kraju spiska, pa se oni probaju prvi.
        for &j in ends[i].iter().rev() {
            if dist[j] == usize::MAX {
                dist[j] = dist[i] + 1;
                if j == n {
                    // Prvi dolazak do kraja je najkraći put.
                    return dist[j] as i32 - 1;
                }
                queue.push_back(j);
            }
        }
    }
    unreachable!("svako slovo je palindrom, pa put do kraja postoji")
}
