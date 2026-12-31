use std::mem::MaybeUninit;

pub fn run(n: usize) -> usize {
    let mut slot = MaybeUninit::<String>::uninit();
    slot.write("a".repeat(n));
    // Ne zna da li tu već nešto stoji, pa staro ne oslobađa.
    slot.write("b".repeat(n));
    // SAFETY: mesto je upisano, i to dvaput.
    let text = unsafe { slot.assume_init() };
    text.len()
}
