//! Prvo dužina naziva, pa redni broj unutar nazivâ te dužine u osnovi 26.

/// Naziva od jednog slova ima 26, od dva 26², od tri 26³... Kad se preskoče
/// sve kraće grupe, ostatak je obična osnova 26 sa tačno toliko cifara.
pub fn convert_to_title(column_number: i32) -> String {
    // redni broj od nule: A je 0, Z je 25, AA je 26
    let mut rest = column_number as u64 - 1;
    let (mut length, mut group) = (1, 26_u64);
    // preskoči sve nazive kraće od traženog
    while rest >= group {
        rest -= group;
        group *= 26;
        length += 1;
    }
    // unutar grupe je A cifra 0, pa vodeća slova A nisu višak
    let mut title = vec![b'A'; length];
    for slot in title.iter_mut().rev() {
        *slot = b'A' + (rest % 26) as u8;
        rest /= 26;
    }
    String::from_utf8(title).unwrap()
}
