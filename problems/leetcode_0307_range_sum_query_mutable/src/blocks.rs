//! Niz podeljen na blokove od oko √n brojeva, uz gotov zbir svakog bloka.
//! Izmena O(1), zbir O(√n); memorija O(n).

pub struct NumArray {
    nums: Vec<i32>,
    // Zbir svakog bloka. Poslednji blok sme da bude kraći.
    sums: Vec<i32>,
    // Koliko brojeva ima blok.
    size: usize,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        // Koren izjednačava dva posla: broj blokova i dužinu jednog.
        let size = (nums.len() as f64).sqrt().ceil() as usize;
        let sums = nums.chunks(size).map(|block| block.iter().sum()).collect();
        NumArray { nums, sums, size }
    }

    pub fn update(&mut self, index: i32, val: i32) {
        let at = index as usize;
        // Broj pripada samo jednom bloku, pa su dovoljna dva upisa.
        self.sums[at / self.size] += val - self.nums[at];
        self.nums[at] = val;
    }

    /// Zbir od left do right, a right pripada delu.
    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        // Unutra se računa bez desnog kraja: od `from` do `to`, bez `to`.
        let (from, to) = (left as usize, right as usize + 1);
        // Prvi blok koji počinje na `from` ili posle njega.
        let first = from.div_ceil(self.size);
        // Blok u kom je `to`; svi pre njega su celi ispred kraja.
        let last = to / self.size;
        if first >= last {
            // Nijedan ceo blok ne staje između: saberi broj po broj.
            return self.nums[from..to].iter().sum();
        }
        let head: i32 = self.nums[from..first * self.size].iter().sum();
        let middle: i32 = self.sums[first..last].iter().sum();
        let tail: i32 = self.nums[last * self.size..to].iter().sum();
        head + middle + tail
    }
}
