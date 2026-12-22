pub fn run(n: u64) -> u64 {
    let some = Some(n);
    // SAFETY: nema je; ovo je primer onoga što ne sme da prođe.
    unsafe { std::mem::transmute::<Option<u64>, u64>(some) }
}
