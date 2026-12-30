//! Sa svakog polja pusti vodu nizbrdo i vidi u koje okeane stigne.
//! Vreme O(m² · n²), dodatna memorija O(m · n).

pub fn pacific_atlantic(heights: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let (rows, cols) = (heights.len(), heights[0].len());
    // Broj obilaska u kom je polje poslednji put viđeno. Tako se tabela
    // ne briše pre svakog polaznog polja.
    let mut seen = vec![0; rows * cols];
    let mut stack = Vec::new();
    let mut answer = Vec::new();
    for start in 0..rows * cols {
        let round = start as u32 + 1;
        let (mut pacific, mut atlantic) = (false, false);
        // Od prošlog polaznog polja je na steku možda nešto ostalo.
        stack.clear();
        stack.push(start);
        seen[start] = round;
        while let Some(at) = stack.pop() {
            let (r, c) = (at / cols, at % cols);
            pacific |= r == 0 || c == 0;
            atlantic |= r == rows - 1 || c == cols - 1;
            if pacific && atlantic {
                // Dalje ne treba tražiti: oba okeana su nađena.
                let (r, c) = (start / cols, start % cols);
                answer.push(vec![r as i32, c as i32]);
                break;
            }
            // Gore, dole, levo, desno. Ispod nule se dobije ogroman broj,
            // pa ga odbije ista provera kao i prelazak preko kraja.
            for (y, x) in [
                (r.wrapping_sub(1), c),
                (r + 1, c),
                (r, c.wrapping_sub(1)),
                (r, c + 1),
            ] {
                // Voda ide na niže ili jednako visoko polje.
                if y < rows && x < cols && heights[y][x] <= heights[r][c] {
                    let next = y * cols + x;
                    if seen[next] != round {
                        seen[next] = round;
                        stack.push(next);
                    }
                }
            }
        }
    }
    answer
}
