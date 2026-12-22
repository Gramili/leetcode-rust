//! Flexible parameters: oznake uz članak. Funkcija koja samo čita traži
//! `&str`, a ona koja tekst čuva `impl Into<String>`. Potpis `&String` tera
//! pozivaoca da napravi tekst koji nikome ne treba.
//!
//! Tekst iz programa ne može u `&String`:
//!
//! ```compile_fail,E0308
//! let tags = pat_flexible_params::by_string::Tags::default();
//! tags.has("rust");
//! ```
//!
//! Ni deo reda, ni `&&str`, ni deljen tekst:
//!
//! ```compile_fail,E0308
//! let line = String::from("rust,web");
//! pat_flexible_params::by_string::Tags::default().has(&line[..4]);
//! ```
//!
//! ```compile_fail,E0308
//! pat_flexible_params::by_string::Tags::default().has(&"rust");
//! ```
//!
//! ```compile_fail,E0308
//! let shared: std::sync::Arc<str> = "rust".into();
//! pat_flexible_params::by_string::Tags::default().has(&shared);
//! ```
//!
//! U `&str` može sve što je tekst, i bez ijednog znaka viška:
//!
//! ```
//! let tags = pat_flexible_params::by_str::Tags::default();
//! let line = String::from("rust,web");
//! let shared: std::sync::Arc<str> = "rust".into();
//! tags.has("rust");
//! tags.has(&line);
//! tags.has(&line[0..4]);
//! tags.has(&shared);
//! ```
//!
//! Isto za nizove: deo niza ne može u `&Vec<T>`, a u `&[T]` može:
//!
//! ```compile_fail,E0308
//! fn sum(v: &Vec<i32>) -> i32 { v.iter().sum() }
//! let v = vec![1, 2, 3];
//! sum(&v[1..]);
//! ```
//!
//! Predat `String` više nije kod pozivaoca:
//!
//! ```compile_fail,E0382
//! let mut tags = pat_flexible_params::by_role::Tags::default();
//! let name = String::from("rust");
//! tags.add(name);
//! println!("{name}");
//! ```
//!
//! Generički parametar ne pretvara sam: `&&str` prolazi u `&str`, a u
//! `impl Into<String>` ne.
//!
//! ```
//! let tags = pat_flexible_params::by_role::Tags::default();
//! for tag in ["rust", "web"].iter() {
//!     tags.has(tag);
//! }
//! ```
//!
//! ```compile_fail,E0277
//! let mut tags = pat_flexible_params::by_role::Tags::default();
//! for tag in ["rust", "web"].iter() {
//!     tags.add(tag);
//! }
//! ```
//!
//! `Arc<str>` se u `String` ne pretvara preko `Into`:
//!
//! ```compile_fail,E0277
//! let mut tags = pat_flexible_params::by_role::Tags::default();
//! let shared: std::sync::Arc<str> = "rust".into();
//! tags.add(shared);
//! ```
//!
//! ```compile_fail,E0277
//! let mut tags = pat_flexible_params::by_role::Tags::default();
//! let shared: std::sync::Arc<str> = "rust".into();
//! tags.add(&shared);
//! ```
//!
//! Kad ni pozivalac ni potpis ne kažu tip, niko ga ne zna:
//!
//! ```compile_fail,E0283
//! let mut tags = pat_flexible_params::by_role::Tags::default();
//! tags.add("rust".into());
//! ```
//!
//! ```compile_fail,E0283
//! fn title(_text: Option<impl Into<String>>) {}
//! title(None);
//! ```
//!
//! Trait sa takvom metodom ne može iza `dyn`:
//!
//! ```compile_fail,E0038
//! trait Store {
//!     fn add(&mut self, tag: impl Into<String>);
//! }
//! fn fill(_store: &mut dyn Store) {}
//! ```

pub mod by_role;
pub mod by_str;
pub mod by_string;

#[cfg(test)]
mod tests {
    use super::{by_role, by_str, by_string};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::path::{Path, PathBuf};
    use std::sync::Arc;

    thread_local!(static COUNT: Cell<usize> = const { Cell::new(0) });

