use std::mem::MaybeUninit;

pub fn run(n: i32) -> i32 {
    let mut slot = MaybeUninit::<i32>::uninit();
    let written = n > 5;
    if written {
        slot.write(n * 10);
    }
    let total = if written {
        // SAFETY: written je true samo ako je upis iznad obavljen.
        unsafe { slot.assume_init() }
    } else {
        0
    };
    total + 1
}
