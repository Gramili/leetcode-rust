//! Sloj je niz susednih mesta, pa su umesto reda dovoljne dve granice.
//! Vreme O(n), dodatna memorija O(1).

pub fn jump(nums: Vec<i32>) -> i32 {
    let last = nums.len() - 1;
    if last == 0 {
        return 0;
    }

    // Sloj čine mesta do kojih treba isti broj skokova. end je njegov
    // kraj, a farthest dokle se stiže jednim skokom više.
    let (mut end, mut farthest) = (0, 0);
    let mut jumps = 1;

    for (i, &jump) in nums.iter().enumerate() {
        // Iza kraja sloja počinje sledeći, a za njega treba skok više.
        if i > end {
            jumps += 1;
            end = farthest;
        }

        farthest = farthest.max(i + jump as usize);
        // Čim se odavde vidi kraj, ostatak niza nije potreban.
        if farthest >= last {
            break;
        }
    }
    jumps
}
