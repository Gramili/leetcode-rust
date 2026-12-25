//! Podela: i cifara iz prvog niza, k - i iz drugog, pa spajanje.

/// Za svaku podelu najbolji deo svakog niza, spojen u najveći broj.
pub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {
    /// Najvećih `count` cifara jednog niza, bez promene redosleda.
    fn pick(nums: &[i32], count: usize) -> Vec<i32> {
        let mut spare = nums.len() - count; // koliko sme da se odbaci
        let mut stack = Vec::with_capacity(nums.len());
        for &digit in nums {
            // manja cifra ispred veće smeta, dok god ima viška
            while spare > 0 && stack.last().is_some_and(|&top| top < digit) {
                stack.pop();
                spare -= 1;
            }
            stack.push(digit);
        }
        stack.truncate(count); // neiskorišćen višak odlazi sa kraja
        stack
    }

    /// Najveći broj od svih cifara oba dela.
    fn merge<'a>(mut a: &'a [i32], mut b: &'a [i32]) -> Vec<i32> {
        let mut merged = Vec::with_capacity(a.len() + b.len());
        loop {
            // porede se celi ostaci, a ne samo njihove prve cifre
            let larger = if a > b { &mut a } else { &mut b };
            let Some((&digit, rest)) = larger.split_first() else {
                return merged; // i veći ostatak je prazan
            };
            merged.push(digit);
            *larger = rest;
        }
    }

    let k = k as usize;
    // iz drugog niza ne može više nego što ih ima, pa prvi daje ostatak
    let fewest = k.saturating_sub(nums2.len());
    let most = k.min(nums1.len());
    (fewest..=most)
        .map(|i| merge(&pick(&nums1, i), &pick(&nums2, k - i)))
        .max()
        .unwrap_or_default()
}
