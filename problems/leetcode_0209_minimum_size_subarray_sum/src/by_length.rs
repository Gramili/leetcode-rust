//! Ako neka dužina dostiže cilj, dostiže ga i svaka veća. Zato se tražena
//! dužina nalazi polovljenjem, a svaka se proverava jednim prolazom.

pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {
    // Da li bar jedan deo od `len` uzastopnih brojeva dostiže cilj.
    let reaches = |len: usize| {
        let mut sum: i32 = nums[..len].iter().sum();
        if sum >= target {
            return true;
        }
        // Deo se pomera za jedno mesto: jedan uđe, jedan izađe.
        for (new, old) in nums[len..].iter().zip(&nums) {
            sum += new - old;
            if sum >= target {
                return true;
            }
        }
        false
    };

    // Ni ceo niz nije dovoljan.
    if !reaches(nums.len()) {
        return 0;
    }
    // Uvek važi: `short` ne dostiže cilj, a `long` ga dostiže.
    let (mut short, mut long) = (0, nums.len());
    while long - short > 1 {
        let middle = (short + long) / 2;
        if reaches(middle) {
            long = middle;
        } else {
            short = middle;
        }
    }
    long as i32
}
