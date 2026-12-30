//! Dnevnik ispisanih poruka se čita unazad, dok je u poslednjih deset
//! sekundi. Jedan poziv je O(k), k je broj ispisanih u tom vremenu.

#[derive(Default)]
pub struct Logger {
    // Samo ispisane poruke, sa vremenom ispisa. Vremena ne opadaju.
    printed: Vec<(i32, String)>,
}

impl Logger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn should_print_message(&mut self, timestamp: i32, message: String) -> bool {
        // Od kraja ka početku. Prva prestarela prekida prolaz, jer su sve
        // pre nje još starije.
        let blocked = self
            .printed
            .iter()
            .rev()
            .take_while(|(time, _)| timestamp - time < 10)
            .any(|(_, text)| *text == message);
        if !blocked {
            self.printed.push((timestamp, message));
        }
        !blocked
    }
}
