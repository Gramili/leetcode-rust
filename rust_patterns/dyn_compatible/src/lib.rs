//! Dyn-compatible trait: kanali za obaveštenja u mešanom spisku. Trait sa
//! metodama koje ne staju u tabelu (`fail/one_trait.rs`, E0038), isti
//! trait sa `where Self: Sized`, i razdvajanje na dva traita.
//!
//! Sam trait se prevodi, i u generičkoj funkciji radi. Greška nastaje tek
//! kad neko napiše `dyn`:
//!
//! ```
//! trait Channel {
//!     fn send(&self, text: &str) -> String;
//!     fn copy(&self) -> Self;
//! }
//! fn alike<C: Channel>(all: &[C]) -> Vec<String> {
//!     all.iter().map(|c| c.copy().send("a")).collect()
//! }
//! struct Loud;
//! impl Channel for Loud {
//!     fn send(&self, text: &str) -> String { text.to_uppercase() }
//!     fn copy(&self) -> Self { Loud }
//! }
//! assert_eq!(alike(&[Loud, Loud]), ["A", "A"]);
//! ```
//!
//! Nova generička metoda sa gotovim telom ne smeta tuđem `impl`-u, a obori
//! tuđ `dyn`:
//!
//! ```compile_fail,E0038
//! trait Channel {
//!     fn send(&self, text: &str) -> String;
//!     fn send_all<I: IntoIterator<Item = String>>(&self, _: I) {}
//! }
//! struct Loud;
//! impl Channel for Loud {
//!     fn send(&self, text: &str) -> String { text.to_uppercase() }
//! }
//! let all: Vec<Box<dyn Channel>> = vec![Box::new(Loud)];
//! ```
//!
//! Isto, sa `where Self: Sized`, ne smeta nikome:
//!
//! ```
//! trait Channel {
//!     fn send(&self, text: &str) -> String;
//!     fn send_all<I: IntoIterator<Item = String>>(&self, _: I)
//!     where
//!         Self: Sized,
//!     {}
//! }
//! struct Loud;
//! impl Channel for Loud {
//!     fn send(&self, text: &str) -> String { text.to_uppercase() }
//! }
//! let all: Vec<Box<dyn Channel>> = vec![Box::new(Loud)];
//! assert_eq!(all[0].send("a"), "A");
//! ```
//!
//! Izuzeta metoda se kroz `dyn` ne može pozvati. Ova greška nema kod:
//! „the `copy` method cannot be invoked on a trait object“.
//!
//! ```compile_fail
//! use pat_dyn_compatible::where_sized::Channel;
//! fn again(channel: &dyn Channel) {
//!     let _copy = channel.copy();
//! }
//! ```
//!
//! `Clone` traži `Self: Sized`, pa ni trait iznad njega ne može u `dyn`:
//!
//! ```compile_fail,E0038
//! trait Channel: Clone {
//!     fn send(&self, text: &str) -> String;
//! }
//! fn all(_: &[Box<dyn Channel>]) {}
//! ```
//!
//! Ni konstanta, jer u tabeli nema mesta za nju:
//!
//! ```compile_fail,E0038
//! trait Channel {
//!     const NAME: &'static str;
//! }
//! fn all(_: &[Box<dyn Channel>]) {}
//! ```
//!
//! Ni `async fn`, koja vraća tip bez imena:
//!
//! ```compile_fail,E0038,edition2021
//! trait Channel {
//!     async fn send(&self, text: &str) -> String;
//! }
//! fn all(_: &[Box<dyn Channel>]) {}
//! ```
//!
//! Dodatni trait bez `?Sized` ne važi za sam `dyn Channel`:
//!
//! ```compile_fail,E0599
//! trait Channel {
//!     fn send(&self, text: &str) -> String;
//! }
//! trait ChannelExt: Channel {
//!     fn twice(&self) -> [String; 2] { [self.send("a"), self.send("a")] }
//! }
//! impl<C: Channel> ChannelExt for C {}
//! fn use_it(channel: &dyn Channel) {
//!     channel.twice();
//! }
//! ```

pub mod split;
pub mod where_sized;

#[cfg(test)]
mod tests {
    use super::split::{self, ChannelExt};
    use super::where_sized::{self, Channel as _};

    const TEXTS: [&str; 2] = ["kvar na liniji 4", "voda"];
    const SENT: [&str; 6] = [
        "ana: kvar na liniji 4",
        "ana: voda",
        "sms: kvar na",
        "sms: voda",
        "boban: kvar na liniji 4",
        "boban: voda",
    ];

    fn boxed() -> Vec<Box<dyn split::Channel>> {
        vec![
            Box::new(split::Email("ana".into())),
            Box::new(split::Sms(7)),
            Box::new(split::Email("boban".into())),
        ]
    }

    /// Dovoljno je da postoji: kad trait prestane da bude za `dyn`, ovaj
    /// red se ne prevede, i to u biblioteci, a ne kod korisnika.
    const _: Option<&dyn split::Channel> = None;

    #[test]
    fn page_example() {
        assert_eq!(split::shift(&boxed(), &TEXTS), SENT);
        let all: Vec<Box<dyn where_sized::Channel>> = vec![
            Box::new(where_sized::Email("ana".into())),
            Box::new(where_sized::Sms(7)),
            Box::new(where_sized::Email("boban".into())),
        ];
        assert_eq!(where_sized::shift(&all, &TEXTS), SENT);
        assert!(split::shift(&[], &TEXTS).is_empty());
        assert!(split::shift(&boxed(), &[]).is_empty());
    }

    /// Izuzete metode i dalje rade kad je tip poznat.
    #[test]
    fn excluded_methods_work_on_known_type() {
        let ana = where_sized::Email("ana".into());
        assert_eq!(ana.copy().send_all(TEXTS), SENT[..2]);
    }

    /// `send_all` iz dodatnog traita prima i poznat tip i `dyn`, i bilo
    /// koji izvor tekstova.
    #[test]
    fn extension_reaches_both() {
        let known = split::Sms(7);
        let hidden: &dyn split::Channel = &known;
        assert_eq!(known.send_all(TEXTS), hidden.send_all(TEXTS.to_vec()));
        assert_eq!(hidden.send_all("a b".split(' ')), ["sms: a", "sms: b"]);
    }

    /// Zašto `copy` ne može da vrati samu vrednost kroz `dyn`.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<split::Email>(), 24);
        assert_eq!(size_of::<split::Sms>(), 8);
        assert_eq!(size_of::<Box<dyn split::Channel>>(), 16);
    }

    impl Clone for Box<dyn split::Channel> {
        fn clone(&self) -> Self {
            self.boxed_copy()
        }
    }

    /// Sa `boxed_copy` i ceo spisak dobija `Clone`.
    #[test]
    fn list_can_be_cloned() {
        let mut night = boxed().clone();
        night.remove(1);
        assert_eq!(
            split::shift(&night, &["voda"]),
            ["ana: voda", "boban: voda"]
        );
        assert_eq!(boxed().len(), 3);
    }
}
