use std::mem::MaybeUninit;

pub fn run(n: usize) -> usize {
    let len = n.min(3);
    // Tri mesta za tekst, i nijedan tekst.
    let mut slots = [const { MaybeUninit::<String>::uninit() }; 3];
    for (i, slot) in slots[..len].iter_mut().enumerate() {
        slot.write("ab".repeat(i + 1));
    }
    let mut total = 0;
    for slot in &slots[..len] {
        // SAFETY: prvih len mesta je upisano u petlji iznad.
        total += unsafe { slot.assume_init_ref() }.len();
    }
    for slot in &mut slots[..len] {
        // SAFETY: isto; posle ovoga ih više niko ne čita.
        unsafe { slot.assume_init_drop() };
    }
    total
}
