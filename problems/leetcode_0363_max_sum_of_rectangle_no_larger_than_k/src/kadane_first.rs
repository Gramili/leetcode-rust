//! Isto sabijanje, ali traku prvo pregleda Kadaneov postupak. Samo kad je
//! njen najveći zbir preko k ide teži deo, sortiranje spajanjem. Najgore
//! vreme je O(m² · n log n), m je kraća strana, a memorija O(m · n).

pub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    /// Najveći zbir neprekidnog dela, bez obzira na k.
    fn kadane(strip: &[i32]) -> i32 {
        let (mut ending, mut top) = (0, i32::MIN);
        for x in strip {
            ending = x + ending.max(0);
            top = top.max(ending);
        }
        top
    }

    /// Najveći zbir dela koji ne prelazi k, ili i32::MIN ako ga nema.
    fn closest(strip: &[i32], k: i32, sums: &mut Vec<i32>) -> i32 {
        // Zbirovi od početka; nula je zbir pre prvog broja.
        sums.clear();
        sums.push(0);
        let mut sum = 0;
        for x in strip {
            sum += x;
            sums.push(sum);
        }
        let (mut best, mut half) = (i32::MIN, 1);
        while half < sums.len() {
            for block in sums.chunks_mut(2 * half) {
                // Obe polovine su uređene, a cela leva je ranija.
                let (left, right) = block.split_at(half.min(block.len()));
                let mut at = 0;
                for sum in right {
                    // Desni rastu, pa se mesto pomera samo udesno.
                    while at < left.len() && left[at] < sum - k {
                        at += 1;
                    }
                    // Svi levi su premali, i za svaki dalji desni.
                    if at == left.len() {
                        break;
                    }
                    best = best.max(sum - left[at]);
                }
                // Biblioteka prepozna dva uređena dela i spoji ih.
                block.sort();
            }
            half *= 2;
        }
        best
    }

    let (rows, cols) = (matrix.len(), matrix[0].len());
    // Parovi se prave po kraćoj strani; visoka tabela se zato okrene.
    let lines: Vec<Vec<i32>> = if rows > cols {
        (0..cols)
            .map(|c| matrix.iter().map(|row| row[c]).collect())
            .collect()
    } else {
        matrix
    };
    let mut best = i32::MIN;
    let mut sums = Vec::with_capacity(lines[0].len() + 1);
    for first in 0..lines.len() {
        // strip[i] je zbir i-tog mesta u svim linijama od first.
        let mut strip = vec![0; lines[0].len()];
        for line in &lines[first..] {
            for (sum, x) in strip.iter_mut().zip(line) {
                *sum += x;
            }
            let top = kadane(&strip);
            // Ni najveći zbir trake nije bolji od nađenog.
            if top <= best {
                continue;
            }
            best = if top <= k {
                // Najveći je dozvoljen, dakle najbolji u traci.
                top
            } else {
                best.max(closest(&strip, k, &mut sums))
            };
            if best == k {
                return k;
            }
        }
    }
    best
}
