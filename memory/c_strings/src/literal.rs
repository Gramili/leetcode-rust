use std::ffi::{CStr, CString, c_char};

unsafe extern "C" {
    fn strcmp(a: *const c_char, b: *const c_char) -> i32;
}

pub fn run(text: &str) -> String {
    let stop: &'static CStr = c"kraj";
    let owned = CString::new(text).expect("bez nule u tekstu");
    // SAFETY: oba teksta postoje i oba imaju nulu na kraju.
    let order = unsafe { strcmp(owned.as_ptr(), stop.as_ptr()) };
    format!("{text} je kraj: {}", order == 0)
}
