//! Hiršbergov postupak: isti spisak izmena, a u memoriji samo dva reda.
//! Vreme O(m · n), memorija O(m + n).

/// Stubac poravnanja: slovo prve i slovo druge reči. `None` je praznina:
/// dole znači da se slovo izbacuje, a gore da se ubacuje.
pub type Column = (Option<char>, Option<char>);

pub fn edit_script(a: &str, b: &str) -> Vec<Column> {
    // Znakovi, a ne bajtovi: č i š u tekstu zauzimaju po dva bajta.
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let mut script = Vec::with_capacity(a.len() + b.len());
    solve(&a, &b, &mut script);
    script
}

/// Na kraj spiska dodaje stupce koji od `a` prave `b`, redom sleva.
fn solve(a: &[char], b: &[char], script: &mut Vec<Column>) {
    if b.is_empty() {
        // Nema šta da se napravi, pa se sve što je ostalo izbacuje.
        script.extend(a.iter().map(|&x| (Some(x), None)));
        return;
    }
    if a.len() <= 1 {
        // Jedino slovo ide naspram istog takvog, a ako ga nema, naspram
        // prvog. Sva ostala slova reči b se ubacuju.
        let x = a.first().copied();
        let place = b.iter().position(|&y| Some(y) == x).unwrap_or(0);
        for (j, &y) in b.iter().enumerate() {
            script.push((if j == place { x } else { None }, Some(y)));
        }
        return;
    }
    let (top, bottom) = a.split_at(a.len() / 2);
    let cut = crossing(top, bottom, b);
    // Redovi su ovde već oslobođeni; pamti se samo mesto preseka.
    let (left, right) = b.split_at(cut);
    solve(top, left, script);
    solve(bottom, right, script);
}

/// Koliko slova reči `b` pripada gornjoj polovini reči `a`.
fn crossing(top: &[char], bottom: &[char], b: &[char]) -> usize {
    // down[j]: cena od gornje polovine do prvih j slova.
    let down = last_row(top.iter(), b.iter());
    // up[k]: cena od donje polovine do poslednjih k slova. Obe reči se
    // čitaju otpozadi, pa je to isti račun.
    let up = last_row(bottom.iter().rev(), b.iter().rev());
    // Svaki put negde prelazi sredinu. Najjeftiniji prelazi tamo gde je
    // zbir dve polovine najmanji.
    (0..=b.len())
        .min_by_key(|&j| down[j] + up[b.len() - j])
        .unwrap_or(0)
}

/// Poslednji red tabele; čuva se jedan red, koji se prepisuje u mestu.
fn last_row<'a>(
    a: impl Iterator<Item = &'a char>,
    b: impl ExactSizeIterator<Item = &'a char> + Clone,
) -> Vec<u32> {
    let mut row: Vec<u32> = (0..=b.len() as u32).collect();
    for x in a {
        // `corner` je polje gore levo, pre nego što ga red pregazi.
        let mut corner = row[0];
        row[0] += 1;
        let mut left = row[0];
        for (cell, y) in row[1..].iter_mut().zip(b.clone()) {
            let pair = corner + u32::from(x != y);
            corner = *cell;
            left = pair.min(corner + 1).min(left + 1);
            *cell = left;
        }
    }
    row
}
