//! Nivo po nivo: dosadašnji zbir se u svakom nivou dodaje iznova.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::NestedInteger;

pub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {
    let mut level = nested_list;
    // Običan zbir svih brojeva do ovog nivoa, bez težina.
    let mut running = 0;
    let mut answer = 0;
    // Nivoi bez brojeva: računaju se tek ako dublje ima još neki broj.
    let mut waiting = 0;
    while !level.is_empty() {
        let mut next = Vec::new();
        let mut here = 0;
        let mut has_number = false;
        for item in level {
            match item {
                NestedInteger::Int(number) => {
                    here += number;
                    has_number = true;
                }
                NestedInteger::List(inner) => next.extend(inner),
            }
        }
        waiting += 1;
        if has_number {
            // Prazni nivoi iznad ovog ipak vrede: i oni dižu dubinu.
            answer += running * (waiting - 1);
            running += here;
            // Svi do sada viđeni brojevi dobijaju još po jedno dodavanje.
            answer += running;
            waiting = 0;
        }
        level = next;
    }
    answer
}
