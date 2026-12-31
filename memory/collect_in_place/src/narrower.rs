pub fn run(nums: &[u32]) -> String {
    // Cena i količina, uvek po tri komada.
    let v: Vec<[u32; 2]> = nums.iter().map(|x| [*x, 3]).collect();
    let before = v.as_ptr().addr();
    // Iz svakog para od 8 bajtova ostaje jedan broj od 4.
    let out: Vec<u32> = v.into_iter().map(|[p, q]| p * q).collect();
    let same = out.as_ptr().addr() == before;
    format!("{} {same}", out.capacity())
}
