//! Multi-key ordering: prijave kvara po hitnosti, pa po danu, pa po nazivu.
//! Izveden `Ord` u kome je polje premešteno, torka kao ključ i `then_with`.
//!
//! Ključ za `sort_by_key` ne može da pozajmi naziv iz člana niza. Greška
//! nema svoj kod, a poruka je „lifetime may not live long enough“:
//!
//! ```compile_fail
//! struct Ticket { name: String, day: u8 }
//! fn order(tickets: &mut [Ticket]) {
//!     tickets.sort_by_key(|t| (t.day, &t.name));
//! }
//! ```
//!
//! Sa kopijom naziva isti red prolazi:
//!
//! ```
//! struct Ticket { name: String, day: u8 }
//! fn order(tickets: &mut [Ticket]) {
//!     tickets.sort_by_key(|t| (t.day, t.name.clone()));
//! }
//! ```
//!
//! Pravilo kao funkcija ne daje tipu `Ord`, pa ga `BTreeSet` ne prima:
//!
//! ```compile_fail,E0277
//! use pat_multi_key_order::chained::Ticket;
//! let one = Ticket { name: "disk".into(), priority: 3, day: 7 };
//! let all = std::collections::BTreeSet::from([one]);
//! ```
//!
//! Decimalno polje obara izvođenje:
//!
//! ```compile_fail,E0277
//! #[derive(PartialEq, PartialOrd, Eq, Ord)]
//! struct Offer { price: f64 }
//! ```

pub mod chained;
pub mod derived;
pub mod tuple;

#[cfg(test)]
mod tests {
    use super::{chained, derived, tuple};
    use std::cell::{Cell, RefCell};
    use std::cmp::{Ordering, Reverse};
    use std::collections::{BTreeSet, BinaryHeap};

    type Row = (u8, u8, &'static str);

    const PAGE: [Row; 4] = [
        (3, 7, "server"),
        (1, 2, "boja"),
        (3, 4, "mreza"),
        (3, 7, "disk"),
    ];

    fn plain(rows: &[Row]) -> Vec<chained::Ticket> {
        rows.iter()
            .map(|&(priority, day, name)| chained::Ticket {
                name: name.into(),
                priority,
                day,
            })
            .collect()
    }

    fn by_chain(rows: &[Row]) -> Vec<(u8, u8, String)> {
        let mut all = plain(rows);
        chained::order(&mut all);
        all.into_iter()
            .map(|t| (t.priority, t.day, t.name))
            .collect()
    }

    fn by_tuple(rows: &[Row]) -> Vec<(u8, u8, String)> {
        let mut all: Vec<_> = rows
            .iter()
            .map(|&(priority, day, name)| tuple::Ticket {
                name: name.into(),
                priority,
                day,
            })
            .collect();
        tuple::order(&mut all);
        all.into_iter()
            .map(|t| (t.priority, t.day, t.name))
            .collect()
    }

    fn by_derive(rows: &[Row]) -> Vec<(u8, u8, String)> {
        let mut all: Vec<_> = rows
            .iter()
            .map(|&(priority, day, name)| derived::Ticket {
                name: name.into(),
                priority: Reverse(priority),
                day,
            })
            .collect();
        derived::order(&mut all);
        all.into_iter()
            .map(|t| (t.priority.0, t.day, t.name))
            .collect()
    }

    fn names(rows: &[(u8, u8, String)]) -> Vec<&str> {
        rows.iter().map(|r| r.2.as_str()).collect()
    }

    fn random_rows(seed: &mut u64, len: usize) -> Vec<Row> {
        let mut next = |n: u64| {
            *seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1);
            (*seed >> 33) % n
        };
        let some = ["boja", "disk", "lift", "mreza", "server"];
        (0..len)
            .map(|_| (next(5) as u8 + 1, next(6) as u8 + 1, some[next(5) as usize]))
            .collect()
    }

