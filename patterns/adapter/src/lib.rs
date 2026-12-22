//! Adapter (GoF, Structural): program plaća u dinarima, a tuđ terminal
//! naplaćuje u parama i odgovara brojevima. Isti primer sa prevodom
//! rasutim po programu, sa omotačem i sa `impl` pravo na tuđem tipu.
//!
//! Tuđ trait na tuđem tipu ne prolazi (E0117), pa tada omotač mora:
//!
//! ```compile_fail,E0117
//! impl std::fmt::Display for Vec<u8> {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{}", self.len())
//!     }
//! }
//! ```
//!
//! Dva prevoda za isti tip takođe ne prolaze (E0119):
//!
//! ```compile_fail,E0119
//! trait Payment { fn rate(&self) -> i64; }
//! struct Terminal;
//! impl Payment for Terminal { fn rate(&self) -> i64 { 100 } }
//! impl Payment for Terminal { fn rate(&self) -> i64 { 1 } }
//! ```

pub mod adapter;
pub mod direct;
pub mod scattered;

#[cfg(test)]
mod tests {
    use super::{adapter, direct, scattered};

    type Purchases<'a> = &'a [(&'a str, u32)];

    /// Skinuto sa kartice, u parama, za sva tri rešenja.
    fn taken(card: i64, purchases: Purchases) -> [i64; 3] {
        let full = card * 100;
        let mut raw = scattered::Terminal::new(full);
        let mut wrapped = adapter::TerminalAdapter::new(adapter::Terminal::new(full));
        let mut own = direct::Terminal::new(full);
        for &(place, dinars) in purchases {
            scattered::sell(&mut raw, place, dinars);
            let a = adapter::sell(&mut wrapped, place, dinars);
            assert_eq!(a, direct::sell(&mut own, place, dinars));
        }
        [
            full - raw.balance(),
            full - wrapped.into_inner().balance(),
            full - own.balance(),
        ]
    }

    /// Primer sa stranice: pretplata od 600 dinara prođe za 6.
    #[test]
    fn page_example() {
        let purchases = [("kasa", 1200), ("sajt", 850), ("pretplata", 600)];
        assert_eq!(taken(2500, &purchases), [205_600, 205_000, 205_000]);
    }

    #[test]
    fn without_subscription_all_agree() {
        let purchases = [("sajt", 10), ("kasa", 9999), ("kasa", 1)];
        assert_eq!(taken(5000, &purchases), [1100; 3]);
    }

    #[test]
    fn codes_become_names() {
        use adapter::{PayError, Payment, Terminal, TerminalAdapter};
        let mut card = TerminalAdapter::new(Terminal::new(1000));
        assert_eq!(card.pay(11), Err(PayError::NoFunds));
        assert_eq!(card.pay(0), Err(PayError::Unknown(13)));
        assert_eq!(card.pay(10), Ok(()));
    }

    /// Klijent radi i sa nečim što nema veze sa terminalom.
    #[test]
    fn client_accepts_a_fake() {
        struct Cash(Vec<u32>);
        impl adapter::Payment for Cash {
            fn pay(&mut self, dinars: u32) -> Result<(), adapter::PayError> {
                self.0.push(dinars);
                Ok(())
            }
        }
        let mut cash = Cash(Vec::new());
        let line = adapter::sell(&mut cash, "kasa", 300);
        assert_eq!(line, "kasa: naplaćeno 300 din");
        assert_eq!(cash.0, [300]);
    }

    /// Kod `impl` na samom tipu stara metoda ostaje nadohvat ruke.
    #[test]
    fn direct_impl_does_not_hide_the_old_method() {
        use direct::{Payment, Terminal};
        let mut terminal = Terminal::new(100_000);
        assert_eq!(terminal.pay(600), Ok(()));
        assert_eq!(terminal.charge_para(600), 0);
        assert_eq!(terminal.balance(), 39_400);
    }

    /// Primeri iz standardne biblioteke koji se pominju na stranici.
    #[test]
    fn standard_library_adapters() {
        use std::io::{Cursor, Read, Seek, SeekFrom, Write};
        let mut out: Vec<u8> = Vec::new();
        out.write_all(b"abc").unwrap();
        let mut text = String::new();
        let mut slice: &[u8] = &out;
        slice.read_to_string(&mut text).unwrap();
        assert_eq!(text, "abc");
        let mut cursor = Cursor::new(out);
        cursor.seek(SeekFrom::Start(1)).unwrap();
        text.clear();
        cursor.read_to_string(&mut text).unwrap();
        assert_eq!(text, "bc");
    }
}
