//! Prebroj vrednosti u repu, pa ga iz brojača ispiši ponovo, rastuće.
//! Vreme O(n), dodatna memorija O(1): tabela uvek ima 101 polje.

pub fn next_permutation(nums: &mut Vec<i32>) {
    // Vrednosti su od 0 do 100. Za svaku se broji koliko je ima u repu.
    let mut count = [0; 101];
    let mut largest = 0;
    // Odavde se niz ispisuje ponovo. Nula znači: ceo niz.
    let mut from = 0;

    for i in (0..nums.len()).rev() {
        let value = nums[i] as usize;
        count[value] += 1;

        // Iza ovog mesta nema većeg broja, pa ono ne može da poraste.
        if value >= largest {
            largest = value;
            continue;
        }

        // Ovde može. Uzmi prvu veću vrednost koja postoji u repu.
        let mut next = value + 1;
        while count[next] == 0 {
            next += 1;
        }
        nums[i] = next as i32;
        count[next] -= 1;
        from = i + 1;
        break;
    }

    // Sve što je prebrojano vraća se od najmanjeg ka najvećem.
    for (value, &times) in count.iter().enumerate() {
        nums[from..from + times].fill(value as i32);
        from += times;
    }
}
