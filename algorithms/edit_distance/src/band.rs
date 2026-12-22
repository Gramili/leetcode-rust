//! Traka oko dijagonale (Ukonen): računa se samo deo tabele u kom jeftin
//! put uopšte može da bude. Vreme i memorija O(n · d), d je broj izmena.

/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:
/// dole znači da se slovo izbacuje, a gore da se ubacuje.
pub type Column = (Option<char>, Option<char>);

/// Cena polja van trake. Polovina, da dodavanje jedinice ne prelije broj.
const FAR: u32 = u32::MAX / 2;

pub fn edit_script(a: &str, b: &str) -> Vec<Column> {
    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let widest = a.len().min(b.len());
    let mut extra = 0;
    loop {
        if let Some(script) = within(&a, &b, extra) {
            return script;
        }
        // Dvostruko šira traka: svi raniji pokušaji zajedno koštaju
        // otprilike koliko i poslednji.
        extra = (2 * extra + 1).min(widest);
    }
}

/// Spisak izmena, ako traka sa `extra` dodatnih dijagonala sa svake strane
/// dokazuje da je najjeftiniji.
fn within(a: &[char], b: &[char], extra: usize) -> Option<Vec<Column>> {
    let (m, n) = (a.len(), b.len());
    // Dijagonala polja je j - i. Put kreće sa 0, a završava na n - m, pa
    // te dve i sve između njih moraju u traku.
    let below = m.saturating_sub(n) + extra;
    let beyond = n.saturating_sub(m) + extra;
    // Jedno mesto više: poslednje u redu zauvek ostaje FAR, kao ograda.
    let width = below + beyond + 2;
    // Red pamti samo traku; polje (i, j) je na mestu j + below - i.
    let mut cost = vec![FAR; (m + 1) * width];
    for j in 0..=beyond.min(n) {
        cost[j + below] = j as u32;
    }
    for i in 1..=m {
        let (done, row) = cost.split_at_mut(i * width);
        let above = &done[(i - 1) * width..];
        let mut left = FAR;
        for j in i.saturating_sub(below)..=(i + beyond).min(n) {
            let c = j + below - i;
            left = if j == 0 {
                i as u32
            } else {
                // Redovi su pomereni za jedan, pa je polje gore levo na
                // istom mestu c, a polje iznad na c + 1.
                let pair = above[c] + u32::from(a[i - 1] != b[j - 1]);
                pair.min(above[c + 1] + 1).min(left + 1)
            };
            row[c] = left;
        }
    }

    // Ko izađe iz trake, mora da pređe bar `extra + 1` dijagonala viška i
    // da se vrati. Takav put nije jeftiniji od limit + 1.
    let total = cost[m * width + n + below - m];
    let limit = m.abs_diff(n) + 2 * extra + 1;
    if total as usize > limit && extra < m.min(n) {
        return None;
    }

    // Povratak je isti kao kod cele tabele.
    let (mut i, mut j) = (m, n);
    let mut script = Vec::with_capacity(m + n);
    while i > 0 || j > 0 {
        let at = i * width + j + below - i;
        let both = i > 0 && j > 0;
        let fee = u32::from(both && a[i - 1] != b[j - 1]);
        if both && cost[at] == cost[at - width] + fee {
            i -= 1;
            j -= 1;
            script.push((Some(a[i]), Some(b[j])));
        } else if i > 0 && cost[at] == cost[at - width + 1] + 1 {
            i -= 1;
            script.push((Some(a[i]), None));
        } else {
            j -= 1;
            script.push((None, Some(b[j])));
        }
    }
    script.reverse();
    Some(script)
}
