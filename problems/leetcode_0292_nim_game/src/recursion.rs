//! Rekurzija po definiciji: potez je dobar ako protivnik posle njega gubi.

/// Isprobava 1, 2 i 3 kamenčića, i staje na prvom dobrom potezu.
pub fn can_win_nim(n: i32) -> bool {
    /// Da li pobeđuje onaj ko je na potezu, ma koji igrač to bio?
    fn wins(n: i32) -> bool {
        // za 0 kamenčića nema poteza, any vraća false, i to je tačno: poraz
        (1..=n.min(3)).any(|taken| !wins(n - taken))
    }
    wins(n)
}
