//! Fenvikovo stablo nad vrednostima: koliko je do sada viđeno manjih.

/// Ide zdesna. Polje stabla čuva koliko je viđeno brojeva iz svog opsega.
pub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {
    let mut answer = vec![0; nums.len()];
    let Some(&low) = nums.iter().min() else {
        return answer;
    };
    let high = nums.iter().fold(low, |high, &x| high.max(x));
    // po jedno polje za svaku vrednost od low do high; polje 0 je prazno
    let mut tree = vec![0; (high - low) as usize + 2];

    for (slot, x) in answer.iter_mut().zip(&nums).rev() {
        // toliko mogućih vrednosti je manje od x
        let below = (x - low) as usize;

        // zbir prvih `below` polja: koliko je manjih zaista viđeno
        let mut i = below;
        while i > 0 {
            *slot += tree[i];
            i &= i - 1;
        }
        // tek sada se beleži x, na svoje polje i na sva koja ga pokrivaju
        let mut i = below + 1;
        while i < tree.len() {
            tree[i] += 1;
            i += i & i.wrapping_neg();
        }
    }
    answer
}
