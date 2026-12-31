use std::mem::size_of_val;

pub struct Packet<T: ?Sized> {
    pub id: u32,
    // Samo poslednje polje sme da bude bez poznate veličine.
    pub body: T,
}

pub fn run(n: usize) -> usize {
    // Dva niza različite dužine, a posle ovog reda jedan tip.
    let packet: Box<Packet<[u8]>> = if n > 4 {
        Box::new(Packet {
            id: 7,
            body: [1; 8],
        })
    } else {
        Box::new(Packet {
            id: 7,
            body: [1; 3],
        })
    };
    let len = packet.body.len();
    let bytes = size_of_val(&*packet);
    len + bytes
}
