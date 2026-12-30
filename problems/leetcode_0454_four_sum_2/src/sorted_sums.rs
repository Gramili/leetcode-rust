//! Oba spiska zbirova se urede, pa se kroz njih ide sa dva kraja.
//! Vreme O(n² log n), dodatna memorija O(n²).

pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    /// Svi zbirovi po jednog broja iz oba niza, od najmanjeg.
    fn sums(x: &[i32], y: &[i32]) -> Vec<i32> {
        let mut all = Vec::with_capacity(x.len() * y.len());
        for a in x {
            all.extend(y.iter().map(|b| a + b));
        }
        all.sort_unstable();
        all
    }

    let left = sums(&nums1, &nums2);
    let right = sums(&nums3, &nums4);
    // left se čita od početka, a right od kraja: j je broj preostalih.
    let (mut i, mut j) = (0, right.len());
    let mut count = 0;
    while i < left.len() && j > 0 {
        let (low, high) = (left[i], right[j - 1]);
        let sum = low + high;
        if sum < 0 {
            i += 1;
        } else if sum > 0 {
            j -= 1;
        } else {
            // Jednaki stoje jedan do drugog. Uzmi celu grupu sa obe
            // strane: svaki levi ide uz svaki desni.
            let (from_i, from_j) = (i, j);
            while i < left.len() && left[i] == low {
                i += 1;
            }
            while j > 0 && right[j - 1] == high {
                j -= 1;
            }
            count += (i - from_i) * (from_j - j);
        }
    }
    count as i32
}
