pub struct Floor {
    pub w: u64,
    pub h: u64,
}

pub struct Room {
    pub w: u64,
    pub h: u64,
    pub d: u64,
}

pub fn run(n: u64) -> u64 {
    let area = area(Floor { w: n, h: 3 });
    let space = space(Room { w: n, h: 3, d: 2 });
    space - area
}

#[inline(never)]
pub fn area(floor: Floor) -> u64 {
    floor.w * floor.h
}

// Jedno polje više, i stiže adresa umesto polja.
#[inline(never)]
pub fn space(room: Room) -> u64 {
    room.w * room.h * room.d
}
