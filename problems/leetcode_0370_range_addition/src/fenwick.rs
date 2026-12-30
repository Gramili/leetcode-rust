//! Fenvikovo stablo nad razlikama: vrednost može da se pročita i usput.
//! Naredba i čitanje su O(log n), ukupno O((n + k) log n), memorija O(n).

pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {
    /// Polje i čuva zbir razlika za nekoliko mesta koja se završavaju na i.
    struct Fenwick(Vec<i32>);

    impl Fenwick {
        /// Od mesta `from` do kraja niza svi porastu za `amount`.
        fn add_from(&mut self, from: usize, amount: i32) {
            let mut i = from + 1;
            while i < self.0.len() {
                self.0[i] += amount;
                i += i & i.wrapping_neg();
            }
        }

        /// Trenutna vrednost na mestu `at`: zbir razlika do njega.
        fn value(&self, at: usize) -> i32 {
            let (mut i, mut sum) = (at + 1, 0);
            while i > 0 {
                sum += self.0[i];
                i &= i - 1;
            }
            sum
        }
    }

    let n = length as usize;
    let mut tree = Fenwick(vec![0; n + 1]);
    for update in &updates {
        tree.add_from(update[0] as usize, update[2]);
        // iza opsega se isti dodatak poništi
        tree.add_from(update[1] as usize + 1, -update[2]);
        // ovde bi `value` već smelo da se zove, za bilo koje mesto
    }
    (0..n).map(|at| tree.value(at)).collect()
}
