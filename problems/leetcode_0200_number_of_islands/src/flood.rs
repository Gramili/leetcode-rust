//! Poplava: prvo nađeno polje novog ostrva potopi celo ostrvo, pa se
//! nijedno ne broji dvaput. Vreme O(m · n); memorija O(m · n).

pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    // Kopija u jednom nizu, uokvirena vodom: po jedan red iznad i ispod, i
    // jedno polje ispred svakog reda. Tako svako polje mreže ima sva četiri
    // suseda, pa ivica ne traži nijednu proveru.
    let width = cols + 1;
    let mut land = vec![false; (rows + 2) * width];
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            land[(r + 1) * width + c + 1] = cell == '1';
        }
    }

    let mut islands = 0;
    // Stek je na heap-u: ostrvo od 90.000 polja bi rekurziji bilo preduboko.
    let mut stack = Vec::new();
    for first in width..land.len() - width {
        // Kopno koje je dočekalo svoj red ne pripada nijednom ranijem
        // ostrvu, jer su ona potopljena do poslednjeg polja.
        if !land[first] {
            continue;
        }
        islands += 1;
        land[first] = false;
        stack.push(first as u32);
        while let Some(at) = stack.pop() {
            let at = at as usize;
            // Gore, dole, levo, desno. Dijagonala nije veza.
            for next in [at - width, at + width, at - 1, at + 1] {
                if land[next] {
                    // Prvo potopi, pa stavi: nijedno polje ne uđe dvaput.
                    land[next] = false;
                    stack.push(next as u32);
                }
            }
        }
    }
    islands
}
