//! Kolači su u uređenoj mapi; svako dete uzima najmanji koji mu je dovoljan.
//! Vreme O((m + n) log n), memorija O(n), gde je n broj kolača.

use std::collections::BTreeMap;

pub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {
    // Veličina kolača i koliko takvih je ostalo.
    let mut left: BTreeMap<i32, u32> = BTreeMap::new();
    for size in s {
        *left.entry(size).or_insert(0) += 1;
    }
    let mut content = 0;
    for need in g {
        // Prvi od veličine need naviše je najmanji dovoljan.
        if let Some((&size, count)) = left.range_mut(need..).next() {
            *count -= 1;
            // Potrošena veličina mora da nestane, inače bi je našlo
            // i sledeće dete.
            if *count == 0 {
                left.remove(&size);
            }
            content += 1;
        }
    }
    content
}
