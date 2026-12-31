// Boja: tri bajta, ali svaka počinje na adresi deljivoj sa 16.
#[repr(align(16))]
#[derive(Clone, Copy)]
pub struct Wide(pub [u8; 3]);

pub fn run(n: usize) -> String {
    let plain = vec![[7_u8; 3]; n];
    let wide = vec![Wide([7; 3]); n];
    let small = size_of_val(&plain[..]);
    let large = size_of_val(&wide[..]);
    format!("{small} {large}")
}
