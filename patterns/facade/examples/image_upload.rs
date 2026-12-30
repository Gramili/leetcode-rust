//! Otpremanje slike: fasada pokriva čest slučaj, a podsistemi ostaju
//! dostupni za redak.

struct Image {
    width: u32,
    height: u32,
}

/// Podsistem: menja veličinu.
mod resize {
    use super::Image;
    pub fn fit(image: &Image, side: u32) -> Image {
        let longest = image.width.max(image.height);
        // Mala slika se ne povećava.
        if longest <= side {
            return Image { ..*image };
        }
        Image {
            width: image.width * side / longest,
            height: image.height * side / longest,
        }
    }
}

/// Podsistem: sažima, uz zadat kvalitet.
mod encode {
    use super::Image;
    /// Procena veličine u KB, umesto pravog sažimanja.
    pub fn jpeg(image: &Image, quality: u32) -> u32 {
        image.width * image.height * quality / 100 / 4096
    }
}

/// Podsistem: skladište fajlova.
#[derive(Default)]
struct Storage {
    files: Vec<(String, u32)>,
}

impl Storage {
    fn put(&mut self, name: String, size: u32) {
        println!("upisano {name}, {size} KB");
        self.files.push((name, size));
    }
}

/// Facade: jedna razumna podešavanja za sve obične slike.
struct Uploader<'a> {
    storage: &'a mut Storage,
}

impl Uploader<'_> {
    fn upload(&mut self, name: &str, image: &Image) {
        // Dve verzije: za prikaz i za spisak.
        let versions = [("velika", 1600, 80), ("mala", 200, 60)];
        for (label, side, quality) in versions {
            let small = resize::fit(image, side);
            let size = encode::jpeg(&small, quality);
            self.storage.put(format!("{name}-{label}"), size);
        }
    }
}

fn main() {
    let mut storage = Storage::default();
    let photo = Image {
        width: 4000,
        height: 3000,
    };
    // Čest slučaj: jedan poziv, bez ijednog podešavanja.
    Uploader {
        storage: &mut storage,
    }
    .upload("more", &photo);

    // Redak slučaj: slika za štampu, pravo kroz podsisteme.
    let size = encode::jpeg(&photo, 95);
    storage.put("more-stampa".to_string(), size);
    println!("fajlova: {}", storage.files.len());
}
