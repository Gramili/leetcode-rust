//! Option and enum size: gde stoji oznaka varijante, i kada ne košta ništa.

pub mod boxed;
pub mod largest;
pub mod niche;
pub mod number;

#[cfg(test)]
mod tests {
    use super::largest::Msg;
    use super::*;
    use std::mem::size_of;
    use std::num::NonZeroU64;

    #[test]
    fn page_example() {
        assert_eq!(number::run(7), 32);
        assert_eq!(boxed::run(7), 16);
        assert_eq!(niche::run(7), 3);
        assert_eq!(largest::run(7), 72);
    }

    #[test]
    fn sizes_from_the_page() {
        assert_eq!(size_of::<Option<u64>>(), 16);
        assert_eq!(size_of::<Option<Box<u64>>>(), size_of::<Box<u64>>());
        assert_eq!(size_of::<Option<&u64>>(), 8);
        assert_eq!(size_of::<Option<NonZeroU64>>(), 8);
        assert_eq!(size_of::<Option<bool>>(), 1);
        assert_eq!(size_of::<Option<char>>(), 4);
        assert_eq!(size_of::<Option<u8>>(), 2);
        assert_eq!(size_of::<Msg>(), 24);
    }

    /// Velika varijanta iza Box-a: ceo enum je manji.
    #[test]
    fn a_boxed_variant_shrinks_the_enum() {
        #[allow(dead_code)]
        enum Small {
            Stop,
            Step(u8),
            Big(Box<[u64; 2]>),
        }
        assert_eq!(size_of::<Small>(), 16);
    }

    /// Koliko je podatak udaljen od početka enuma.
    fn offset<T, U>(whole: &T, part: &U) -> usize {
        part as *const U as usize - whole as *const T as usize
    }

    /// Raspored sa slike bira prevodilac, i nije obećan.
    #[test]
    fn offsets_chosen_by_this_compiler() {
        let some = Some(7u64);
        assert_eq!(offset(&some, some.as_ref().unwrap()), 8);
        let step = Msg::Step(9);
        let Msg::Step(a) = &step else { unreachable!() };
        assert_eq!(offset(&step, a), 1);
        let big = Msg::Big([1, 2]);
        let Msg::Big(b) = &big else { unreachable!() };
        assert_eq!(offset(&big, b), 8);
    }

    /// Bajtovi Option<bool>: 0 i 1 su zauzeti, a None je dobio 2.
    /// SAFETY: Option<bool> ovde ima jedan bajt, i on je uvek popunjen.
    #[test]
    fn none_takes_an_unused_value() {
        let byte = |x: Option<bool>| unsafe { std::mem::transmute::<Option<bool>, u8>(x) };
        assert_eq!(byte(Some(false)), 0);
        assert_eq!(byte(Some(true)), 1);
        assert_eq!(byte(None), 2);
    }
}
