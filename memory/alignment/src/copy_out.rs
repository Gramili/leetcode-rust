// Ista poruka: jedan bajt za vrstu, pa broj od četiri bajta.
#[repr(align(8))]
struct Msg([u8; 8]);

pub fn run(n: u32) -> String {
    let mut msg = Msg([0; 8]);
    msg.0[0] = 9;
    msg.0[1..5].copy_from_slice(&n.to_le_bytes());
    // Bajtovi smeju bilo gde, pa se prvo prepišu kao bajtovi.
    let four = [msg.0[1], msg.0[2], msg.0[3], msg.0[4]];
    let safe = u32::from_le_bytes(four);
    let place = msg.0[1..].as_ptr().cast::<u32>();
    // SAFETY: bajtovi 1 do 4 su unutar msg i upisani su, a ova
    // funkcija ne traži poravnatu adresu.
    let raw = unsafe { place.read_unaligned() };
    format!("{safe} {}", u32::from_le(raw))
}
