//! Hexagonal architecture (Ports and adapters): kupovina sa lagerom i
//! naplatom. Ista pravila spojena sa tehnikom, iza portova, i kao čiste
//! funkcije sa tankom ljuskom.

pub mod direct;
pub mod functional;
pub mod hexagonal;

#[cfg(test)]
mod tests {
    use super::functional::{Decision, decide, settle};
    use super::hexagonal::*;
    use super::{direct, functional};

    fn shop(stock: u32, balance: u64) -> Shop<MemoryStock, Card> {
        Shop {
            price: 250,
            stock: MemoryStock(stock),
            payment: Card { balance },
        }
    }

    /// Primer sa stranice: odbijena kartica, a roba ipak nestane.
    #[test]
    fn page_example() {
        let mut db = direct::Table { stock: 5 };
        let bank = direct::Bank { balance: 500 };
        let reply = direct::buy("3", 250, &mut db, &bank);
        assert_eq!(reply, "402 kartica odbijena");
        assert_eq!(db.stock, 2);

        let mut shop = shop(5, 500);
        assert_eq!(web("3", &mut shop), "402 kartica odbijena");
        assert_eq!(shop.stock.0, 5);
    }

    /// Lažna banka: odgovor bira test, i pamti šta joj je traženo.
    struct FakeBank {
        answer: bool,
        asked: Vec<u64>,
    }

    impl Payment for FakeBank {
        fn charge(&mut self, total: u64) -> bool {
            self.asked.push(total);
            self.answer
        }
    }

    #[test]
    fn declined_card_is_a_one_line_test() {
        let payment = FakeBank {
            answer: false,
            asked: vec![],
        };
        let mut shop = Shop {
            price: 250,
            stock: MemoryStock(5),
            payment,
        };
        assert_eq!(shop.buy(3), Err(Refusal::Declined));
        assert_eq!(shop.stock.0, 5);
        assert_eq!(shop.payment.asked, [750]);
    }

    /// Kad robe nema, banka ne sme ni da bude pozvana.
    #[test]
    fn bank_is_not_asked_without_stock() {
        let payment = FakeBank {
            answer: true,
            asked: vec![],
        };
        let mut shop = Shop {
            price: 250,
            stock: MemoryStock(2),
            payment,
        };
        assert_eq!(shop.buy(3), Err(Refusal::NotEnough { available: 2 }));
        assert!(shop.payment.asked.is_empty());
    }

    #[test]
    fn two_entrances_share_the_rules() {
        assert_eq!(web("3", &mut shop(5, 2000)), "200 naplaćeno 750");
        assert_eq!(till(3, &mut shop(5, 2000)), "RAČUN 750 din");
        assert_eq!(web("7", &mut shop(5, 2000)), "409 na lageru: 5");
        assert_eq!(till(7, &mut shop(5, 2000)), "STORNO");
        assert_eq!(web("tri", &mut shop(5, 2000)), "400 neispravan broj");
    }

    #[test]
    fn pure_rules_need_no_doubles() {
        assert_eq!(decide(5, 3, 250), Decision::Charge { total: 750 });
        assert_eq!(decide(2, 3, 250), Decision::Refuse { available: 2 });
        assert_eq!(settle(5, 3, false), 5);
        assert_eq!(settle(5, 3, true), 2);
    }

    /// Jezgro i čiste funkcije uvek isto; direktno se razlikuje samo
    /// u lageru, i samo kad je kartica odbijena.
    #[test]
    fn all_small_inputs() {
        for stock in 0..6 {
            for qty in 0..7 {
                for balance in [0, 250, 749, 750, 5000] {
                    let body = qty.to_string();
                    let mut hex = shop(stock, balance);
                    let reply = web(&body, &mut hex);

                    let mut left = stock;
                    assert_eq!(functional::web(&body, 250, &mut left, balance), reply);
                    assert_eq!(left, hex.stock.0);

                    let mut db = direct::Table { stock };
                    let bank = direct::Bank { balance };
                    assert_eq!(direct::buy(&body, 250, &mut db, &bank), reply);
                    let lost = if reply.starts_with("402") { qty } else { 0 };
                    assert_eq!(db.stock, left - lost);
                }
            }
        }
    }
}
