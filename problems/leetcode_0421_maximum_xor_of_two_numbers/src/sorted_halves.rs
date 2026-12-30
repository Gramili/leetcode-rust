//! Uređen niz umesto stabla: grana je isečak, a deli je binarna pretraga.

pub fn find_maximum_xor(mut nums: Vec<i32>) -> i32 {
    /// Isečak čiji se brojevi slažu u svim bitovima iznad `bit`: prvo
    /// idu oni koji na tom mestu imaju 0, pa oni koji imaju 1.
    fn halves(part: &[i32], bit: u32) -> (&[i32], &[i32]) {
        part.split_at(part.partition_point(|x| x >> bit & 1 == 0))
    }

    nums.sort_unstable();
    // Najmanji i najveći se razlikuju na najvišem mestu na kom se
    // uopšte neka dva razlikuju. Iznad njega je XOR svakog para nula.
    let differ = nums[0] ^ nums[nums.len() - 1];
    if differ == 0 {
        return 0;
    }
    let top = differ.ilog2();
    let mut answer = 1 << top;
    // Parovi isečaka: svaki broj iz prvog sa svakim iz drugog daje
    // XOR koji u višim bitovima ima baš `answer`.
    let mut pairs = vec![halves(&nums, top)];
    let mut better = Vec::new();
    for bit in (0..top).rev() {
        for &(a, b) in &pairs {
            let (a0, a1) = halves(a, bit);
            let (b0, b1) = halves(b, bit);
            // jedinicu daju samo suprotne polovine
            if !a0.is_empty() && !b1.is_empty() {
                better.push((a0, b1));
            }
            if !a1.is_empty() && !b0.is_empty() {
                better.push((a1, b0));
            }
        }
        // Ako jedinicu ne daje niko, ostaju isti parovi. Ako je daje
        // bar jedan, svi ostali parovi otpadaju zauvek.
        if !better.is_empty() {
            answer |= 1 << bit;
            std::mem::swap(&mut pairs, &mut better);
            better.clear();
        }
    }
    answer
}
