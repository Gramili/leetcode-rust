//! Hafmanove dužine preko dva reda: slova se jednom urede, a spojeni
//! parovi nastaju već uređeni. O(k log k) zbog uređivanja, posle O(k).

/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.
pub fn code_lengths(counts: &[u64]) -> Vec<u32> {
    let mut lengths = vec![0; counts.len()];
    // Prvi red: slova od najređeg.
    let mut letters: Vec<(u64, usize)> = (0..counts.len())
        .filter(|&i| counts[i] > 0)
        .map(|i| (counts[i], i))
        .collect();
    letters.sort_unstable();
    let k = letters.len();
    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.
    if k <= 1 {
        for &(_, i) in &letters {
            lengths[i] = 1;
        }
        return lengths;
    }
    // Drugi red: spojeni parovi. Svaki novi je bar koliko prethodni.
    let mut pairs: Vec<u64> = Vec::with_capacity(k - 1);
    let mut parent = vec![0; 2 * k - 1];
    let (mut next_letter, mut next_pair) = (0, 0);
    while pairs.len() < k - 1 {
        let joined = k + pairs.len();
        let mut sum = 0;
        for _ in 0..2 {
            // Najređi je na čelu jednog od dva reda.
            let heads = (letters.get(next_letter), pairs.get(next_pair));
            let from_letters = match heads {
                (Some(letter), Some(&pair)) => letter.0 <= pair,
                // Jedan red je prazan: uzima se iz drugog.
                (letter, _) => letter.is_some(),
            };
            if from_letters {
                sum += letters[next_letter].0;
                parent[next_letter] = joined;
                next_letter += 1;
            } else {
                sum += pairs[next_pair];
                parent[k + next_pair] = joined;
                next_pair += 1;
            }
        }
        pairs.push(sum);
    }
    // Roditelj ima veći broj od deteta: od korena ka slovima.
    let mut depth = vec![0; 2 * k - 1];
    for id in (0..2 * k - 2).rev() {
        depth[id] = depth[parent[id]] + 1;
    }
    for (id, &(_, i)) in letters.iter().enumerate() {
        lengths[i] = depth[id];
    }
    lengths
}
