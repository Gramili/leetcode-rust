//! Definicija prevedena u kod: član je izgovoren prethodni član.
//! Vreme O(1,3ⁿ), dodatna memorija O(1,3ⁿ).

pub fn count_and_say(n: i32) -> String {
    fn term(n: i32) -> String {
        // Prvi član je zadat, svi ostali se izvode iz njega.
        if n == 1 {
            return String::from("1");
        }
        // chunk_by seče tekst tamo gde se dva suseda razlikuju, pa je svaki
        // komad grupa istih cifara. Izgovori se njena dužina, pa cifra.
        term(n - 1)
            .as_bytes()
            .chunk_by(|a, b| a == b)
            .map(|run| format!("{}{}", run.len(), char::from(run[0])))
            .collect()
    }

    term(n)
}
