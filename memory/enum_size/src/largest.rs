use std::mem::size_of_val;

pub enum Msg {
    Stop,
    Step(u8),
    Big([u64; 2]),
}

pub fn run(n: u64) -> usize {
    // I Stop, koji ne nosi ništa, dobija mesto kao Big.
    let three = [Msg::Stop, Msg::Step(n as u8), Msg::Big([n, n])];
    size_of_val(&three)
}
