//! LeetCode 468: Validate IP Address.
//! https://leetcode.com/problems/validate-ip-address/
//!
//! Za tekst od engleskih slova, cifara, tačaka i dvotački vrati "IPv4",
//! "IPv6" ili "Neither". IPv4 su četiri broja od 0 do 255 bez vodećih nula,
//! razdvojena tačkama. IPv6 je osam delova od jedne do četiri
//! heksadecimalne cifre, razdvojenih dvotačkama; vodeće nule su dozvoljene,
//! a skraćen zapis sa "::" nije.

pub mod one_pass;
pub mod split_parts;
pub mod std_types;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("split_parts", split_parts::valid_ip_address),
    ("one_pass", one_pass::valid_ip_address),
    ("std_types", std_types::valid_ip_address),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::{Ipv4Addr, Ipv6Addr};

    fn check(text: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(text.to_string()), expected, "{name}: {text:?}");
        }
    }

    /// Uzor drugim putem: deo je ispravan ako je u spisku svih ispravnih.
    struct Lists {
        decimal: std::collections::HashSet<String>,
    }

    impl Lists {
        fn new() -> Self {
            Self {
                decimal: (0..=255).map(|x: i32| x.to_string()).collect(),
            }
        }

        fn answer(&self, text: &str) -> &'static str {
            let parts: Vec<&str> = text.split('.').collect();
            if parts.len() == 4 && parts.iter().all(|p| self.decimal.contains(*p)) {
                return "IPv4";
            }
            let hex = |p: &&str| {
                // Dopunjen nulama do četiri, i ponovo ispisan, isti je.
                let full = format!("{p:0>4}").to_lowercase();
                let value = u16::from_str_radix(p, 16);
                !p.starts_with('+') && value.is_ok_and(|v| format!("{v:04x}") == full)
            };
            let parts: Vec<&str> = text.split(':').collect();
            let short = parts.iter().all(|p| (1..5).contains(&p.len()));
            if parts.len() == 8 && short && parts.iter().all(hex) {
                return "IPv6";
            }
            "Neither"
        }
    }

    #[test]
    fn leetcode_examples() {
        check("172.16.254.1", "IPv4");
        check("2001:0db8:85a3:0:0:8A2E:0370:7334", "IPv6");
        check("256.256.256.256", "Neither");
    }

    #[test]
    fn ipv4_borders() {
        check("0.0.0.0", "IPv4");
        check("255.255.255.255", "IPv4");
        for text in [
            "1.1.1.256",
            "1.1.1.999",
            "01.1.1.1",
            "1.1.1.00",
            "1.1.1.000",
            "1.1.1",
            "1.1.1.1.1",
            "1.1.1.1.",
            ".1.1.1.1",
            "1..1.1",
            "1.1.1.",
            "...",
            "1.1.1.1a",
            "1e1.4.5.6",
            "a.b.c.d",
            "1.1.1.1000",
        ] {
            check(text, "Neither");
        }
    }

    #[test]
    fn ipv6_borders() {
        check("1:2:3:4:5:6:7:8", "IPv6");
        check("0000:0000:0000:0000:0000:0000:0000:0000", "IPv6");
        check("ffff:FFFF:ffff:FFFF:ffff:FFFF:ffff:FFFF", "IPv6");
        check("2001:db8:85a3:0:0:8a2e:370:7334", "IPv6");
        for text in [
            "2001:db8:85a3:0:0:8a2e:370:7334:",
            ":2001:db8:85a3:0:0:8a2e:370:7334",
            "2001:db8:85a3::8a2e:370:7334",
            "2001:db8:85a3:0::8a2e:370:7334",
            "02001:db8:85a3:0:0:8a2e:370:7334",
            "2001:db8:85a3:0:0:8a2e:370:733g",
            "1:2:3:4:5:6:7",
            "1:2:3:4:5:6:7:8:9",
            ":::::::",
            "1:2:3:4:5:6:1.2.3.4",
            "1.2.3.4:5:6:7:8",
        ] {
            check(text, "Neither");
        }
    }

    #[test]
    fn neither_kind() {
        for text in ["", "1", "abcd", "12345", "1:2.3:4", "g", "."] {
            check(text, "Neither");
        }
        // Zadatak ne daje ove znakove, ali ne smeju ni da obore program.
        for text in ["+1.1.1.1", " 1.1.1.1", "1.1.1.1 ", "č.1.1.1", "1.1.1.١"] {
            check(text, "Neither");
        }
    }

    /// Dugačak deo: broj koji ne staje ni u jedan celobrojni tip.
    #[test]
    fn long_part() {
        for len in [5, 10, 20, 40, 100_000] {
            let nines = "9".repeat(len);
            let zeros = "0".repeat(len);
            check(&nines, "Neither");
            check(&format!("1.1.1.{nines}"), "Neither");
            check(&format!("{nines}.1.1.1"), "Neither");
            check(&format!("1.1.1.{zeros}1"), "Neither");
            check(&format!("1:2:3:4:5:6:7:{zeros}1"), "Neither");
            check(&".".repeat(len), "Neither");
            check(&":".repeat(len), "Neither");
        }
    }

    /// Tačno u čemu se biblioteka razlikuje od zadatka. Tabela na stranici
    /// navodi baš ove zapise.
    #[test]
    fn library_differences() {
        let v4 = |text: &str| text.parse::<Ipv4Addr>().is_ok();
        let v6 = |text: &str| text.parse::<Ipv6Addr>().is_ok();
        // Skraćenje i IPv4 na kraju: biblioteka prihvata, zadatak ne.
        for text in [
            "::",
            "::1",
            "1::",
            "2001:db8::1",
            "2001:db8:85a3:0::8a2e:370:7334",
            "::ffff:1.2.3.4",
            "1:2:3:4:5:6:1.2.3.4",
        ] {
            assert!(v6(text), "{text}");
            check(text, "Neither");
        }
        // "::" mora da zameni bar jedan deo, i sme da bude samo jedno.
        assert!(!v6("1:2:3:4::5:6:7:8"));
        assert!(!v6("1::2::3"));
        // Vodeće nule: za IPv4 ih odbijaju oboje, za IPv6 ih oboje primaju.
        assert!(!v4("01.1.1.1") && !v4("1.1.1.00"));
        assert!(v6("0001:02:003:0:0:0:0:0008"));
        assert!(!v6("00001:2:3:4:5:6:7:8"));
        // Kratki oblici IPv4, koje neki drugi alati čitaju, ovde ne prolaze.
        assert!(!v4("127.1") && !v4("0x7f.0.0.1") && !v4("2130706433"));
        // Zona mreže pripada drugom tipu, SocketAddrV6.
        assert!(!v6("fe80::1%1"));
    }

    /// Svi tekstovi od nekoliko bitnih znakova: tu nijedno pravilo ne može
    /// da se sakrije.
    #[test]
    fn exhaustive() {
        let lists = Lists::new();
        let all = |alphabet: &[u8], len: u32, wrap: &dyn Fn(&str) -> String| {
            for code in 0..alphabet.len().pow(len) {
                let mut rest = code;
                let text: String = (0..len)
                    .map(|_| {
                        let sign = alphabet[rest % alphabet.len()];
                        rest /= alphabet.len();
                        char::from(sign)
                    })
                    .collect();
                let text = wrap(&text);
                check(&text, lists.answer(&text));
            }
        };
        for len in 0..=7 {
            all(b"025.", len, &|s| s.to_string());
        }
        for len in 0..=5 {
            // Ceo početak ili kraj je ispravan, a menja se ostatak.
            all(b"0129fg.:", len, &|s| format!("1.20.{s}"));
            all(b"01Afg.:", len, &|s| format!("{s}:2:3:4:5:6:7"));
            all(b"01Afg.:", len, &|s| format!("1:2:3:4:5:6{s}"));
        }
        // Svaki broj na svakom mestu, i zapis sa nulom ispred.
        for value in 0..=1_100 {
            for text in [format!("{value}"), format!("0{value}")] {
                for address in [
                    format!("{text}.0.0.0"),
                    format!("0.{text}.0.0"),
                    format!("0.0.0.{text}"),
                ] {
                    check(&address, lists.answer(&address));
                }
            }
        }
    }

    #[test]
    fn random() {
        let lists = Lists::new();
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let mut good = [0; 2];
        for round in 0..60_000 {
            // Ispravna adresa, pa u dve trećine slučajeva pokvareno mesto.
            let mut text = if round % 2 == 0 {
                let parts: Vec<_> = (0..4).map(|_| below(256).to_string()).collect();
                parts.join(".")
            } else {
                let parts: Vec<_> = (0..8)
                    .map(|_| {
                        let width = 1 + below(4);
                        let value = below(1 << (4 * width));
                        if below(2) == 0 {
                            format!("{value:0width$x}")
                        } else {
                            format!("{value:X}")
                        }
                    })
                    .collect();
                parts.join(":")
            };
            if below(3) > 0 {
                let at = below(text.len() + 1);
                let end = (at + below(2)).min(text.len());
                let sign = char::from(b"0129afgZ.:"[below(10)]);
                let new = if below(4) == 0 {
                    String::new()
                } else {
                    sign.to_string()
                };
                text.replace_range(at..end, &new);
            }
            let answer = lists.answer(&text);
            good[round % 2] += usize::from(answer != "Neither");
            check(&text, answer);
        }
        assert!(good.iter().all(|&count| (10_000..29_000).contains(&count)));
    }
}
