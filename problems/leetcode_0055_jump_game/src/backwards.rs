//! Od kraja: koliko je daleko najbliže mesto sa kog se stiže do cilja?
//! Vreme O(n), dodatna memorija O(1).

pub fn can_jump(nums: Vec<i32>) -> bool {
    let last = nums.len() - 1;

    // Koliko dug skok treba sa prvog sledećeg mesta da bi se stiglo do
    // najbližeg dobrog. Na početku je dobro samo poslednje mesto.
    let mut need = 1;

    for &jump in nums[..last].iter().rev() {
        // Ko dobaci, postaje novo najbliže dobro mesto.
        need = if jump >= need { 1 } else { need + 1 };
    }
    // Ako je mesto 0 dobro, posle njega bi trebao skok dužine 1.
    need == 1
}
