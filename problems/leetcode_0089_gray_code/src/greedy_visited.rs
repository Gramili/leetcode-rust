//! Pohlepno: obrni najniži bit koji daje broj kog još nije bilo.
//! Vreme O(n · 2ⁿ), dodatna memorija O(2ⁿ).

pub fn gray_code(n: i32) -> Vec<i32> {
    let total = 1_usize << n;

    // Za svaki broj: da li je već u nizu. Kreće se od nule.
    let mut used = vec![false; total];
    used[0] = true;
    let mut codes = vec![0];
    let mut current = 0_usize;

    // Sused je broj koji se razlikuje u jednom bitu. Ima ih n, a uzima se
    // prvi slobodan, od najnižeg bita. Kad slobodnih više nema, kraj je.
    while let Some(next) = (0..n)
        .map(|bit| current ^ 1 << bit)
        .find(|&code| !used[code])
    {
        used[next] = true;
        codes.push(next as i32);
        current = next;
    }

    codes
}
