use std::mem::size_of_val;

/// Osam prava jednog korisnika, svako u svom polju.
#[derive(Clone, Copy, Default)]
pub struct Rights {
    pub read: bool,
    pub write: bool,
    pub delete: bool,
    pub share: bool,
    pub print: bool,
    pub export: bool,
    pub invite: bool,
    pub admin: bool,
}

pub fn run(n: usize) -> String {
    let mut one = Rights {
        read: true,
        ..Rights::default()
    };
    // Upis jednog bajta; ostalih sedam se ne dira.
    one.write = true;
    // Polje ima svoju adresu, pa može da se pozajmi.
    let view = &mut one.share;
    *view = true;
    let all = vec![one; n];
    let size = size_of_val(&all[..]);
    format!("{size}")
}
