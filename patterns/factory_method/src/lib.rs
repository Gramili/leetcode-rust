//! Factory Method (GoF, Creational): slanje iste poruke mejlom, SMS-om ili
//! Viberom. Isti primer sa granom po kanalu na više mesta, sa metodom koju
//! svaki kanal piše za sebe, i sa zatvorenim `enum`-om.

pub mod factory_method;
pub mod kind;
pub mod scattered;

#[cfg(test)]
mod tests {
    use super::factory_method::*;
    use super::{kind, scattered};

    fn by_channel(name: &str, length: u32, people: u32) -> u32 {
        channel_for(name).unwrap().send_all(length, people)
    }

    fn by_kind(name: &str, length: u32, people: u32) -> u32 {
        kind::send_all(kind::Kind::parse(name).unwrap(), length, people)
    }

    /// Primer sa stranice: Viber se deli kao SMS, pa se naplati dvaput.
    #[test]
    fn page_example() {
        assert_eq!(by_channel("viber", 200, 4), 12);
        assert_eq!(by_kind("viber", 200, 4), 12);
        assert_eq!(scattered::send_all("viber", 200, 4), 24);
        assert_eq!(scattered::receipt("viber", 200, 4), "Viber: 24 din");
    }

    /// Za kratku poruku se greška ne vidi.
    #[test]
    fn short_message_hides_the_mistake() {
        assert_eq!(scattered::send_all("viber", 160, 4), 12);
        assert_eq!(scattered::send_all("viber", 161, 4), 24);
    }

    #[test]
    fn unknown_channel_and_no_people() {
        assert!(channel_for("golub").is_none());
        assert!(kind::Kind::parse("golub").is_none());
        assert_eq!(by_channel("sms", 200, 0), 0);
    }

    /// Kanali i `enum` se slažu svuda; rasute grane samo za stare kanale.
    #[test]
    fn solutions_agree() {
        for length in 1..2100 {
            for name in ["email", "sms", "viber"] {
                let want = by_kind(name, length, 3);
                assert_eq!(by_channel(name, length, 3), want);
                if name != "viber" {
                    assert_eq!(scattered::send_all(name, length, 3), want);
                }
            }
        }
    }

    /// Nov kanal ne traži izmenu posla `send_all` ni starih kanala.
    #[test]
    fn foreign_channel() {
        struct Letter;
        impl Message for Letter {
            fn parts(&self) -> u32 {
                1
            }
            fn price(&self) -> u32 {
                60
            }
        }
        struct Post;
        impl Channel for Post {
            fn message(&self, _length: u32) -> Box<dyn Message> {
                Box::new(Letter)
            }
        }
        assert_eq!(Post.send_all(5000, 2), 120);
    }

    /// Primer iz standardne biblioteke: `HashMap` traži nov `Hasher` od
    /// `BuildHasher`-a pri svakom računanju ključa.
    #[test]
    fn hash_map_calls_a_factory_method() {
        use std::cell::Cell;
        use std::collections::HashMap;
        use std::hash::{BuildHasher, DefaultHasher};
        struct Counting(Cell<u32>);
        impl BuildHasher for &Counting {
            type Hasher = DefaultHasher;
            fn build_hasher(&self) -> DefaultHasher {
                self.0.set(self.0.get() + 1);
                DefaultHasher::new()
            }
        }
        let counting = Counting(Cell::new(0));
        let mut map = HashMap::with_capacity_and_hasher(16, &counting);
        map.insert("a", 1);
        map.insert("b", 2);
        assert_eq!(map.get("a"), Some(&1));
        assert_eq!(counting.0.get(), 3);
    }
}
