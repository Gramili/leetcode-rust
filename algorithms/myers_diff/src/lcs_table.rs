//! Tabela najdužeg zajedničkog podniza: za svaki par ostataka, koliko
//! redova može da se sačuva. Vreme i dodatna memorija O(n · m).

type Edit = (Option<usize>, Option<usize>);

pub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {
    let (n, m) = (old.len(), new.len());
    // keep[x * width + y]: koliko redova dele ostaci old[x..] i new[y..].
    // Poslednji red i poslednja kolona su prazni ostaci, dakle nule.
    let width = m + 1;
    let mut keep = vec![0_u32; (n + 1) * width];
    for x in (0..n).rev() {
        for y in (0..m).rev() {
            let at = x * width + y;
            keep[at] = if old[x] == new[y] {
                // Isti redovi: uparivanje nikad ne može da pokvari ostatak.
                keep[at + width + 1] + 1
            } else {
                // Bar jedan od ta dva reda ispada.
                keep[at + width].max(keep[at + 1])
            };
        }
    }

    // Tabela gleda unapred, pa se i put čita od početka ka kraju.
    let (mut x, mut y) = (0, 0);
    let mut script = Vec::with_capacity(n + m);
    while x < n || y < m {
        let at = x * width + y;
        if x < n && y < m && old[x] == new[y] {
            script.push((Some(x), Some(y)));
            x += 1;
            y += 1;
        } else if y == m || (x < n && keep[at + width] >= keep[at + 1]) {
            // Kad je svejedno, prvo ide brisanje, pa umetanje.
            script.push((Some(x), None));
            x += 1;
        } else {
            script.push((None, Some(y)));
            y += 1;
        }
    }
    script
}
