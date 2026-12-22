//! Tri granice: upiši 2, pa preko toga 1, pa 0, svaku iza svoje granice.
//! Vreme O(n), dodatna memorija O(1).

pub fn sort_colors(nums: &mut Vec<i32>) {
    // Koliko je dosad nula, i koliko brojeva manjih od 2. To su ujedno i
    // mesta prve jedinice i prve dvojke.
    let (mut ones, mut twos) = (0, 0);

    for i in 0..nums.len() {
        let color = nums[i];
        // Uređeni deo raste za jedno mesto, i tu za početak staje dvojka.
        nums[i] = 2;
        // Manja boja pomera dvojke za mesto udesno: prva od njih postaje
        // jedinica. Inače se na isto mesto opet upiše dvojka.
        nums[twos] = if color < 2 { 1 } else { 2 };
        twos += usize::from(color < 2);
        // Nula na isti način pomera i jedinice.
        nums[ones] = if color < 1 { 0 } else { nums[ones] };
        ones += usize::from(color < 1);
    }
}
