pub struct Song {
    pub name: &'static str,
    pub minutes: u32,
}

/// Aggregate: kolekcija. Kako čuva pesme, zna samo ona.
pub struct Album {
    disks: Vec<Vec<Song>>,
}

impl Album {
    pub fn new(disks: Vec<Vec<Song>>) -> Album {
        Album { disks }
    }

    /// Svaki poziv daje nov obilazak, od prve pesme.
    pub fn iter(&self) -> Songs<'_> {
        Songs {
            disks: &self.disks,
            disk: 0,
            track: 0,
        }
    }
}

/// ConcreteIterator: pamti dokle se stiglo u jednom obilasku.
pub struct Songs<'a> {
    disks: &'a [Vec<Song>],
    disk: usize,
    track: usize,
}

/// Iterator: trait iz standardne biblioteke, jedna obavezna metoda.
impl<'a> Iterator for Songs<'a> {
    type Item = &'a Song;

    fn next(&mut self) -> Option<&'a Song> {
        // Petlja, a ne `if`: praznih diskova može biti više zaredom.
        while let Some(disk) = self.disks.get(self.disk) {
            if let Some(song) = disk.get(self.track) {
                self.track += 1;
                return Some(song);
            }
            // Ovaj disk je potrošen, ili je od početka prazan.
            self.disk += 1;
            self.track = 0;
        }
        None
    }
}

/// Prvi klijent: običan `for`, bez ijednog indeksa.
pub fn total(album: &Album) -> u32 {
    let mut sum = 0;
    for song in album.iter() {
        sum += song.minutes;
    }
    sum
}

/// Drugi klijent: sam traži sledeću pesmu i staje kad mu je dosta.
pub fn pick(album: &Album, min: u32, n: usize) -> Vec<&str> {
    let mut songs = album.iter();
    let mut found = Vec::new();
    while found.len() < n {
        let Some(song) = songs.next() else {
            break;
        };
        if song.minutes > min {
            found.push(song.name);
        }
    }
    found
}
