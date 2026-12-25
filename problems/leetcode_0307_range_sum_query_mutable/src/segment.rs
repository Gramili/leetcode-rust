//! Stablo zbirova u jednom nizu: čvor k je zbir čvorova 2k i 2k + 1.
//! Izmena O(log n), zbir O(log n); memorija O(n).

pub struct NumArray {
    // Listovi su od mesta n nadalje, roditelji ispred njih. Mesto 0 je prazno.
    tree: Vec<i32>,
    n: usize,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        let n = nums.len();
        let mut tree = vec![0; n];
        tree.extend(nums);
        // Unazad, da deca budu gotova pre roditelja.
        for k in (1..n).rev() {
            tree[k] = tree[2 * k] + tree[2 * k + 1];
        }
        NumArray { tree, n }
    }

    pub fn update(&mut self, index: i32, val: i32) {
        let mut k = index as usize + self.n;
        self.tree[k] = val;
        // Od lista ka korenu: svaki predak se ponovo sabere od svoje dece.
        while k > 1 {
            k /= 2;
            self.tree[k] = self.tree[2 * k] + self.tree[2 * k + 1];
        }
    }

    /// Zbir od left do right, a right pripada delu.
    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        // Granice na nivou listova; `hi` je prvi čvor iza dela.
        let mut lo = left as usize + self.n;
        let mut hi = right as usize + 1 + self.n;
        let mut total = 0;
        while lo < hi {
            // Desno dete: roditelj bi zahvatio i suseda levo od dela.
            if lo % 2 == 1 {
                total += self.tree[lo];
                lo += 1;
            }
            // Isto sa druge strane: poslednji u delu je levo dete.
            if hi % 2 == 1 {
                hi -= 1;
                total += self.tree[hi];
            }
            // Ostatak čine celi parovi, pa odgovaraju roditelji.
            lo /= 2;
            hi /= 2;
        }
        total
    }
}