    /// Broji zahteve za memoriju, posebno u svakoj niti.
    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            COUNT.with(|c| c.set(c.get() + 1));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, p: *mut u8, layout: Layout) {
            unsafe { System.dealloc(p, layout) }
        }
    }
    #[global_allocator]
    static ALLOC: Counting = Counting;

    /// Koliko novih tekstova napravi jedan poziv.
    fn copies<T>(run: impl FnOnce() -> T) -> usize {
        let before = COUNT.with(Cell::get);
        let out = run();
        let after = COUNT.with(Cell::get);
        drop(out);
        after - before
    }

    /// Spisak sa mestom unapred, da se broje samo tekstovi.
    fn room() -> Vec<String> {
        Vec::with_capacity(8)
    }

    /// Tabela sa stranice: [literal, deo, String] za čitanje i čuvanje.
    #[test]
    fn copies_per_call() {
        let line = String::from("rust,web");
        let part = &line[5..];

        let mut t = by_string::Tags { list: room() };
        let name = String::from("api");
        let read = [
            copies(|| t.has(&"rust".to_string())),
            copies(|| t.has(&part.to_string())),
            copies(|| t.has(&name)),
        ];
        let keep = [
            copies(|| t.add(&"rust".to_string())),
            copies(|| t.add(&part.to_string())),
            copies(|| t.add(&name)),
        ];
        assert_eq!((read, keep), ([1, 1, 0], [2, 2, 1]));

        let mut t = by_str::Tags { list: room() };
        let name = String::from("api");
        let read = [
            copies(|| t.has("rust")),
            copies(|| t.has(part)),
            copies(|| t.has(&name)),
        ];
        let keep = [
            copies(|| t.add("rust")),
            copies(|| t.add(part)),
            copies(|| t.add(&name)),
        ];
        assert_eq!((read, keep), ([0, 0, 0], [1, 1, 1]));

        let mut t = by_role::Tags { list: room() };
        let name = String::from("api");
        let read = [
            copies(|| t.has("rust")),
            copies(|| t.has(part)),
            copies(|| t.has(&name)),
        ];
        let keep = [
            copies(|| t.add("rust")),
            copies(|| t.add(part)),
            copies(|| t.add(name)),
        ];
        assert_eq!((read, keep), ([0, 0, 0], [1, 1, 0]));
        assert_eq!(t.list, ["rust", "web", "api"]);
    }

    /// Početni primer: isti spisak i isti odgovori, a kopija 5, 2 i 1.
    #[test]
    fn page_example() {
        let line = String::from("rust,web");
        let part = &line[..4];

        let mut a = by_string::Tags { list: room() };
        let owned = String::from("web");
        let n = copies(|| {
            a.add(&"rust".to_string());
            assert!(a.has(&part.to_string()));
            a.add(&owned);
            assert!(!a.has(&"api".to_string()));
        });
        assert_eq!(n, 5);

        let mut b = by_str::Tags { list: room() };
        let owned = String::from("web");
        let n = copies(|| {
            b.add("rust");
            assert!(b.has(part));
            b.add(&owned);
            assert!(!b.has("api"));
        });
        assert_eq!(n, 2);

        let mut c = by_role::Tags { list: room() };
        let owned = String::from("web");
        let n = copies(|| {
            c.add("rust");
            assert!(c.has(part));
            c.add(owned);
            assert!(!c.has("api"));
        });
        assert_eq!(n, 1);
        assert_eq!((&a.list, &b.list), (&c.list, &c.list));
    }

    /// `impl Into<String>` u funkciji koja samo čita: kopija se ne vidi.
    #[test]
    fn into_for_reading_hides_a_copy() {
        fn is_long(text: impl Into<String>) -> bool {
            let text: String = text.into();
            text.len() > 3
        }
        fn is_long_str(text: &str) -> bool {
            text.len() > 3
        }
        let name = String::from("rust");
        assert_eq!(copies(|| is_long(&name)), 1);
        assert_eq!(copies(|| is_long("rust")), 1);
        assert_eq!(copies(|| is_long(name.as_str())), 1);
        assert_eq!(copies(|| is_long_str(&name)), 0);
    }

    /// Običan `String` u potpisu: isti broj kopija kao `impl Into<String>`.
    #[test]
    fn plain_string_costs_the_same() {
        fn add(list: &mut Vec<String>, tag: String) {
            list.push(tag);
        }
        let mut list = room();
        let name = String::from("api");
        assert_eq!(copies(|| add(&mut list, "rust".to_string())), 1);
        assert_eq!(copies(|| add(&mut list, name)), 0);
    }

    /// Putanja: jedan potpis za tekst, `String`, `Path` i `PathBuf`.
    #[test]
    fn as_ref_path() {
        fn extension(path: impl AsRef<Path>) -> Option<String> {
            fn inner(path: &Path) -> Option<String> {
                Some(path.extension()?.to_str()?.to_string())
            }
            inner(path.as_ref())
        }
        let owned = String::from("a.toml");
        let buf = PathBuf::from("b.toml");
        assert_eq!(extension("c.toml").as_deref(), Some("toml"));
        assert_eq!(extension(&owned).as_deref(), Some("toml"));
        assert_eq!(extension(buf.as_path()).as_deref(), Some("toml"));
        assert_eq!(extension(&buf).as_deref(), Some("toml"));
        assert_eq!(extension(buf).as_deref(), Some("toml"));
    }

    /// Tabela iz taba „Dublje“: `impl AsRef<str>` prima svih pet oblika.
    #[test]
    fn as_ref_str_takes_all() {
        fn len(text: impl AsRef<str>) -> usize {
            text.as_ref().len()
        }
        let line = String::from("rust,web");
        let name = String::from("rust");
        let shared: Arc<str> = "rust".into();
        let n = copies(|| {
            assert_eq!((len("rust"), len(&name), len(&line[..4])), (4, 4, 4));
            // Promenljiva petlje je `&&str`.
            for text in ["rust", "java"].iter() {
                assert_eq!((len(text), len(&shared)), (4, 4));
            }
        });
        assert_eq!(n, 0);
    }

    /// Niz tekstova: ista funkcija za `&[String]` i `&[&str]`.
    #[test]
    fn slice_of_as_ref() {
        fn total(all: &[impl AsRef<str>]) -> usize {
            all.iter().map(|t| t.as_ref().len()).sum()
        }
        assert_eq!(total(&["rust", "web"]), 7);
        assert_eq!(total(&[String::from("api")]), 3);
    }

    /// Zahtevi iz tabele: `Arc<str>` na ulazu i `Arc<str>` u spisku.
    #[test]
    fn shared_text() {
        let shared: Arc<str> = "rust".into();
        let mut tags = by_role::Tags::default();
        tags.add(&*shared);
        assert!(tags.has(&shared));
        fn keep(list: &mut Vec<Arc<str>>, tag: impl Into<Arc<str>>) {
            list.push(tag.into());
        }
        let mut list = Vec::new();
        keep(&mut list, "web");
        keep(&mut list, String::from("api"));
        keep(&mut list, Arc::clone(&shared));
        assert_eq!(Arc::strong_count(&shared), 2);
        assert_eq!(list.len(), 3);
    }

    /// `impl ToString` kopira i predat `String`.
    #[test]
    fn to_string_always_copies() {
        fn add(list: &mut Vec<String>, tag: impl ToString) {
            list.push(tag.to_string());
        }
        let mut list = room();
        let name = String::from("api");
        assert_eq!(copies(|| add(&mut list, name)), 1);
    }

    /// U mapi sa ključem `String` traži se preko `&str`, bez kopije.
    #[test]
    fn map_lookup_takes_str() {
        let map = std::collections::HashMap::from([(String::from("rust"), 1)]);
        assert_eq!(copies(|| map.get("rust").copied()), 0);
        assert_eq!(map.get("rust"), Some(&1));
    }

    /// `&[T]` prima ceo niz, njegov deo, polje na stack-u i jedan element.
    #[test]
    fn slice_takes_all() {
        fn sum(v: &[i32]) -> i32 {
            v.iter().sum()
        }
        let v = vec![1, 2, 3];
        let boxed: Box<[i32]> = vec![4, 5].into();
        assert_eq!(copies(|| sum(&v)), 0);
        assert_eq!((sum(&v), sum(&v[1..]), sum(&[7, 8])), (6, 5, 15));
        assert_eq!((sum(&boxed), sum(std::slice::from_ref(&9))), (9, 9));
    }

    /// Deljen tekst: iz `&str` nastaje nov, a `Arc<str>` se samo broji.
    #[test]
    fn str_loses_the_owner() {
        fn keep_str(text: &str) -> Arc<str> {
            text.into()
        }
        fn keep_arc(text: &Arc<str>) -> Arc<str> {
            Arc::clone(text)
        }
        let shared: Arc<str> = "rust".into();
        assert_eq!(copies(|| keep_str(&shared)), 1);
        assert_eq!(copies(|| keep_arc(&shared)), 0);
    }

    /// `&String` ume jedno što `&str` ne ume: da kaže kapacitet.
    #[test]
    fn only_string_knows_capacity() {
        let mut text = String::with_capacity(100);
        text.push('a');
        let view: &str = &text;
        assert_eq!((view.len(), text.capacity() >= 100), (1, true));
        assert_eq!(size_of::<&str>(), 2 * size_of::<&String>());
    }
}
