//! Alignment: na kojoj adresi vrednost sme da počne, i ko o tome vodi računa.
//!
//! Poravnanje mora da bude stepen dvojke:
//! ```compile_fail,E0589
//! #[repr(align(12))]
//! struct Color([f32; 3]);
//! ```

pub mod copy_out;
pub mod may_start;
pub mod one_block;
pub mod wider;
pub mod wrong_place;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{Layout, alloc, dealloc};

    #[test]
    fn page_example() {
        assert_eq!(may_start::run(3), "true false false false");
        assert_eq!(copy_out::run(3), "3 3");
        assert_eq!(one_block::run(3), "16 4 4");
        assert_eq!(wider::run(3), "9 48");
    }

    /// Isti spisak stoji u `valid` stranice.
    #[test]
    fn answers_on_the_page() {
        let starts = [
            "true false false false",
            "true true false false",
            "true false false false",
            "true true true false",
            "true false false false",
        ];
        for n in 1..=5 {
            assert_eq!(may_start::run(n), starts[n - 1]);
            assert_eq!(copy_out::run(n as u32), format!("{n} {n}"));
            assert_eq!(one_block::run(n), format!("{} 4 4", 4 + 4 * n));
            assert_eq!(wider::run(n), format!("{} {}", 3 * n, 16 * n));
        }
        assert_eq!(may_start::run(0), "true true true true");
        assert_eq!(may_start::run(8), "true true true true");
    }

    /// Veličina i poravnanje iz teksta, na ovom procesoru.
    #[test]
    #[cfg(target_arch = "x86_64")]
    fn sizes_and_alignments() {
        assert_eq!((align_of::<u8>(), align_of::<bool>()), (1, 1));
        assert_eq!((align_of::<u16>(), align_of::<u32>()), (2, 4));
        assert_eq!((align_of::<char>(), align_of::<f64>()), (4, 8));
        assert_eq!((align_of::<u64>(), align_of::<usize>()), (8, 8));
        assert_eq!((size_of::<u128>(), align_of::<u128>()), (16, 16));
        assert_eq!((size_of::<String>(), align_of::<String>()), (24, 8));
        // Niz ima poravnanje svog člana, ma koliko bio dug.
        assert_eq!((size_of::<[u8; 100]>(), align_of::<[u8; 100]>()), (100, 1));
    }

    #[test]
    #[cfg(target_arch = "x86_64")]
    fn vector_types_are_already_aligned() {
        assert_eq!(align_of::<std::arch::x86_64::__m128i>(), 16);
    }

    /// Veličina je uvek deljiva poravnanjem, pa u nizu svako stoji dobro.
    #[test]
    fn every_element_is_aligned() {
        let all = vec![wider::Wide([1, 2, 3]); 100];
        assert_eq!(
            (size_of::<wider::Wide>(), align_of::<wider::Wide>()),
            (16, 16)
        );
        assert!(all.iter().all(|w| std::ptr::from_ref(w).addr() % 16 == 0));
        #[repr(align(16))]
        struct Full(#[allow(dead_code)] [u8; 17]);
        assert_eq!(size_of::<Full>(), 32);
        // Naniže ne ide: ostaje strože od dva.
        #[repr(align(1))]
        struct Low(#[allow(dead_code)] u64);
        assert_eq!(align_of::<Low>(), align_of::<u64>());
    }

    /// Raspored iz četvrtog programa, isproban na pravom bloku.
    #[test]
    fn the_computed_block_works() {
        for n in 1..=100usize {
            let nums = Layout::array::<u32>(n).unwrap();
            let (block, at) = Layout::new::<u8>().extend(nums).unwrap();
            // SAFETY: veličina nije nula, pisanje ostaje u bloku, i blok
            // se vraća sa istim rasporedom.
            unsafe {
                let p = alloc(block);
                assert!(!p.is_null());
                *p = 9;
                let first = p.add(at).cast::<u32>();
                assert!(first.is_aligned());
                for i in 0..n {
                    *first.add(i) = i as u32;
                }
                assert_eq!((*p, *first.add(n - 1)), (9, n as u32 - 1));
                dealloc(p, block);
            }
        }
    }

    /// Kraj bloka: `extend` ne dopunjava, a `pad_to_align` dopuni.
    #[test]
    fn the_end_needs_padding_too() {
        let nums = Layout::array::<u32>(3).unwrap();
        let (block, at) = nums.extend(Layout::new::<u8>()).unwrap();
        assert_eq!((block.size(), at), (13, 12));
        assert_eq!(block.pad_to_align().size(), 16);
    }

    /// Isto pravilo o stepenu dvojke važi i dok program radi.
    #[test]
    fn layout_refuses_twelve() {
        assert!(Layout::from_size_align(24, 12).is_err());
        assert!(Layout::from_size_align(24, 16).is_ok());
        assert!(Layout::array::<u32>(usize::MAX).is_err());
    }

    /// Dva načina za ceo niz bajtova.
    #[test]
    fn whole_slices() {
        let bytes = [1u8, 0, 0, 0, 2, 0, 0, 0, 7];
        let sum: u32 = bytes
            .chunks_exact(4)
            .map(|c| u32::from_le_bytes([c[0], c[1], c[2], c[3]]))
            .sum();
        assert_eq!(sum, 3);
        assert_eq!(bytes.chunks_exact(4).remainder(), [7]);
        // SAFETY: svaka četiri bajta su ispravan u32.
        let (before, mid, after) = unsafe { bytes.align_to::<u32>() };
        assert_eq!(before.len() + 4 * mid.len() + after.len(), 9);
    }
}
