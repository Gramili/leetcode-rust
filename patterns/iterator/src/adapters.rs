pub struct Song {
    pub name: &'static str,
    pub minutes: u32,
}

/// Ceo iterator je jedan red: diskovi se spoje u jedan niz pesama.
pub fn songs(disks: &[Vec<Song>]) -> impl Iterator<Item = &Song> {
    disks.iter().flatten()
}

/// Prvi klijent: zbir.
pub fn total(disks: &[Vec<Song>]) -> u32 {
    songs(disks).map(|song| song.minutes).sum()
}

/// Drugi klijent: svaki zahtev je jedan red.
pub fn pick(disks: &[Vec<Song>], min: u32, n: usize) -> Vec<&str> {
    songs(disks)
        .filter(|song| song.minutes > min)
        .map(|song| song.name)
        // Posle `n` pesama ne traži više ništa od onih iznad.
        .take(n)
        // Do ovde je samo opisano šta treba. Tek `collect` pokreće.
        .collect()
}
