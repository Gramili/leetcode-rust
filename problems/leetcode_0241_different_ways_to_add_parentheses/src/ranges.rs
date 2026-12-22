//! Tabela po delovima izraza: svaki deo se izračuna jednom, od kraćih.

/// Sve vrednosti svih delova stoje u jednom nizu, jedan deo za drugim.
pub fn diff_ways_to_compute(expression: String) -> Vec<i32> {
    /// Svaki levi sa svakim desnim, redom u `target`.
    fn pairs<F>(target: &mut [i32], lefts: &[i32], rights: &[i32], join: F)
    where
        F: Fn(i32, i32) -> i32,
    {
        let rows = target.chunks_exact_mut(rights.len());
        for (row, &a) in rows.zip(lefts) {
            for (slot, &b) in row.iter_mut().zip(rights) {
                *slot = join(a, b);
            }
        }
    }

    let signs = expression.bytes().filter(|b| !b.is_ascii_digit());
    let signs: Vec<u8> = signs.collect();
    let n = signs.len() + 1;

    // koliko vrednosti ima deo od len brojeva: 1, 1, 2, 5, 14...
    let mut ways = vec![0, 1];
    // gde u nizu počinju delovi te dužine; ima ih n + 1 - len
    let mut first = vec![0, 0];
    for len in 2..=n {
        ways.push((1..len).map(|k| ways[k] * ways[len - k]).sum());
        first.push(first[len - 1] + (n + 2 - len) * ways[len - 1]);
    }

    let mut known = vec![0; first[n] + ways[n]];
    // delovi od jednog broja: sami brojevi
    let numbers = expression.split(['+', '-', '*']);
    for (slot, number) in known.iter_mut().zip(numbers) {
        *slot = number.parse().unwrap();
    }
    for len in 2..=n {
        for low in 0..=n - len {
            // sve kraće je levo od reza, a ovaj deo počinje na njemu
            let cut = first[len] + low * ways[len];
            let (done, mut free) = known.split_at_mut(cut);
            // levo ide k brojeva, a desno ostatak
            for k in 1..len {
                let m = len - k;
                let left = first[k] + low * ways[k];
                let right = first[m] + (low + k) * ways[m];
                let lefts = &done[left..left + ways[k]];
                let rights = &done[right..right + ways[m]];
                let (target, later) = free.split_at_mut(ways[k] * ways[m]);
                // znak je isti za sve parove, pa se bira pre petlje
                match signs[low + k - 1] {
                    b'+' => pairs(target, lefts, rights, i32::wrapping_add),
                    b'-' => pairs(target, lefts, rights, i32::wrapping_sub),
                    _ => pairs(target, lefts, rights, i32::wrapping_mul),
                }
                free = later;
            }
        }
    }
    // na kraju niza je najduži deo, dakle ceo izraz
    known.split_off(first[n])
}
