//! Cela tabela rastojanja, pa povratak od poslednjeg polja ka prvom.
//! Vreme O(m · n), memorija O(m · n).

/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:
/// dole znači da se slovo izbacuje, a gore da se ubacuje.
pub type Column = (Option<char>, Option<char>);

pub fn edit_script(a: &str, b: &str) -> Vec<Column> {
    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    // Tabela je jedan niz; polje (i, j) je na mestu i * width + j. U njemu
    // je cena prelaska sa prvih i slova reči a na prvih j slova reči b.
    let width = b.len() + 1;
    let mut cost = vec![0u32; (a.len() + 1) * width];
    // Iz prazne reči se do j slova stiže sa j ubacivanja.
    for (j, cell) in cost[..width].iter_mut().enumerate() {
        *cell = j as u32;
    }
    for i in 1..=a.len() {
        let (done, rest) = cost.split_at_mut(i * width);
        let above = &done[(i - 1) * width..];
        let row = &mut rest[..width];
        // Do prazne reči se stiže izbacivanjem svih i slova.
        row[0] = i as u32;
        for j in 1..width {
            // Poslednji stubac: par slova, ili praznina dole, ili gore.
            let pair = above[j - 1] + u32::from(a[i - 1] != b[j - 1]);
            row[j] = pair.min(above[j] + 1).min(row[j - 1] + 1);
        }
    }

    // Povratak: u svakom polju se pita iz kog suseda je cena mogla doći.
    let (mut i, mut j) = (a.len(), b.len());
    let mut script = Vec::with_capacity(i + j);
    while i > 0 || j > 0 {
        let here = cost[i * width + j];
        let both = i > 0 && j > 0;
        let fee = u32::from(both && a[i - 1] != b[j - 1]);
        if both && here == cost[(i - 1) * width + j - 1] + fee {
            i -= 1;
            j -= 1;
            script.push((Some(a[i]), Some(b[j])));
        } else if i > 0 && here == cost[(i - 1) * width + j] + 1 {
            i -= 1;
            script.push((Some(a[i]), None));
        } else {
            // Ostaje samo levi sused, jer je cena od nekog morala doći.
            j -= 1;
            script.push((None, Some(b[j])));
        }
    }
    // Prvi je nađen poslednji stubac, pa se redosled okreće.
    script.reverse();
    script
}
