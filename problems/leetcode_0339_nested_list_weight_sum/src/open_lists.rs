//! Stek otvorenih spiskova: koliko ih je otvoreno, tolika je dubina.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {
    let mut sum = 0;
    // Za svaki otvoren spisak čuva se iterator, dakle dokle se stiglo.
    let mut open = vec![nested_list.iter()];
    while let Some(items) = open.last_mut() {
        match items.next() {
            Some(NestedInteger::Int(number)) => sum += number * open.len() as i32,
            // Spoljni spisak čeka na steku dok se unutrašnji ne pročita.
            Some(NestedInteger::List(inner)) => open.push(inner.iter()),
            // Spisak je pročitan do kraja, i vraća se u onaj oko njega.
            None => drop(open.pop()),
        }
    }
    sum
}
