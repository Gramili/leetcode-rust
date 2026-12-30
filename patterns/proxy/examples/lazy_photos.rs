//! Galerija: fotografija se čita sa diska tek kad je neko otvori.
use std::cell::OnceCell;

/// Subject: ono što galeriji treba od slike.
trait Image {
    fn height(&self) -> u32;
    fn bytes(&self) -> usize;
}

/// RealSubject: cela slika u memoriji. Skupo je već samo pravljenje.
struct Photo {
    height: u32,
    data: Vec<u8>,
}

impl Photo {
    fn read(name: &str, height: u32) -> Photo {
        println!("čitam {name}");
        // Umesto diska: 100 bajtova po redu slike.
        let data = vec![0; height as usize * 100];
        Photo { height, data }
    }
}

impl Image for Photo {
    fn height(&self) -> u32 {
        self.height
    }
    fn bytes(&self) -> usize {
        self.data.len()
    }
}

/// Proxy: zna naziv i visinu, a sliku pravi kad mu stvarno zatreba.
struct LazyPhoto {
    name: String,
    height: u32,
    photo: OnceCell<Photo>,
}

impl LazyPhoto {
    fn new(name: &str, height: u32) -> LazyPhoto {
        let photo = OnceCell::new();
        LazyPhoto {
            name: name.to_string(),
            height,
            photo,
        }
    }
}

impl Image for LazyPhoto {
    /// Na ovo odgovara sam, iz podataka koje već ima.
    fn height(&self) -> u32 {
        self.height
    }
    /// Za ovo mu treba original. Drugi put je već tu.
    fn bytes(&self) -> usize {
        let read = || Photo::read(&self.name, self.height);
        self.photo.get_or_init(read).bytes()
    }
}

/// Klijent: raspored strane traži samo visine.
fn page_height(images: &[&dyn Image]) -> u32 {
    images.iter().map(|i| i.height()).sum()
}

fn main() {
    let sea = LazyPhoto::new("more.jpg", 40);
    let city = LazyPhoto::new("grad.jpg", 60);
    // Jedna je već u memoriji; klijentu je svejedno.
    let logo = Photo::read("znak.png", 10);

    println!("visina strane: {}", page_height(&[&sea, &city, &logo]));
    println!("grad: {} bajtova", city.bytes()); // prvi put
    println!("grad opet: {} bajtova", city.bytes());
    println!("more učitano: {}", sea.photo.get().is_some());
}
