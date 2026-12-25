struct Guard {
    name: String,
}

impl Drop for Guard {
    fn drop(&mut self) {
        // Čišćenje koje i samo ume da padne.
        panic!("nije zatvoreno: {}", self.name);
    }
}

pub fn run(text: &str) -> String {
    let title = String::from("ulaz");
    let guard = Guard {
        name: String::from(text),
    };
    let Ok(n) = text.parse::<u32>() else {
        panic!("nije broj")
    };
    format!("{title}: {n} {}", guard.name)
}
