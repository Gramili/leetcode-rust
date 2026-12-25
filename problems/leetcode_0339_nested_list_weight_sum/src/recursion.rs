//! Rekurzija: dubina se nosi naniže, kao parametar poziva.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn depth_sum(nested_list: Vec<NestedInteger>) -> i32 {
    /// Zbir jednog spiska čije stavke stoje na dubini `depth`.
    fn list_sum(items: &[NestedInteger], depth: i32) -> i32 {
        let mut sum = 0;
        for item in items {
            sum += match item {
                NestedInteger::Int(number) => number * depth,
                // Isto pitanje za manji spisak, jedan nivo dublje.
                NestedInteger::List(inner) => list_sum(inner, depth + 1),
            };
        }
        sum
    }

    // I spoljni spisak je spisak, pa su njegove stavke na dubini 1.
    list_sum(&nested_list, 1)
}
