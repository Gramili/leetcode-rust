use std::ffi::c_char;

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

pub fn run(text: &str) -> usize {
    let owned = String::from(text);
    // Iza poslednjeg slova ne stoji nula.
    let p = owned.as_ptr();
    unsafe { strlen(p) }
}
