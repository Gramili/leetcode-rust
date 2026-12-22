//! Strategy (GoF, Behavioral): najpovoljnija dostava. Isti izbor sa grananjem
//! na dva mesta, sa tarifama iza trait-a i sa funkcijama kao podacima.

pub mod branches;
pub mod functions;
pub mod strategy;

#[cfg(test)]
mod tests {
    use super::{branches, functions, strategy};

    const ALL: [&str; 3] = ["pošta", "kurir", "paketomat"];

    /// Primer sa stranice: predlog računa sa starom cenom kurira.
    #[test]
    fn page_example() {
        let want = "paketomat: obećano 500, naplaćeno 500";
        assert_eq!(strategy::run(&ALL, 6400), want);
        assert_eq!(functions::run(&ALL, 6400), want);
        assert_eq!(
            branches::run(&ALL, 6400),
            "kurir: obećano 380, naplaćeno 530"
        );
    }

    #[test]
    fn each_tariff_wins_somewhere() {
        let winner = |grams| functions::run(&ALL, grams);
        assert!(winner(900).starts_with("pošta: obećano 260"));
        assert!(winner(2000).starts_with("paketomat: obećano 300"));
        assert!(winner(5000).starts_with("kurir: obećano 470"));
    }

    /// Kad su dve cene iste, uzima se prva sa spiska.
    #[test]
    fn tie_goes_to_the_first() {
        assert!(strategy::run(&["kurir", "pošta"], 4000).starts_with("kurir: obećano 440"));
        assert!(strategy::run(&["pošta", "kurir"], 4000).starts_with("pošta: obećano 440"));
        assert!(functions::run(&["kurir", "pošta"], 4000).starts_with("kurir"));
    }

    #[test]
    fn nothing_offered() {
        assert_eq!(strategy::run(&[], 1000), "nema ponuđenih načina");
        assert_eq!(functions::run(&["balon"], 1000), "nema ponuđenih načina");
    }

    /// Nova tarifa bez izmene postojećeg koda, u oba oblika.
    #[test]
    fn foreign_tariff() {
        struct Flat(u32);
        impl strategy::Tariff for Flat {
            fn name(&self) -> &'static str {
                "akcija"
            }
            fn price(&self, _: u32) -> u32 {
                self.0
            }
        }
        let offered: Vec<Box<dyn strategy::Tariff>> =
            vec![Box::new(strategy::Locker), Box::new(Flat(99))];
        let checkout = strategy::Checkout { offered };
        assert_eq!(checkout.cheapest(9).map(|t| t.name()), Some("akcija"));

        let mut offered = functions::TARIFFS.to_vec();
        offered.push(functions::Tariff {
            name: "vikend",
            price: |kilos| 250 + 20 * kilos,
        });
        assert_eq!(
            functions::cheapest(&offered, 7).map(|t| t.name),
            Some("vikend")
        );
    }

    /// Brojke iz figure: koliko zauzima zapamćena strategija.
    #[test]
    fn sizes_of_stored_strategies() {
        use std::mem::size_of;
        let word = size_of::<usize>();
        assert_eq!(size_of::<fn(u32) -> u32>(), word);
        assert_eq!(size_of::<Box<dyn Fn(u32) -> u32>>(), 2 * word);
        let price = 450_u32;
        let captured = move |_: u32| price;
        assert_eq!(std::mem::size_of_val(&captured), 4);
        let plain = |kilos: u32| 2 * kilos;
        assert_eq!(std::mem::size_of_val(&plain), 0);
        assert_eq!(captured(1) + plain(1), 452);
    }

    /// Sve mase do deset kilograma: oba rešenja se slažu i obećano je naplaćeno.
    #[test]
    fn solutions_agree() {
        for grams in (1..=10_000).step_by(37) {
            let got = strategy::run(&ALL, grams);
            assert_eq!(got, functions::run(&ALL, grams));
            let price = got.rsplit(' ').next().unwrap_or_default();
            assert!(got.contains(&format!("obećano {price},")));
            // Grananje na dva mesta greši čim predloži kurira preko dva kilograma.
            let old = branches::run(&ALL, grams);
            assert_eq!(old == got, grams <= 3000, "{grams}");
        }
    }
}