    #[test]
    fn page_example() {
        let want = ["mreza", "disk", "server", "boja"];
        assert_eq!(names(&by_chain(&PAGE)), want);
        assert_eq!(names(&by_tuple(&PAGE)), want);
        // Naziv je prvo polje, pa najmanje hitna prijava izbije na vrh.
        let moved = ["boja", "disk", "mreza", "server"];
        assert_eq!(names(&by_derive(&PAGE)), moved);
    }

    /// Isti tip, samo sa poljima u starom redu, ređa ispravno.
    #[test]
    fn the_only_difference_is_the_place_of_a_field() {
        #[derive(PartialEq, Eq, PartialOrd, Ord)]
        struct Before {
            priority: Reverse<u8>,
            day: u8,
            name: String,
        }
        let mut seed = 5;
        for len in 0..40 {
            let rows = random_rows(&mut seed, len);
            let mut all: Vec<_> = rows
                .iter()
                .map(|&(p, day, name)| Before {
                    priority: Reverse(p),
                    day,
                    name: name.into(),
                })
                .collect();
            all.sort();
            let got: Vec<_> = all
                .into_iter()
                .map(|t| (t.priority.0, t.day, t.name))
                .collect();
            assert_eq!(got, by_chain(&rows));
        }
    }

    #[test]
    fn tuple_and_chain_agree() {
        let mut seed = 1;
        for len in 0..80 {
            let rows = random_rows(&mut seed, len);
            assert_eq!(by_tuple(&rows), by_chain(&rows));
        }
    }

    /// Redosled poređenja na slici je onaj koji `sort_by` zaista pravi za
    /// kratke nizove (rustc 1.91; nije propisan).
    #[test]
    fn pairs_on_the_picture() {
        let seen = RefCell::new(Vec::new());
        plain(&PAGE).sort_by(|a, b| {
            seen.borrow_mut().push((a.name.clone(), b.name.clone()));
            chained::by_urgency(a, b)
        });
        let seen = seen.into_inner();
        let seen: Vec<_> = seen.iter().map(|(a, b)| (&a[..], &b[..])).collect();
        let want = [
            ("boja", "server"),
            ("mreza", "boja"),
            ("mreza", "server"),
            ("disk", "boja"),
            ("disk", "server"),
            ("disk", "mreza"),
        ];
        assert_eq!(seen, want);
    }

    /// `sort_by_key` pravi po dva ključa za svako poređenje, a
    /// `sort_by_cached_key` po jedan za svaki član.
    #[test]
    fn how_many_keys_are_built() {
        let built = Cell::new(0);
        let key = |t: &chained::Ticket| {
            built.set(built.get() + 1);
            (Reverse(t.priority), t.day, t.name.clone())
        };
        plain(&PAGE).sort_by_key(key);
        assert_eq!(built.replace(0), 12);

        let rows = random_rows(&mut 3, 1000);
        plain(&rows).sort_by_key(key);
        assert!(built.replace(0) > 10_000);
        plain(&rows).sort_by_cached_key(key);
        assert_eq!(built.get(), 1000);
    }

    /// Kad prvi ključ odluči, zatvorenje iza njega se ne zove.
    #[test]
    fn then_with_is_lazy() {
        let first = Ordering::Less.then_with(|| unreachable!());
        assert_eq!(first, Ordering::Less);
        assert_eq!(
            Ordering::Equal.then_with(|| Ordering::Greater),
            Ordering::Greater
        );
    }

    /// Slika „Rešenje“: šta obrće `reverse` zavisi od mesta u lancu.
    #[test]
    fn place_of_reverse() {
        let sorted = |rule: fn(&Row, &Row) -> Ordering| {
            let mut all = [(5, 9, "lift"), (5, 2, "disk"), (1, 4, "boja")];
            all.sort_by(rule);
            all.map(|r| r.2)
        };
        let none = sorted(|a, b| a.0.cmp(&b.0).then(a.1.cmp(&b.1)));
        assert_eq!(none, ["boja", "disk", "lift"]);
        let last = sorted(|a, b| a.0.cmp(&b.0).then(a.1.cmp(&b.1)).reverse());
        assert_eq!(last, ["lift", "disk", "boja"]);
        let first = sorted(|a, b| a.0.cmp(&b.0).reverse().then(a.1.cmp(&b.1)));
        assert_eq!(first, ["disk", "lift", "boja"]);
        let swapped = sorted(|a, b| b.0.cmp(&a.0).then(a.1.cmp(&b.1)));
        assert_eq!(swapped, first);
    }

