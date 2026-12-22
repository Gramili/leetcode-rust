//! Red po red: pamti se samo koja su polja prethodnog reda već povezana.
//! Mreža se čita jednom, odozgo nadole, i ne menja se.
//! Vreme O(m · n · α(n)); memorija O(n), gde je n broj kolona.

pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {
    const WATER: usize = usize::MAX;
    // Predstavnik grupe, uz skraćivanje puta.
    fn find(parent: &mut [usize], mut x: usize) -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    }

    let cols = grid[0].len();
    // Grupa polja iz gornjeg reda: kolona prvog polja iste grupe. Isti broj
    // znači da su povezana negde u redovima koji su već pročitani.
    let mut above = vec![WATER; cols];
    let mut now = vec![WATER; cols];
    // Brojevi do cols su gornje grupe, a od cols nizovi ovog reda.
    let mut parent = vec![0; 2 * cols];
    let mut size = vec![1; 2 * cols];
    let mut first = vec![WATER; 2 * cols];
    let mut islands = 0;
    for row in &grid {
        // Svaki red počinje bez ijednog spajanja.
        for (x, up) in parent.iter_mut().enumerate() {
            *up = x;
        }
        size.fill(1);
        first.fill(WATER);
        for c in 0..cols {
            if row[c] != '1' {
                now[c] = WATER;
                continue;
            }
            if c > 0 && now[c - 1] != WATER {
                // Nastavlja se niz kopna započet levo.
                now[c] = now[c - 1];
            } else {
                // Nov niz je novo ostrvo, dok se ne dokaže drugačije.
                now[c] = cols + c;
                islands += 1;
            }
            if above[c] != WATER {
                let a = find(&mut parent, above[c]);
                let b = find(&mut parent, now[c]);
                // Veza se broji samo ako spaja dve različite grupe.
                if a != b {
                    // Manja grupa ide pod veću, pa putevi ostaju kratki.
                    let a_wins = size[a] >= size[b];
                    let (big, small) = if a_wins { (a, b) } else { (b, a) };
                    parent[small] = big;
                    size[big] += size[small];
                    islands -= 1;
                }
            }
        }
        // Nova imena, po prvoj koloni u ovom redu. Gornji red posle toga
        // više nije potreban.
        for (c, group) in now.iter_mut().enumerate() {
            if *group != WATER {
                let root = find(&mut parent, *group);
                if first[root] == WATER {
                    first[root] = c;
                }
                *group = first[root];
            }
        }
        std::mem::swap(&mut above, &mut now);
    }
    islands
}
