use std::mem::transmute;

#[derive(Debug, Clone, Copy)]
#[repr(u8)]
pub enum Level {
    Low = 0,
    Mid = 1,
    High = 2,
}

pub fn run(n: u8) -> String {
    let byte = n;
    // POGREŠNO, namerno: varijante sa brojem 3 i više nema.
    let level = unsafe { transmute::<u8, Level>(byte) };
    format!("{level:?}")
}
