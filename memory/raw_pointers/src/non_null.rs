use std::ptr::{NonNull, null_mut};

pub fn run(n: i32) -> String {
    let mut value = n;
    let plain: Option<*mut i32> = Some(&raw mut value);
    let full: Option<NonNull<i32>> = NonNull::new(&raw mut value);
    let none: Option<NonNull<i32>> = NonNull::new(null_mut());
    if let Some(p) = full {
        // SAFETY: adresa je od value, koja postoji do kraja funkcije.
        unsafe { *p.as_ptr() += 1 };
    }
    let sizes = (size_of_val(&plain), size_of_val(&none));
    format!("{value}, {} i {}", sizes.0, sizes.1)
}
