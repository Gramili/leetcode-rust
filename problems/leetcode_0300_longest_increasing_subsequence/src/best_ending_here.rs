//! Tabela po poslednjem članu: najduži rastući podniz koji se završava baš tu.

/// Za svako mesto pregleda sve ranije manje brojeve.
pub fn length_of_lis(nums: Vec<i32>) -> i32 {
    let mut lengths: Vec<i32> = Vec::with_capacity(nums.len());
    for (i, &x) in nums.iter().enumerate() {
        let earlier = nums[..i].iter().zip(&lengths);
        // najduži na koji x sme da se nastavi; nula ako takvog nema
        let before = earlier.fold(0, |best, (&y, &length)| {
            // vrednost umesto grananja: prevodilac tada uzima po četiri
            best.max(if y < x { length } else { 0 })
        });
        lengths.push(before + 1);
    }
    // najduži se ne mora završiti na kraju niza
    lengths.into_iter().max().unwrap_or(0)
}
