// Vrednost je ili broj ili tekst, na istom mestu.
pub union Value {
    pub num: u64,
    pub text: String,
}

pub fn run(n: u64) -> u64 {
    let value = Value { num: n };
    // SAFETY: upisan je baš broj.
    unsafe { value.num }
}
