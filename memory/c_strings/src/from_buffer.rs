use std::ffi::{CStr, CString, c_char};

unsafe extern "C" {
    fn strcpy(to: *mut c_char, from: *const c_char) -> *mut c_char;
}

pub fn run(text: &str) -> String {
    let owned = CString::new(text).expect("bez nule u tekstu");
    let mut buf = [b'?'; 12];
    // SAFETY: tekst sa nulom ima najviše 9 bajtova, a mesta je 12.
    unsafe { strcpy(buf.as_mut_ptr().cast(), owned.as_ptr()) };
    // Do prve nule, i nikad preko kraja niza.
    let seen = CStr::from_bytes_until_nul(&buf).expect("ima nulu");
    let got = seen.to_str().expect("ispravan UTF-8");
    format!("{got}, od 12 zauzeto {}", seen.count_bytes() + 1)
}
