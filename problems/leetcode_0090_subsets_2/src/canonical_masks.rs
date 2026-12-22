//! Od svih izbora mesta zadrži samo jedan za svaki podskup.
//! Vreme O(2ⁿ + n · K), dodatna memorija O(1).

pub fn subsets_with_dup(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Posle uređenja jednaki brojevi stoje jedan do drugog.
    nums.sort_unstable();

    // Bit i je 1 ako je broj na mestu i jednak onom ispred sebe.
    let mut same = 0_u32;
    for i in 1..nums.len() {
        same |= u32::from(nums[i] == nums[i - 1]) << i;
    }

    (0_u32..1 << nums.len())
        // Pravilo: od jednakih se uzimaju uvek prvi. Uzet broj čiji je
        // jednak prethodnik preskočen kvari pravilo, i maska otpada.
        // Pomeranje ulevo dovede bit prethodnika na naše mesto.
        .filter(|mask| mask & same & !(mask << 1) == 0)
        .map(|mask| {
            let mut subset = Vec::with_capacity(mask.count_ones() as usize);
            let mut rest = mask;
            while rest != 0 {
                subset.push(nums[rest.trailing_zeros() as usize]);
                rest &= rest - 1;
            }
            subset
        })
        .collect()
}
