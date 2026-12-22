//! Grupisanje po ključu vrednost − mesto: isti ključ znači isti opseg.
use std::collections::HashMap;

pub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {
    let mut groups: HashMap<i64, (i32, i32)> = HashMap::new();
    for (i, &x) in nums.iter().enumerate() {
        // Unutar opsega vrednost i mesto rastu zajedno, pa se razlika ne
        // menja. U i64, jer i32::MIN − 1 ne staje u i32.
        let key = i64::from(x) - i as i64;
        // Prvi broj otvara grupu, a svaki sledeći joj pomera kraj.
        groups.entry(key).or_insert((x, x)).1 = x;
    }
    // Mapa ne čuva redosled, pa se grupe na kraju uređuju po početku.
    let mut groups: Vec<_> = groups.into_values().collect();
    groups.sort_unstable();
    groups
        .into_iter()
        .map(|(first, last)| {
            if first == last {
                first.to_string()
            } else {
                format!("{first}->{last}")
            }
        })
        .collect()
}
