//! Bridge (GoF, Structural): vrste obaveštenja (podsetnik, uzbuna) puta
//! kanali (sms, mejl, push). Isti primer sa tipom za svaku kombinaciju,
//! sa mostom i sa generičkim parametrom.

pub mod bridge;
pub mod generic;
pub mod grid;

#[cfg(test)]
mod tests {
    use super::{bridge, generic, grid};

    const KINDS: [&str; 2] = ["podsetnik", "uzbuna"];
    const CHANNELS: [&str; 3] = ["sms", "mejl", "push"];

    /// Sve poslate poruke, po rešenju.
    fn sent(text: &str, notices: &[(&str, &str)]) -> [Vec<String>; 3] {
        let mut out = [Vec::new(), Vec::new(), Vec::new()];
        for &(kind, channel) in notices {
            let known = "poznata vrsta i kanal";
            let notice = grid::make(kind, channel).expect(known);
            notice.send(text, &mut out[0]);
            let notice = bridge::make(kind, channel).expect(known);
            notice.send(text, &mut out[1]);
            let notice = generic::make(kind, channel).expect(known);
            notice.send(text, &mut out[2]);
        }
        out
    }

    /// Primer sa stranice: uzbuna preko push-a ode jednom umesto triput.
    #[test]
    fn page_example() {
        let notices = [("uzbuna", "sms"), ("podsetnik", "mejl"), ("uzbuna", "push")];
        let out = sent("Voda u podrumu, zgrada 3", &notices);
        assert_eq!(out.each_ref().map(Vec::len), [8, 10, 10]);
        assert_eq!(out[1][0], "sms: HITNO: Voda u podrum");
        assert_eq!(out[1][1], "sms: u, zgrada 3");
        assert_eq!(out[1][6], "mejl: Voda u podrumu, zgrada 3");
    }

    /// Jedina razlika od mreže tipova je baš to jedno polje.
    #[test]
    fn grid_differs_only_in_push_alarm() {
        for kind in KINDS {
            for channel in CHANNELS {
                for text in ["a", "tačno dvadeset slova", "duže od dvadeset slova, č ž š"] {
                    let [g, b, s] = sent(text, &[(kind, channel)]);
                    assert_eq!(b, s);
                    assert_eq!(g == b, (kind, channel) != ("uzbuna", "push"));
                }
            }
        }
    }

    #[test]
    fn unknown_names() {
        assert!(grid::make("uzbuna", "golub").is_none());
        assert!(bridge::make("uzbuna", "golub").is_none());
        assert!(bridge::make("pesma", "sms").is_none());
        assert!(generic::make("pesma", "sms").is_none());
    }

    /// Nova vrsta i nov kanal, bez izmene postojećih, i rade zajedno.
    #[test]
    fn new_kind_and_new_channel() {
        use generic::{Alarm, Channel, Notice};
        struct Log;
        impl Channel for Log {
            fn deliver(&self, text: &str, out: &mut Vec<String>) {
                out.push(format!("log: {text}"));
            }
        }
        struct Quiet<C>(C);
        impl<C: Channel> Notice for Quiet<C> {
            fn send(&self, text: &str, out: &mut Vec<String>) {
                self.0.deliver(&text.to_lowercase(), out);
            }
        }
        let mut out = Vec::new();
        Quiet(Log).send("VODA", &mut out);
        Alarm { channel: Log }.send("VODA", &mut out);
        assert_eq!(out.len(), 4);
        assert_eq!(out[0], "log: voda");
    }

    /// Koliko mesta zauzima most: pokazivač protiv ničega.
    #[test]
    fn sizes() {
        let word = std::mem::size_of::<usize>();
        assert_eq!(std::mem::size_of::<bridge::Alarm>(), 2 * word);
        assert_eq!(std::mem::size_of::<generic::Alarm<generic::Sms>>(), 0);
    }

    /// HashMap je most u standardnoj biblioteci: mapa puta način mešanja.
    #[test]
    fn hash_map_is_a_bridge() {
        use std::collections::HashMap;
        use std::hash::{BuildHasherDefault, Hasher};
        #[derive(Default)]
        struct Sum(u64);
        impl Hasher for Sum {
            fn write(&mut self, bytes: &[u8]) {
                self.0 += bytes.iter().map(|&b| u64::from(b)).sum::<u64>();
            }
            fn finish(&self) -> u64 {
                self.0
            }
        }
        let mut map: HashMap<&str, i32, BuildHasherDefault<Sum>> = HashMap::default();
        map.insert("ab", 1);
        map.insert("ba", 2);
        assert_eq!((map["ab"], map["ba"]), (1, 2));
    }
}
