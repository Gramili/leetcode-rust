//! Širenje u krugovima: tekst pročitaj kao dužine grupa i napiši duži.

/// Svaki krug od početka teksta napravi nov, oko 1,5 puta duži početak.
pub fn magical_string(n: i32) -> i32 {
    let n = n as usize;
    let mut text = String::from("122");
    while text.len() < n {
        let mut longer = String::new();
        // prva grupa su jedinice, druga dvojke, i tako naizmenično
        for (length, digit) in text.chars().zip(['1', '2'].iter().cycle()) {
            longer.push(*digit);
            if length == '2' {
                longer.push(*digit);
            }
        }
        // stari tekst je početak novog, pa se ništa ne gubi
        text = longer;
    }
    let ones = text.chars().take(n).filter(|&c| c == '1');
    ones.count() as i32
}
