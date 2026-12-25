//! Nivo po nivo: brojevi se saberu, a spiskovi se otvore u sledeći nivo.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::NestedInteger;

pub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {
    let mut level = nested_list;
    let mut depth = 1;
    let mut sum = 0;
    while !level.is_empty() {
        // Sadržaj svih spiskova sa ovog nivoa, jedan za drugim.
        let mut next = Vec::new();
        for item in level {
            match item {
                NestedInteger::Int(number) => sum += number * depth,
                // Stavke se premeštaju, a ne kopiraju: spisak je naš.
                NestedInteger::List(inner) => next.extend(inner),
            }
        }
        level = next;
        depth += 1;
    }
    sum
}
