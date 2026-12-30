//! Daljinski i uređaji: dva daljinska drže isti uređaj, a svaki je sa
//! svoje strane mosta.
use std::cell::RefCell;
use std::rc::Rc;

/// Implementor: najmanje što svaki uređaj ume.
trait Device {
    fn volume(&self) -> u32;
    /// Uređaj sam čuva svoju granicu.
    fn set_volume(&mut self, volume: u32);
}

struct Radio {
    volume: u32,
}

struct Tv {
    volume: u32,
}

impl Device for Radio {
    fn volume(&self) -> u32 {
        self.volume
    }
    fn set_volume(&mut self, volume: u32) {
        self.volume = volume.min(10); // radio ide do 10
    }
}

impl Device for Tv {
    fn volume(&self) -> u32 {
        self.volume
    }
    fn set_volume(&mut self, volume: u32) {
        self.volume = volume.min(100); // televizor ide do 100
    }
}

type Shared = Rc<RefCell<dyn Device>>;

/// Abstraction: običan daljinski, samo pojačava.
struct Remote {
    device: Shared,
}

impl Remote {
    fn louder(&self) {
        let mut device = self.device.borrow_mut();
        let next = device.volume() + 4;
        device.set_volume(next);
    }
}

/// RefinedAbstraction: ume i da utiša, i pamti prethodnu jačinu.
struct MuteRemote {
    device: Shared,
    before: Option<u32>,
}

impl MuteRemote {
    fn toggle_mute(&mut self) {
        let mut device = self.device.borrow_mut();
        match self.before.take() {
            Some(volume) => device.set_volume(volume),
            None => {
                self.before = Some(device.volume());
                device.set_volume(0);
            }
        }
    }
}

fn main() {
    let radio: Shared = Rc::new(RefCell::new(Radio { volume: 8 }));
    let plain = Remote {
        device: Rc::clone(&radio),
    };
    let mut smart = MuteRemote {
        device: Rc::clone(&radio),
        before: None,
    };
    plain.louder();
    println!("radio pojačan: {}", radio.borrow().volume());
    smart.toggle_mute(); // utišaj
    println!("radio utišan: {}", radio.borrow().volume());
    smart.toggle_mute(); // vrati
    println!("radio vraćen: {}", radio.borrow().volume());

    // Isti daljinski, drugi uređaj: nijedan red u Remote se ne menja.
    let tv: Shared = Rc::new(RefCell::new(Tv { volume: 8 }));
    Remote {
        device: Rc::clone(&tv),
    }
    .louder();
    println!("tv pojačan: {}", tv.borrow().volume());
}
