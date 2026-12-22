use std::mem::size_of_val;

// repr(C): polja ostaju ovim redom, pa se mesta mogu izračunati.
#[repr(C)]
pub struct Tagged<T> {
    pub on: bool,
    pub value: T,
}

fn value_of<T: Copy>(t: &Tagged<T>) -> T {
    t.value
}

pub fn run(n: u64) -> u64 {
    let small = Tagged {
        on: true,
        value: n as u8,
    };
    let large = Tagged { on: true, value: n };
    // Isti red u funkciji, a čita se sa dva različita mesta.
    let sum = u64::from(value_of(&small)) + value_of(&large);
    sum + (size_of_val(&small) + size_of_val(&large)) as u64
}
