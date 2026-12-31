//! Large arrays and the stack: veliki niz koji treba da bude na heap-u,
//! a usput prođe kroz stack.

pub mod back_to_array;
pub mod boxed_array;
pub mod by_rows;
pub mod copies;
pub mod from_vec;

#[cfg(test)]
mod tests {
    use super::*;
    use std::process::{Command, Output};
    use std::thread;

    const MIB: usize = 1024 * 1024;

    /// Nit sa zadatom granicom; 8 MiB ima glavna nit na Linux-u.
    fn with_stack<T: Send + 'static>(mib: usize, job: impl FnOnce() -> T + Send + 'static) -> T {
        let builder = thread::Builder::new().stack_size(mib * MIB);
        builder.spawn(job).unwrap().join().unwrap()
    }

    /// Program koji pada ruši ceo proces, pa se pušta kao dete.
    #[cfg(debug_assertions)]
    fn child(job: &str) -> Output {
        Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "tests::child_job", "--nocapture"])
            .env("LARGE_ARRAYS_JOB", job)
            .output()
            .unwrap()
    }

    /// Bez promenljive okruženja ne radi ništa.
    #[test]
    fn child_job() {
        match std::env::var("LARGE_ARRAYS_JOB").as_deref() {
            Ok("boxed") => drop(with_stack(8, || boxed_array::run(3))),
            Ok("copies") => drop(with_stack(8, || copies::run(3))),
            _ => {}
        }
    }

    /// Drugi, treći i četvrti program staju i u nit od 2 MiB.
    #[test]
    fn page_example() {
        for color in 1..=9 {
            let want = 2 * u32::from(color);
            assert_eq!(from_vec::run(color), want);
            assert_eq!(back_to_array::run(color), want);
            assert_eq!(by_rows::run(color), want);
        }
    }

    #[cfg(debug_assertions)]
    #[test]
    fn the_other_two_overflow_eight_mib() {
        for job in ["boxed", "copies"] {
            let out = child(job);
            let text = String::from_utf8_lossy(&out.stderr).into_owned();
            assert!(!out.status.success(), "{job}");
            assert!(text.contains("has overflowed its stack"), "{text}");
        }
        assert!(child("nista").status.success());
    }

    /// Funkcije su ispravne: sa dovoljno mesta daju tačan rezultat.
    #[test]
    fn a_bigger_stack_is_enough() {
        assert_eq!(with_stack(24, || boxed_array::run(3)), 6);
        assert_eq!(with_stack(24, || copies::run(3)), 3);
    }

    fn here() -> usize {
        let mark = 0u8;
        std::ptr::from_ref(std::hint::black_box(&mark)) as usize
    }

    /// Koliko je okvir funkcije dugačak: rastojanje od onoga ko je
    /// poziva do funkcije koju ona zove, u celim MiB.
    #[cfg(debug_assertions)]
    #[test]
    fn frame_sizes() {
        fn by_box(from: usize) -> usize {
            let canvas = Box::new([3u8; boxed_array::SIZE]);
            assert_eq!(canvas[5], 3);
            from - here()
        }
        fn by_value(from: usize) -> usize {
            fn with_frame(mut canvas: [u8; copies::SIZE]) -> [u8; copies::SIZE] {
                canvas[0] = 0;
                canvas
            }
            fn corners(_: [u8; copies::SIZE], from: usize) -> usize {
                from - here()
            }
            let canvas = [3u8; copies::SIZE];
            let framed = with_frame(canvas);
            corners(framed, from)
        }
        fn by_view(from: usize) -> usize {
            fn with_frame(canvas: &mut [u8; copies::SIZE]) {
                canvas[0] = 0;
            }
            let mut canvas = [3u8; copies::SIZE];
            with_frame(&mut canvas);
            assert_eq!((canvas[0], canvas[1]), (0, 3));
            from - here()
        }
        fn by_vec(from: usize) -> usize {
            let canvas = vec![3u8; from_vec::SIZE].into_boxed_slice();
            assert_eq!(canvas[5], 3);
            from - here()
        }
        assert_eq!(with_stack(24, || by_box(here())) / MIB, 16);
        assert_eq!(with_stack(24, || by_value(here())) / MIB, 12);
        assert_eq!(with_stack(24, || by_view(here())) / MIB, 3);
        assert!(with_stack(24, || by_vec(here())) < 1024);
    }

    /// Adresa ostaje ista kroz sva pretvaranja, a pokazivač se smanji.
    #[test]
    fn conversions_keep_the_block() {
        let v = vec![7u8; from_vec::SIZE];
        assert_eq!((v.len(), v.capacity()), (16_777_216, 16_777_216));
        let at = v.as_ptr();
        let slice = v.into_boxed_slice();
        assert_eq!((slice.as_ptr(), size_of_val(&slice)), (at, 16));
        let array: Box<[u8; from_vec::SIZE]> = slice.try_into().unwrap();
        assert_eq!((array.as_ptr(), size_of_val(&array)), (at, 8));
    }

    /// Pogrešna dužina vraća isečak nazad.
    #[test]
    fn a_wrong_length_is_an_error() {
        let slice = vec![1u8, 2, 3].into_boxed_slice();
        let array: Result<Box<[u8; 4]>, _> = slice.try_into();
        assert_eq!(*array.unwrap_err(), [1, 2, 3]);
    }

    /// Redovi su jedan do drugog, u jednom bloku od 16 MiB.
    #[test]
    fn rows_are_one_block() {
        let rows = vec![[3u8; by_rows::SIDE]; by_rows::SIDE];
        assert_eq!((rows.len(), rows.capacity()), (4096, 4096));
        assert_eq!(size_of_val(&rows[..]), 16 * MIB);
        let step = rows[1].as_ptr() as usize - rows[0].as_ptr() as usize;
        assert_eq!(step, 4096);
        assert_eq!(rows.as_flattened().len(), from_vec::SIZE);
    }

    /// Struktura sa velikim poljem: na heap-u se pravi deo po deo.
    #[test]
    fn a_struct_holds_the_box() {
        struct Image {
            width: usize,
            dots: Box<[u8]>,
        }
        let image = Image {
            width: 4096,
            dots: vec![0; from_vec::SIZE].into_boxed_slice(),
        };
        assert_eq!(size_of::<Image>(), 24);
        assert_eq!(image.dots.len() / image.width, 4096);
    }
}
