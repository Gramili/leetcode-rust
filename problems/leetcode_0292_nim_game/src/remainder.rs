//! Ostatak: gubi se samo kad je broj kamenčića deljiv sa 4.

/// Protivnikov potez se uvek može dopuniti do četiri.
pub fn can_win_nim(n: i32) -> bool {
    // ostatak je ujedno i pravi potez: toliko kamenčića treba uzeti
    n % 4 != 0
}
