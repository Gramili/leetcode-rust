//! Brojevi se samo dopisuju, a sredina se traži tek kad neko pita.
//! add_num O(1), find_median O(n); memorija O(n).

#[derive(Default)]
pub struct MedianFinder {
    // Redosled nije važan: svako pitanje sme da ga promeni.
    numbers: Vec<i32>,
}

impl MedianFinder {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, num: i32) {
        self.numbers.push(num);
    }

    /// Premešta brojeve po nizu, pa mora &mut self.
    pub fn find_median(&mut self) -> f64 {
        let n = self.numbers.len();
        // Na mesto n / 2 dolazi broj koji bi tu bio u uređenom nizu;
        // levo od njega nijedan nije veći, desno nijedan nije manji.
        let (smaller, middle, _) = self.numbers.select_nth_unstable(n / 2);
        let upper = *middle;
        if n % 2 == 1 {
            return f64::from(upper);
        }
        // Paran broj: druga sredina je najveći od onih levo.
        let lower = *smaller.iter().max().expect("bar jedan je levo");
        f64::from(lower + upper) / 2.0
    }
}
