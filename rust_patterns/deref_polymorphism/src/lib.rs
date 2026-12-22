//! Composition instead of Deref inheritance: štedni račun sa minimumom.
//! `Deref` kao nasleđivanje, kompozicija sa prosleđivanjem, i zajednički trait.
//!
//! Trait se kroz `Deref` ne nasledi: uslov `T: Report` gleda baš `Savings`.
//!
//! ```compile_fail,E0277
//! use pat_deref_polymorphism::by_deref::{Account, Savings};
//! trait Report {
//!     fn line(&self) -> String;
//! }
//! impl Report for Account {
//!     fn line(&self) -> String {
//!         format!("stanje {}", self.balance())
//!     }
//! }
//! fn print(item: &impl Report) -> String {
//!     item.line()
//! }
//! print(&Savings::new(100, 50));
//! ```
//!
//! Ista metoda pozvana tačkom radi, a pomaže i ručno `&*`:
//!
//! ```
//! use pat_deref_polymorphism::by_deref::{Account, Savings};
//! trait Report {
//!     fn line(&self) -> String;
//! }
//! impl Report for Account {
//!     fn line(&self) -> String {
//!         format!("stanje {}", self.balance())
//!     }
//! }
//! fn print(item: &impl Report) -> String {
//!     item.line()
//! }
//! let savings = Savings::new(100, 50);
//! assert_eq!(savings.line(), "stanje 100");
//! assert_eq!(print(&*savings), "stanje 100");
//! ```
//!
//! Ni u spisak `dyn Report` ne može:
//!
//! ```compile_fail,E0277
//! use pat_deref_polymorphism::by_deref::{Account, Savings};
//! trait Report {}
//! impl Report for Account {}
//! let savings = Savings::new(100, 50);
//! let all: Vec<&dyn Report> = vec![&savings];
//! ```
//!
//! `Deref` ne daje vrednost, nego pogled, pa se `Savings` ne može predati
//! funkciji koja uzima `Account`:
//!
//! ```compile_fail,E0308
//! use pat_deref_polymorphism::by_deref::{Account, Savings};
//! fn close(account: Account) {}
//! close(Savings::new(100, 50));
//! ```
//!
//! Bez `DerefMut` ostaje samo čitanje; metode sa `&mut self` ne prolaze:
//!
//! ```compile_fail,E0596
//! struct Read(Vec<u32>);
//! impl std::ops::Deref for Read {
//!     type Target = Vec<u32>;
//!     fn deref(&self) -> &Vec<u32> {
//!         &self.0
//!     }
//! }
//! let mut list = Read(vec![1]);
//! assert_eq!(list.len(), 1);
//! list.push(2);
//! ```
//!
//! `Target` je jedan, pa ni „dva roditelja“ ne mogu:
//!
//! ```compile_fail,E0119
//! use std::ops::Deref;
//! struct Both(u32, String);
//! impl Deref for Both {
//!     type Target = u32;
//!     fn deref(&self) -> &u32 {
//!         &self.0
//!     }
//! }
//! impl Deref for Both {
//!     type Target = String;
//!     fn deref(&self) -> &String {
//!         &self.1
//!     }
//! }
//! ```
//!
//! Kod kompozicije metoda koja nije prosleđena ne postoji:
//!
//! ```compile_fail,E0599
//! use pat_deref_polymorphism::by_composition::Savings;
//! Savings::new(100, 50).bills();
//! ```
//!
//! A sa `Deref` je dostupna, iako je u `Savings` niko nije napisao:
//!
//! ```
//! use pat_deref_polymorphism::by_deref::Savings;
//! assert_eq!(Savings::new(100, 50).bills(), 0);
//! ```

pub mod by_composition;
pub mod by_deref;
pub mod by_trait;

#[cfg(test)]
mod tests {
    use super::by_trait::Ledger;
    use super::{by_composition, by_deref, by_trait};

    /// Stanje posle svih zahteva i koliko ih je odbijeno. Zahtev je (vrsta, iznos).
    macro_rules! run {
        ($m:ident, $start:expr, $floor:expr, $ops:expr) => {{
            let mut savings = $m::Savings::new($start, $floor);
            let mut refused = 0;
            for &(kind, amount) in $ops {
                let op = match kind {
                    0 => $m::Op::Deposit(amount),
                    1 => $m::Op::Withdraw(amount),
                    _ => $m::Op::PayBill(amount),
                };
                refused += u32::from(!$m::apply(&mut savings, &op));
            }
            (savings.balance(), refused)
        }};
    }

    /// podigni 30, plati 40, uplati 10, podigni 10
    const PAGE: [(u8, u32); 4] = [(1, 30), (2, 40), (0, 10), (1, 10)];

    #[test]
    fn page_example() {
        assert_eq!(run!(by_deref, 100, 50, &PAGE), (40, 1));
        assert_eq!(run!(by_composition, 100, 50, &PAGE), (70, 1));
        assert_eq!(run!(by_trait, 100, 50, &PAGE), (70, 1));
    }

    /// Svi spiskovi od tri zahteva: ispravna rešenja nikad ne padnu ispod
    /// minimuma, a Deref se razlikuje samo kad među njima ima plaćanja.
    #[test]
    fn only_pay_bill_breaks_the_rule() {
        let all: Vec<(u8, u32)> = (0..3)
            .flat_map(|kind| [0, 20, 60, 90].map(|amount| (kind, amount)))
            .collect();
        let mut broken = 0;
        for &a in &all {
            for &b in &all {
                for &c in &all {
                    let ops = [a, b, c];
                    let good = run!(by_composition, 100, 50, &ops);
                    assert_eq!(run!(by_trait, 100, 50, &ops), good);
                    assert!(good.0 >= 50);
                    let bad = run!(by_deref, 100, 50, &ops);
                    if ops.iter().all(|op| op.0 != 2) {
                        assert_eq!(bad, good);
                    }
                    broken += u32::from(bad.0 < 50);
                }
            }
        }
        assert!(broken > 0);
    }

    /// Pravilo se zaobiđe i kad se štedni račun preda kao običan.
    #[test]
    fn coercion_forgets_the_rule() {
        fn fee(account: &mut by_deref::Account) -> bool {
            account.withdraw(80)
        }
        let mut savings = by_deref::Savings::new(100, 50);
        assert!(!savings.withdraw(80));
        assert!(fee(&mut savings));
        assert_eq!(savings.balance(), 20);
    }

    /// Kroz dyn se zove podizanje stvarnog tipa, i iz napisane `pay_bill`.
    #[test]
    fn trait_objects_use_the_real_type() {
        let mut plain = by_trait::Account::default();
        plain.deposit(100);
        let mut all: Vec<Box<dyn Ledger>> =
            vec![Box::new(plain), Box::new(by_trait::Savings::new(100, 50))];
        let paid: Vec<bool> = all.iter_mut().map(|a| a.pay_bill(80)).collect();
        assert_eq!(paid, [true, false]);
        let left: Vec<u32> = all.iter().map(|a| a.balance()).collect();
        assert_eq!(left, [20, 100]);
    }

    /// Pokazivač ima istu zamku sa imenima: zato je `Rc::clone` funkcija
    /// koja se zove sa imenom tipa, a ne tačkom.
    #[test]
    fn own_method_hides_the_target() {
        use std::rc::Rc;
        let text = Rc::new(String::from("a"));
        let same: Rc<String> = text.clone();
        let copy: String = (*text).clone();
        assert!(Rc::ptr_eq(&text, &same));
        assert_eq!(copy, "a");
    }
}
