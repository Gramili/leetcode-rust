//! Broj ostaje ako se razlikuje od onog koji je u ulazu bio dva mesta
//! pre njega. Vreme O(n), dodatna memorija O(1). Izabrano rešenje.

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    // Niz je sortiran, pa su tri uzastopna broja jednaka čim su jednaki
    // prvi i treći. Dok takva trojka ne naiđe, ništa ne treba menjati.
    let Some(first) = nums.windows(3).position(|w| w[0] == w[2]) else {
        return nums.len() as i32;
    };

    // Treći iz te trojke je prvi višak, i njegovo mesto se prvo puni.
    let mut write = first + 2;

    // Poslednja dva pročitana broja. Pamte se sa strane, jer njihova
    // mesta u nizu možda budu prebrisana pre nego što zatrebaju.
    let (mut two_back, mut one_back) = (nums[first], nums[first + 1]);

    for read in first + 2..nums.len() {
        let value = nums[read];

        // Upiši uvek, i bez pitanja. Mesto write je već pročitano,
        // pa se ništa ne gubi.
        nums[write] = value;

        // Upis važi ako ovo nije treći jednak broj: true je 1, a false
        // je 0. Kad ne važi, sledeći upis ide preko njega.
        write += usize::from(value != two_back);

        // Prozor od dva broja se pomera za jedno mesto.
        (two_back, one_back) = (one_back, value);
    }

    write as i32
}