    /// Pravilo iz `chained` preneto na tip, za skup i gomilu.
    #[derive(PartialEq, Eq)]
    struct ByUrgency(chained::Ticket);

    impl Ord for ByUrgency {
        fn cmp(&self, other: &Self) -> Ordering {
            chained::by_urgency(&self.0, &other.0)
        }
    }

    impl PartialOrd for ByUrgency {
        fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
            Some(self.cmp(other))
        }
    }

    #[test]
    fn the_rule_moves_to_a_type() {
        let set: BTreeSet<_> = plain(&PAGE).into_iter().map(ByUrgency).collect();
        let got: Vec<_> = set.iter().map(|t| t.0.name.as_str()).collect();
        assert_eq!(got, ["mreza", "disk", "server", "boja"]);
        // Gomila daje najveći, a prva po pravilu je najmanja.
        let all = plain(&PAGE).into_iter().map(|t| Reverse(ByUrgency(t)));
        let mut heap: BinaryHeap<_> = all.collect();
        assert_eq!(heap.pop().unwrap().0.0.name, "mreza");
    }

    /// Slika „Struktura“: pravilo bez poslednjeg ključa sortira obe
    /// prijave, ali skup drugu odbaci.
    #[test]
    fn set_drops_what_the_rule_calls_equal() {
        #[derive(Debug)]
        struct Short(u8, u8, &'static str);
        impl Ord for Short {
            fn cmp(&self, other: &Self) -> Ordering {
                other.0.cmp(&self.0).then(self.1.cmp(&other.1))
            }
        }
        impl PartialOrd for Short {
            fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
                Some(self.cmp(other))
            }
        }
        impl PartialEq for Short {
            fn eq(&self, other: &Self) -> bool {
                self.cmp(other).is_eq()
            }
        }
        impl Eq for Short {}

        let mut all = [Short(3, 7, "server"), Short(3, 7, "disk")];
        all.sort();
        assert_eq!(all.map(|t| t.2), ["server", "disk"]);

        let mut set = BTreeSet::new();
        assert!(set.insert(Short(3, 7, "server")));
        assert!(!set.insert(Short(3, 7, "disk")));
        assert_eq!(set.len(), 1);
        assert_eq!(set.first().unwrap().2, "server");
    }

    /// Kod izvedenog poretka enum se ređa po redu varijanti.
    #[test]
    fn enum_variants_follow_the_source() {
        #[derive(PartialEq, Eq, PartialOrd, Ord, Debug)]
        enum Level {
            Low,
            Normal,
            High,
        }
        let mut all = [Level::High, Level::Low, Level::Normal];
        all.sort();
        assert_eq!(all, [Level::Low, Level::Normal, Level::High]);
    }

    /// Primer iz standardne biblioteke: adresa, pa port.
    #[test]
    fn socket_address_is_a_two_key_order() {
        use std::net::{Ipv4Addr, SocketAddrV4};
        let at = |last, port| SocketAddrV4::new(Ipv4Addr::new(10, 0, 0, last), port);
        let mut all = [at(2, 80), at(1, 443), at(1, 80)];
        all.sort();
        assert_eq!(all, [at(1, 80), at(1, 443), at(2, 80)]);
    }

    #[test]
    fn short_inputs() {
        assert!(by_chain(&[]).is_empty());
        assert_eq!(by_chain(&PAGE[..1]), by_tuple(&PAGE[..1]));
    }
}
