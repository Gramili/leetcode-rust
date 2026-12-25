/// Dozvola po kupcu: najviše toliko zahteva u jednom prozoru.
pub const LIMIT: u32 = 5;
/// Dužina prozora u sekundama.
pub const WINDOW: u32 = 10;

/// Prozori stoje na mestu: od 0 do 9, od 10 do 19, i tako dalje.
#[derive(Default)]
pub struct Limiter {
    window: u32,
    count: u32,
}

impl Limiter {
    /// Sme li zahtev koji je stigao u sekundi `now`?
    pub fn allow(&mut self, now: u32) -> bool {
        let window = now / WINDOW;
        // Novi prozor ne zna ništa o prethodnom.
        if window != self.window {
            self.window = window;
            self.count = 0;
        }
        if self.count == LIMIT {
            return false;
        }
        self.count += 1;
        true
    }
}
