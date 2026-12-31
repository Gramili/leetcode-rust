//! Majersov postupak: dokle se najdalje stiže sa 0, 1, 2... izmena. Vreme
//! O((n + m) · D), dodatna memorija O(n + m + D²), gde je D broj izmena.

type Edit = (Option<usize>, Option<usize>);

pub fn diff(old: &[&str], new: &[&str]) -> Vec<Edit> {
    let (n, m) = (old.len(), new.len());
    // Dijagonala je x - y, i ide od -m do n. Pomak je prebacuje u indeks.
    let zero = n + m + 1;
    let slot = |k: isize| zero.wrapping_add_signed(k);
    // far[k]: najveći x do kog se stiglo na dijagonali k.
    let mut far = vec![0_usize; 2 * zero + 1];
    // Stanje posle svakog kruga; po njemu se na kraju vraća unazad.
    let mut rounds: Vec<Vec<usize>> = Vec::new();

    'search: for d in 0..=(n + m) as isize {
        // Posle d izmena se stoji na dijagonali iste parnosti kao d.
        for k in (-d..=d).step_by(2) {
            let mut x = if from_above(&far, slot(k), k, d) {
                far[slot(k + 1)] // umetanje: x ostaje, y raste
            } else {
                far[slot(k - 1)] + 1 // brisanje: x raste
            };
            let mut y = x.wrapping_add_signed(-k);
            // Zmija: isti redovi su besplatni, pa se klizi dok može.
            while x < n && y < m && old[x] == new[y] {
                x += 1;
                y += 1;
            }
            far[slot(k)] = x;
            if x >= n && y >= m {
                break 'search;
            }
        }
        rounds.push(far[slot(-d)..=slot(d)].to_vec());
    }

    let (mut x, mut y) = (n, m);
    let mut script = Vec::with_capacity(n + m);
    // Krug d se objašnjava stanjem posle kruga d - 1.
    while let Some(before) = rounds.pop() {
        let d = rounds.len() as isize + 1;
        // U tom isečku je dijagonala 0 na mestu d - 1.
        let slot = |k: isize| (k + d - 1) as usize;
        let k = x as isize - y as isize;
        let shorter = |a, b| before[slot(a)] < before[slot(b)];
        let down = k == -d || (k != d && shorter(k - 1, k + 1));
        let from = if down { k + 1 } else { k - 1 };
        let start = before[slot(from)] + usize::from(!down);
        // Prvo zmija unazad, pa jedna izmena ispred nje.
        while x > start {
            x -= 1;
            y -= 1;
            script.push((Some(x), Some(y)));
        }
        if down {
            y -= 1;
            script.push((None, Some(y)));
        } else {
            x -= 1;
            script.push((Some(x), None));
        }
    }
    // Ostaje zmija iz kruga 0, od samog početka.
    script.extend((0..x).rev().map(|i| (Some(i), Some(i))));
    script.reverse();
    script
}

/// Da li se na dijagonalu k stiže umetanjem, sa dijagonale k + 1? Uzima se
/// ona susedna dijagonala sa koje se stiže dalje.
fn from_above(far: &[usize], at: usize, k: isize, d: isize) -> bool {
    k == -d || (k != d && far[at - 1] < far[at + 1])
}
