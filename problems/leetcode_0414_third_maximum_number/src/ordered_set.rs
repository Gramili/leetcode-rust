//! Uređen skup od najviše tri člana: četvrti izbacuje najmanji.

use std::collections::BTreeSet;

/// Vreme O(n log k), dodatna memorija O(k); ovde je k = 3.
pub fn third_max(nums: Vec<i32>) -> i32 {
    let mut top = BTreeSet::new();
    for x in nums {
        // skup sam odbija broj koji već ima
        if top.insert(x) && top.len() > 3 {
            top.pop_first(); // najmanji od četiri više nije kandidat
        }
    }
    // sa tri člana je traženi prvi, a sa manje se uzima najveći
    let wanted = if top.len() == 3 {
        top.first()
    } else {
        top.last()
    };
    *wanted.unwrap()
}
