// Poruka: jedan bajt za vrstu, pa broj od četiri bajta.
#[repr(align(8))]
struct Msg([u8; 8]);

pub fn run(n: u32) -> u32 {
    let mut msg = Msg([0; 8]);
    msg.0[0] = 9;
    msg.0[1..5].copy_from_slice(&n.to_le_bytes());
    let start = msg.0[1..].as_ptr();
    let place = start.cast::<u32>();
    // POGREŠNO, namerno: adresa mora da bude deljiva sa 4.
    unsafe { *place }
}
