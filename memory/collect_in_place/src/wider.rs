pub fn run(nums: &[u32]) -> String {
    let v = nums.to_vec();
    let before = v.as_ptr().addr();
    // u64 ima 8 bajtova, duplo više od onoga što se čita.
    let out: Vec<u64> = v.into_iter().map(|x| u64::from(x) * 10).collect();
    let same = out.as_ptr().addr() == before;
    format!("{} {same}", out.capacity())
}
