//! Dva prolaza: prvo najveća dubina broja, pa zbir sa poznatim težinama.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {
    /// Najveća dubina na kojoj stoji neki broj, ili 0 ako brojeva nema.
    fn deepest(items: &[NestedInteger], depth: i32) -> i32 {
        let mut most = 0;
        for item in items {
            most = most.max(match item {
                // Samo broj javlja dubinu; prazan spisak je preskočen.
                NestedInteger::Int(_) => depth,
                NestedInteger::List(inner) => deepest(inner, depth + 1),
            });
        }
        most
    }

    /// Zbir jednog spiska čije stavke vrede `weight` puta.
    fn list_sum(items: &[NestedInteger], weight: i32) -> i32 {
        let mut sum = 0;
        for item in items {
            sum += match item {
                NestedInteger::Int(number) => number * weight,
                // Jedan nivo dublje vredi za jedan manje.
                NestedInteger::List(inner) => list_sum(inner, weight - 1),
            };
        }
        sum
    }

    // Stavke spoljnog spiska vrede najviše: koliko ima dubina.
    let top = deepest(&nested_list, 1);
    list_sum(&nested_list, top)
}
