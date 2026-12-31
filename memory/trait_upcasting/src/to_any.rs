use std::any::Any;

pub trait Device: Any {
    fn hours(&self) -> u64;
}

pub struct Lamp {
    pub watts: u64,
}

impl Device for Lamp {
    fn hours(&self) -> u64 {
        4
    }
}

/// Snaga, ako je unutra baš lampa.
fn lamp_watts(any: &dyn Any) -> Option<u64> {
    let lamp = any.downcast_ref::<Lamp>()?;
    Some(lamp.watts)
}

pub fn run(n: u64) -> String {
    let device: Box<dyn Device> = Box::new(Lamp { watts: n });
    // Pogled na kutiju, pa pogled na ono u njoj.
    let outer: &dyn Any = &device;
    let inner: &dyn Any = &*device;
    format!("{:?} {:?}", lamp_watts(outer), lamp_watts(inner))
}
