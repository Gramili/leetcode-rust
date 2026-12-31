#[repr(C)]
pub struct Packet<T: ?Sized> {
    pub body: T,
    // Iza polja čija se dužina ne zna unapred.
    pub id: u32,
}

pub fn run(n: usize) -> u32 {
    let short = [1_u8; 3];
    let long = [1_u8; 8];
    if n > 4 {
        id_of(&Packet { body: long, id: 7 })
    } else {
        id_of(&Packet { body: short, id: 7 })
    }
}

fn id_of<T: ?Sized>(packet: &Packet<T>) -> u32 {
    packet.id
}
