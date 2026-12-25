//! Microkernel and plugins: poruka prolazi kroz dodatke pre slanja. Grananje
//! po imenu, jezgro sa ugovorom za dodatke, i zatvoren spisak koraka.

pub mod branches;
pub mod kernel;
pub mod steps;

#[cfg(test)]
mod tests {
    use super::{branches, kernel, steps};
    use kernel::{Kernel, Plugin, Stage};
    use std::cell::Cell;
    use std::panic::catch_unwind;
    use std::rc::Rc;

    const TEXT: &str = "Termin je sutra u podne";
    const PAGE: [&str; 4] = ["potpis", "skrati", "sat", "prevod"];

    /// Dodatak napisan za ugovor koji jezgro još ne poznaje.
    struct Translate;

    impl Plugin for Translate {
        fn name(&self) -> &'static str {
            "prevod"
        }
        fn contract(&self) -> u32 {
            3
        }
        fn stage(&self) -> Stage {
            Stage::Content
        }
        fn apply(&self, _: &str) -> String {
            unreachable!("odbijen pri ugradnji")
        }
    }

    fn load(name: &str) -> Box<dyn Plugin> {
        match name {
            "sat" => Box::new(kernel::Clock),
            "skrati" => Box::new(kernel::Cut),
            "potpis" => Box::new(kernel::Sign),
            _ => Box::new(Translate),
        }
    }

    fn with_kernel(text: &str, installed: &[&str]) -> (String, Vec<&'static str>) {
        let mut kernel = Kernel::default();
        for name in installed {
            kernel.install(load(name));
        }
        (kernel.send(text), kernel.out)
    }

    /// Svi redosledi datih imena.
    fn orders<'a>(names: &[&'a str]) -> Vec<Vec<&'a str>> {
        if names.is_empty() {
            return vec![vec![]];
        }
        let mut all = vec![];
        for (i, name) in names.iter().enumerate() {
            let mut rest = names.to_vec();
            rest.remove(i);
            for mut tail in orders(&rest) {
                tail.insert(0, name);
                all.push(tail);
            }
        }
        all
    }

    #[test]
    fn page_example() {
        // Grananje: „sat“ pukne i sa njim i cela poruka.
        assert!(catch_unwind(|| branches::send(TEXT, &PAGE)).is_err());
        // Pre toga je potpis već odsečen.
        let half = branches::send(TEXT, &PAGE[..2]);
        assert_eq!(half, "Termin je sutra u podne - Salo");

        let want = "Termin je sutra u podne - Salon Iva";
        let out = vec!["prevod", "sat"];
        assert_eq!(with_kernel(TEXT, &PAGE), (want.to_string(), out.clone()));
        assert_eq!(steps::send(TEXT, &PAGE), (want.to_string(), out));
    }

    /// Slika u „Zadatku“: od šest redosleda tri pravila rade dva, a kad
    /// sat nije broj, nijedan.
    #[test]
    fn six_orders() {
        let good = |text: &'static str| {
            let all = orders(&["sat", "skrati", "potpis"]);
            let sent = all.iter().filter_map(|order| {
                let order = order.clone();
                catch_unwind(move || branches::send(text, &order)).ok()
            });
            sent.filter(|t| t.ends_with(" - Salon Iva")).count()
        };
        assert_eq!(good("Termin je sutra u 10"), 2);
        assert_eq!(good(TEXT), 0);
    }

    /// Jezgro i zatvoren spisak: redosled ugradnje ne menja poruku.
    #[test]
    fn installation_order_does_not_matter() {
        for text in [TEXT, "Termin je sutra u 10", "Vidimo se", ""] {
            let want = with_kernel(text, &PAGE).0;
            for order in orders(&PAGE) {
                assert_eq!(with_kernel(text, &order).0, want);
                assert_eq!(steps::send(text, &order).0, want);
            }
        }
        let sent = with_kernel("Termin je sutra u 10", &PAGE).0;
        assert_eq!(sent, "Termin je sutra u 10:00 - Salon Iva");
    }

    /// Dodatak iz drugog koda, bez izmene jezgra. Kad pukne, isključen je
    /// i za sledeću poruku.
    #[test]
    fn foreign_plugin_is_called_until_it_fails() {
        struct Odd(Rc<Cell<u32>>);
        impl Plugin for Odd {
            fn name(&self) -> &'static str {
                "neparni"
            }
            fn contract(&self) -> u32 {
                kernel::CONTRACT
            }
            fn stage(&self) -> Stage {
                Stage::Content
            }
            fn apply(&self, text: &str) -> String {
                self.0.set(self.0.get() + 1);
                assert!(self.0.get() < 2, "drugi poziv");
                format!("{text}!")
            }
        }
        let calls = Rc::new(Cell::new(0));
        let mut kernel = Kernel::default();
        kernel.install(Box::new(Odd(Rc::clone(&calls))));
        assert_eq!(kernel.send("a"), "a!");
        assert_eq!(kernel.send("b"), "b");
        assert_eq!(kernel.send("c"), "c");
        assert_eq!((calls.get(), kernel.out), (2, vec!["neparni"]));
    }

    /// Nepoznato ime: grananje ga prećuti, druga dva ga prijave.
    #[test]
    fn unknown_name() {
        assert_eq!(branches::send("Vidimo se", &["prevod"]), "Vidimo se");
        let want = ("Vidimo se".to_string(), vec!["prevod"]);
        assert_eq!(with_kernel("Vidimo se", &["prevod"]), want);
        assert_eq!(steps::send("Vidimo se", &["prevod"]), want);
    }
}
