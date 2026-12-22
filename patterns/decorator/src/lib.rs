//! Decorator (GoF, Structural): cena porudžbine na koju se slažu popust,
//! kupon i dostava. Isti primer bez obrasca, sa omotačima i sa nizom koraka.

pub mod decorator;
pub mod flags;
pub mod steps;

#[cfg(test)]
mod tests {
    use super::decorator::*;
    use super::{flags, steps};

    fn by_steps(base: u32, extras: &[&str]) -> u32 {
        let steps: Vec<_> = extras
            .iter()
            .filter_map(|e| steps::Step::parse(e))
            .collect();
        steps::amount(base, &steps)
    }

    /// Primer sa stranice: redosled menja iznos, a zastavice ga gube.
    #[test]
    fn page_example() {
        let extras = ["kupon", "popust", "dostava"];
        assert_eq!(wrap(2000, &extras).amount(), 1920);
        assert_eq!(by_steps(2000, &extras), 1920);
        assert_eq!(flags::Order::new(2000, &extras).amount(), 1900);
    }

    #[test]
    fn order_of_wrappers_matters() {
        assert_eq!(Discount(Coupon(Base(2000))).amount(), 1620);
        assert_eq!(Coupon(Discount(Base(2000))).amount(), 1600);
    }

    #[test]
    fn same_wrapper_twice() {
        assert_eq!(Discount(Discount(Base(1000))).amount(), 810);
        assert_eq!(wrap(1000, &["popust", "popust"]).amount(), 810);
        // Zastavica ne ume da kaže „dvaput“.
        assert_eq!(flags::Order::new(1000, &["popust", "popust"]).amount(), 900);
    }

    #[test]
    fn coupon_never_goes_below_zero() {
        assert_eq!(wrap(100, &["kupon"]).amount(), 0);
    }

    #[test]
    fn client_sees_only_the_trait() {
        assert_eq!(receipt(&Base(500)), "za naplatu: 500 din");
        assert_eq!(receipt(&*wrap(500, &["dostava"])), "za naplatu: 800 din");
    }

    /// Nov omotač ne traži izmenu nijedne postojeće strukture.
    #[test]
    fn foreign_wrapper() {
        struct Minimum<P>(P, u32);
        impl<P: Price> Price for Minimum<P> {
            fn amount(&self) -> u32 {
                self.0.amount().max(self.1)
            }
        }
        assert_eq!(Minimum(Coupon(Base(300)), 250).amount(), 250);
    }

    /// Svi spiskovi do četiri dodatka: omotači i koraci se uvek slažu.
    #[test]
    fn wrappers_agree_with_steps() {
        let names = ["popust", "kupon", "dostava"];
        for code in 0..81 {
            for len in 0..=4 {
                let mut rest = code;
                let mut extras = Vec::new();
                for _ in 0..len {
                    extras.push(names[rest % 3]);
                    rest /= 3;
                }
                for base in [0, 150, 1000, 2005] {
                    assert_eq!(wrap(base, &extras).amount(), by_steps(base, &extras));
                }
            }
        }
    }
}
