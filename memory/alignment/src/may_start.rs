// Početak je deljiv sa 8, pa mesto u nizu i adresa daju isti ostatak.
#[repr(align(8))]
struct Room([u8; 16]);

/// Koji tipovi smeju da počnu na bajtu n?
pub fn run(n: usize) -> String {
    let room = Room([0; 16]);
    // Samo adresa; ništa se ne čita.
    let place = room.0[n..].as_ptr();
    let byte = place.is_aligned();
    let short = place.cast::<u16>().is_aligned();
    let int = place.cast::<u32>().is_aligned();
    let long = place.cast::<u64>().is_aligned();
    format!("{byte} {short} {int} {long}")
}
