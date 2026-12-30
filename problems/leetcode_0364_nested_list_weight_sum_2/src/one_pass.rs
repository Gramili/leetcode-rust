//! Jedan prolaz: običan zbir, zbir otežan dubinom i najveća dubina.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn depth_sum_inverse(nested_list: Vec<NestedInteger>) -> i32 {
    /// Tri broja koja se skupljaju kroz ceo obilazak.
    #[derive(Default)]
    struct Totals {
        plain: i32,
        weighted: i32,
        deepest: i32,
    }

    fn collect(items: &[NestedInteger], depth: i32, totals: &mut Totals) {
        for item in items {
            match item {
                NestedInteger::Int(number) => {
                    totals.plain += number;
                    totals.weighted += number * depth;
                    // Dubinu menja samo broj, a ne prazan spisak.
                    totals.deepest = totals.deepest.max(depth);
                }
                NestedInteger::List(inner) => collect(inner, depth + 1, totals),
            }
        }
    }

    let mut totals = Totals::default();
    collect(&nested_list, 1, &mut totals);
    // Zbir od broj · (D + 1 - dubina), a D + 1 je svuda isto.
    (totals.deepest + 1) * totals.plain - totals.weighted
}
