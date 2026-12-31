//! Sortiranje brojanjem: koliko ima manjih, na tom je mestu početak.
//! Vreme i memorija O(n + k), gde je k raspon od najmanjeg do najvećeg.

pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {
    let Some(min) = v.iter().map(&key).min() else {
        return; // prazan niz
    };
    let max = v.iter().map(&key).max().unwrap_or(min);
    // Razlika dva i32 ne staje uvek u i32, a u u32 staje.
    let range = max.abs_diff(min) as usize + 1;
    let slot = |x: &T| key(x).abs_diff(min) as usize;

    // Broji se u polje posle svog: tako zbir daje samo manje.
    let mut start = vec![0usize; range + 1];
    for x in v.iter() {
        start[slot(x) + 1] += 1;
    }
    // Posle zbira je start[s] broj članova sa manjim ključem.
    for s in 1..=range {
        start[s] += start[s - 1];
    }
    // Redom sa ulaza, pa jednaki ostaju kako su stigli.
    let input = v.to_vec();
    for x in &input {
        let at = &mut start[slot(x)];
        v[*at] = *x;
        *at += 1;
    }
}
