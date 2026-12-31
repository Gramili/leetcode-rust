//! Majersov postupak sa oba kraja: nađe se samo sredina puta, pa se dve
//! polovine reše istim postupkom. Vreme O((n + m) · D), dodatna memorija
//! O(n + m).

type Edit = (Option<usize>, Option<usize>);
/// Dokle je stigao talas od početka, i dokle talas od kraja.
type Far = [Vec<usize>; 2];

pub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {
    // Dva niza za ceo posao: svaki poziv ih koristi od početka.
    let size = 2 * (old.len() + new.len()) + 3;
    let mut far = [vec![0; size], vec![0; size]];
    let mut script = Vec::with_capacity(old.len() + new.len());
    solve(old, new, (0, 0), &mut far, &mut script);
    script
}

/// Dopisuje izmene od `old` do `new`; `at` je mesto gde ovi delovi počinju
/// u celim tekstovima.
fn solve(
    mut old: &[&str],
    mut new: &[&str],
    at: (usize, usize),
    far: &mut Far,
    script: &mut Vec<Edit>,
) {
    // Isti redovi na početku i na kraju su sigurno deo najkraćeg puta.
    let same = |(a, b): &(&&str, &&str)| a == b;
    let head = old.iter().zip(new).take_while(same).count();
    (old, new) = (&old[head..], &new[head..]);
    let tail = old.iter().rev().zip(new.iter().rev());
    let tail = tail.take_while(same).count();
    old = &old[..old.len() - tail];
    new = &new[..new.len() - tail];
    script.extend((0..head).map(|i| (Some(at.0 + i), Some(at.1 + i))));
    let (left, top) = (at.0 + head, at.1 + head);

    if old.is_empty() || new.is_empty() {
        // Ostalo je samo brisanje ili samo umetanje, pa izbora nema.
        script.extend((0..old.len()).map(|i| (Some(left + i), None)));
        script.extend((0..new.len()).map(|i| (None, Some(top + i))));
    } else {
        let (x, y) = middle(old, new, far);
        solve(&old[..x], &new[..y], (left, top), far, script);
        solve(&old[x..], &new[y..], (left + x, top + y), far, script);
    }
    let (x, y) = (left + old.len(), top + new.len());
    script.extend((0..tail).map(|i| (Some(x + i), Some(y + i))));
}

/// Tačka na najkraćem putu do koje ima pola izmena. Traži se sa oba kraja
/// odjednom, dok se dva talasa ne sretnu.
fn middle(old: &[&str], new: &[&str], far: &mut Far) -> (usize, usize) {
    let (n, m) = (old.len(), new.len());
    let zero = n + m + 1;
    let slot = |k: isize| zero.wrapping_add_signed(k);
    // Dijagonala na kojoj je cilj. Dijagonala k jednog talasa je
    // dijagonala delta - k drugog, jer on broji od suprotnog ugla.
    let delta = n as isize - m as isize;
    // Drugi talas čita oba teksta od kraja.
    let same = |x: usize, y: usize, from_end: bool| {
        if from_end {
            old[n - 1 - x] == new[m - 1 - y]
        } else {
            old[x] == new[y]
        }
    };
    let [ahead, back] = far;
    (ahead[slot(1)], back[slot(1)]) = (0, 0);

    for d in 0.. {
        for from_end in [false, true] {
            let (mine, other) = if from_end {
                (&mut *back, &*ahead)
            } else {
                (&mut *ahead, &*back)
            };
            for k in (-d..=d).step_by(2) {
                let (left, right) = (mine[slot(k - 1)], mine[slot(k + 1)]);
                let down = k == -d || (k != d && left < right);
                let mut x = if down { right } else { left + 1 };
                let mut y = x.wrapping_add_signed(-k);
                while x < n && y < m && same(x, y, from_end) {
                    x += 1;
                    y += 1;
                }
                mine[slot(k)] = x;

                // Drugi talas je na ovoj dijagonali bio samo ako je ista
                // parnost i ako je dovoljno blizu.
                let theirs = delta - k;
                let reach = if from_end { d } else { d - 1 };
                let met = theirs.abs() <= reach
                    && (theirs - reach) % 2 == 0
                    && x + other[slot(theirs)] >= n;
                if met {
                    return if from_end { (n - x, m - y) } else { (x, y) };
                }
            }
        }
    }
    unreachable!("talasi se sretnu posle najviše (n + m + 1) / 2 krugova")
}
