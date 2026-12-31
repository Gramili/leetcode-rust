use std::ffi::{CString, c_char};

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

pub fn run(text: &str) -> String {
    let owned = CString::new(text).expect("bez nule u tekstu");
    let p = owned.as_ptr();
    // SAFETY: owned još postoji, a na kraju mu je nula.
    let n = unsafe { strlen(p) };
    let all = owned.as_bytes_with_nul().len();
    format!("slova {n}, bajtova {all}")
}
