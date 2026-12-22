//! Rc, cycles and Weak: kad vrednost ima više vlasnika.

pub mod cycle;
pub mod sharing;
pub mod weak;

#[cfg(test)]
mod tests {
    use super::*;
    use std::rc::{Rc, Weak};

    #[test]
    fn page_example() {
        assert_eq!(sharing::run("mapa"), "2 1");
        assert_eq!(cycle::run("a"), "2 2");
        assert_eq!(weak::run("a"), "1 true");
    }

    /// Krug zaista ostaje: `Weak` i posle izlaska nalazi živu vrednost.
    #[test]
    fn the_cycle_leaks() {
        let seen: Weak<cycle::Node>;
        {
            let a = Rc::new(cycle::Node {
                name: "a".into(),
                other: Default::default(),
            });
            *a.other.borrow_mut() = Some(Rc::clone(&a));
            seen = Rc::downgrade(&a);
        }
        let left = seen.upgrade().expect("krug drži sam sebe");
        assert_eq!(left.name, "a");
        // Uredno čišćenje, da test ne ostavi memoriju za sobom.
        left.other.borrow_mut().take();
    }

    /// Dok postoji slaba veza, vrednost je puštena, ali brojači nisu.
    #[test]
    fn weak_keeps_only_the_counters() {
        let a = Rc::new(String::from("mapa"));
        let w = Rc::downgrade(&a);
        assert_eq!((Rc::strong_count(&a), Rc::weak_count(&a)), (1, 1));
        drop(a);
        assert!(w.upgrade().is_none());
    }
}
