//! Consistent hashing: koji server čuva koji artikal, kad se broj servera
//! menja. Ostatak pri deljenju, krug sa tačkama servera, i najveća ocena.

pub mod modulo;
pub mod rendezvous;
pub mod ring;

#[cfg(test)]
mod tests {
    use super::{modulo, rendezvous, ring};

    const THREE: [&str; 3] = ["A", "B", "C"];
    const FOUR: [&str; 4] = ["A", "B", "C", "D"];

    /// Pravilo po kome se bira server; `Ring` nosi broj tačaka po serveru.
    #[derive(Clone, Copy)]
    enum Rule {
        Rest,
        Ring(u32),
        Score,
    }
    use Rule::{Rest, Ring, Score};

    /// Server za svaki artikal, redom.
    fn place<'a>(rule: Rule, keys: &[u32], servers: &[&'a str]) -> Vec<Option<&'a str>> {
        let keys = keys.iter().copied();
        match rule {
            Rest => keys.map(|k| modulo::owner(k, servers)).collect(),
            Score => keys.map(|k| rendezvous::owner(k, servers)).collect(),
            Ring(copies) => {
                let ring = ring::Ring::new(servers, copies);
                keys.map(|k| ring.owner(k)).collect()
            }
        }
    }

    /// Koliko artikala promeni server.
    fn moved(rule: Rule, keys: &[u32], before: &[&str], after: &[&str]) -> usize {
        let (old, new) = (place(rule, keys, before), place(rule, keys, after));
        old.iter().zip(&new).filter(|(a, b)| a != b).count()
    }

    /// Koliko artikala ima svaki server.
    fn loads(rule: Rule, keys: &[u32], servers: &[&str]) -> Vec<usize> {
        let owners = place(rule, keys, servers);
        let on = |s: &&str| owners.iter().filter(|o| **o == Some(*s)).count();
        servers.iter().map(on).collect()
    }

    fn many() -> Vec<u32> {
        (1..=10_000).collect()
    }

    /// Prva dva primera sa stranice: isti brojevi kao u animaciji.
    #[test]
    fn page_example() {
        let keys: Vec<u32> = (301..=312).collect();
        assert_eq!(moved(Rest, &keys, &THREE, &FOUR), 10);
        assert_eq!(moved(Ring(4), &keys, &THREE, &FOUR), 1);
        assert_eq!(moved(Score, &keys, &THREE, &FOUR), 2);
        assert_eq!(loads(Ring(1), &keys, &THREE), [3, 0, 9]);
        assert_eq!(loads(Ring(4), &keys, &THREE), [4, 3, 5]);
        assert_eq!(loads(Score, &keys, &FOUR), [3, 5, 2, 2]);

        // Isti artikli kad iz A B C D ode B.
        let left = ["A", "C", "D"];
        assert_eq!(moved(Rest, &keys, &FOUR, &left), 10);
        assert_eq!(moved(Ring(4), &keys, &FOUR, &left), 3);
        assert_eq!(moved(Score, &keys, &FOUR, &left), 5);
    }

    /// Brojevi iz teksta: 10 000 artikala, tri pa četiri servera.
    #[test]
    fn ten_thousand_items() {
        let keys = many();
        for (rule, gone, on_three) in [
            (Rest, 7478, [3356, 3252, 3392]),
            (Ring(1), 530, [2513, 1566, 5921]),
            (Ring(4), 1665, [3404, 2478, 4118]),
            (Ring(100), 2518, [3565, 3213, 3222]),
            (Score, 2451, [3309, 3372, 3319]),
        ] {
            assert_eq!(moved(rule, &keys, &THREE, &FOUR), gone);
            assert_eq!(loads(rule, &keys, &THREE), on_three);
        }
    }

    /// Figura u „Dublje“: ko preuzme artikle servera B kad on otkaže.
    #[test]
    fn who_inherits_from_a_failed_server() {
        let (keys, left) = (many(), ["A", "C"]);
        assert_eq!(loads(Ring(1), &keys, &left), [4079, 5921]);
        assert_eq!(loads(Ring(100), &keys, &left), [5021, 4979]);
        assert_eq!(loads(Score, &keys, &left), [4918, 5082]);
    }

    /// Seli se samo ono što mora: na nov server, a u obrnutom smeru sa
    /// onog koji odlazi. Kod ostatka artikal ode i sa starog na stari.
    #[test]
    fn only_the_changed_server_is_involved() {
        let keys: Vec<u32> = (1..=2000).collect();
        let between = |rule| {
            let (old, new) = (place(rule, &keys, &THREE), place(rule, &keys, &FOUR));
            let odd = |(a, b): &(&Option<&str>, &Option<&str>)| a != b && **b != Some("D");
            old.iter().zip(&new).filter(odd).count()
        };
        for rule in [Ring(1), Ring(4), Ring(100), Score] {
            assert_eq!(between(rule), 0);
        }
        assert!(between(Rest) > 0);
    }

    /// Od n ka n + 1 ostaje tačno n od n(n + 1) ostataka.
    #[test]
    fn remainders_that_stay() {
        for n in 1..=50_u32 {
            let block = n * (n + 1);
            let same = (0..block).filter(|x| x % n == x % (n + 1)).count();
            assert_eq!(same, n as usize);
        }
    }

    /// Drugačije poređan spisak: ostatak daje drugi server, ostali isti.
    #[test]
    fn order_of_the_list() {
        let keys: Vec<u32> = (1..=500).collect();
        let mixed = ["C", "A", "B"];
        assert!(moved(Rest, &keys, &THREE, &mixed) > 0);
        assert_eq!(moved(Ring(4), &keys, &THREE, &mixed), 0);
        assert_eq!(moved(Score, &keys, &THREE, &mixed), 0);
    }

    /// Zbir umesto mešanja para: najveći zbir uvek ima isti server.
    #[test]
    fn sum_is_not_a_score() {
        let sum = |s: &str, k: u32| {
            u64::from(rendezvous::hash(s)) + u64::from(rendezvous::hash(&k.to_string()))
        };
        let best = |k| THREE.into_iter().max_by_key(|s| sum(s, k));
        assert!((1..=500).all(|k| best(k) == best(1)));
    }

    #[test]
    fn nothing_to_choose_from() {
        for rule in [Rest, Ring(4), Score] {
            assert_eq!(place(rule, &[7], &[]), [None]);
            assert_eq!(place(rule, &[7], &["A"]), [Some("A")]);
        }
        assert_eq!(place(Ring(0), &[7], &["A"]), [None]);
    }
}
