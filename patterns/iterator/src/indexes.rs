pub struct Song {
    pub name: &'static str,
    pub minutes: u32,
}

/// Prvi klijent: ukupno trajanje. Ugnežđene petlje, i tačno je.
pub fn total(disks: &[Vec<Song>]) -> u32 {
    let mut sum = 0;
    for disk in disks {
        for song in disk {
            sum += song.minutes;
        }
    }
    sum
}

/// Drugi klijent: prvih `n` pesama dužih od `min`. Mora da stane na
/// pola puta, pa vodi svoja dva indeksa.
pub fn pick(disks: &[Vec<Song>], min: u32, n: usize) -> Vec<&str> {
    let mut found = Vec::new();
    let (mut disk, mut track) = (0, 0);
    while found.len() < n && disk < disks.len() {
        let Some(song) = disks[disk].get(track) else {
            // „Nema pesme, znači da je kraj.“
            break;
        };
        if song.minutes > min {
            found.push(song.name);
        }
        track += 1;
        // Posle poslednje pesme prelazi se na sledeći disk.
        if track == disks[disk].len() {
            disk += 1;
            track = 0;
        }
    }
    found
}
