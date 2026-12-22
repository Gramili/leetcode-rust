//! Ugrađeni `str::find`: algoritam Two-Way iz standardne biblioteke.
//! Vreme O(m + n), dodatna memorija O(1).

pub fn str_str(haystack: String, needle: String) -> i32 {
    // find vraća mesto prvog pogotka u bajtovima, ili None. Unutra je
    // algoritam Two-Way: linearan je i ne zauzima dodatnu memoriju.
    haystack.find(&needle).map_or(-1, |start| start as i32)
}
