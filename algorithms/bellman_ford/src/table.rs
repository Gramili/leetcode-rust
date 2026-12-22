//! Tabela po broju ivica: red k su najmanje cene sa najviše k ivica.
//! Vreme O(V · E), memorija O(V²), jer se čuvaju svi redovi.

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i64);
/// Za svaki čvor najmanja cena i prethodnik na najjeftinijem putu.
pub type Paths = (Vec<Option<i64>>, Vec<Option<usize>>);
/// Čvorovi negativnog kruga, redom kojim se obilazi.
pub type Cycle = Vec<usize>;
/// Cene i putevi, ili krug do kog se stiže iz starta.
pub type Answer = Result<Paths, Cycle>;

pub fn shortest(n: usize, edges: &[Edge], start: usize) -> Answer {
    // Polje je par (cena, prethodnik). Sa nula ivica se stiže samo do
    // starta, a on je sam sebi prethodnik.
    let mut rows = vec![vec![None::<(i64, usize)>; n]];
    rows[0][start] = Some((0, start));
    for k in 1..=n {
        let old = &rows[k - 1];
        // Put sa najviše k - 1 ivica je i put sa najviše k ivica.
        let mut row = old.clone();
        let mut changed = None;
        for &(u, v, w) in edges {
            // Čita se samo gornji red, pa put dobija tačno jednu ivicu.
            let Some((d, _)) = old[u] else {
                continue;
            };
            if row[v].is_none_or(|(best, _)| d + w < best) {
                row[v] = Some((d + w, u));
                changed = Some(v);
            }
        }
        // Dva jednaka reda: i svi sledeći bi bili isti.
        let Some(v) = changed else {
            break;
        };
        rows.push(row);
        if k == n {
            return Err(cycle(&rows, v));
        }
    }
    let end = &rows[rows.len() - 1];
    let dist = end.iter().map(|cell| cell.map(|(d, _)| d)).collect();
    let prev = (0..n)
        .map(|v| end[v].map(|(_, u)| u).filter(|&u| u != v))
        .collect();
    return Ok((dist, prev));

    /// Put od n ivica ima n + 1 čvor, pa se neki ponavlja: između dva
    /// njegova pojavljivanja je negativan krug.
    fn cycle(rows: &[Vec<Option<(i64, usize)>>], mut v: usize) -> Cycle {
        let mut walk = vec![v];
        let mut seen_at = vec![None; rows[0].len()];
        seen_at[v] = Some(0);
        // Od poslednjeg reda naviše, po jedna ivica za svaki red.
        for row in rows.iter().rev() {
            let Some((_, u)) = row[v] else {
                break;
            };
            if let Some(first) = seen_at[u] {
                // Hodali smo unazad, pa se redosled na kraju okreće.
                let mut found = walk.split_off(first);
                found.reverse();
                return found;
            }
            seen_at[u] = Some(walk.len());
            walk.push(u);
            v = u;
        }
        walk
    }
}
