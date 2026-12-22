/// Sistemski sat. Ovde stalno kaže 20, da bi primer bio ponovljiv.
fn system_today() -> i64 {
    20
}

/// Veza ka serveru za poštu.
struct Smtp {
    host: &'static str,
}

impl Smtp {
    fn connect(host: &'static str) -> Smtp {
        Smtp { host }
    }

    fn send(&self, name: &str) {
        // U pravom programu bi ovde pismo zaista otišlo.
        println!("{}: podsetnik za {name}", self.host);
    }
}

/// Podseti svakoga kome pretplata ističe za najviše tri dana.
pub fn remind(users: &[(&str, i64)]) -> Vec<String> {
    let mut reminded = Vec::new();
    let today = system_today();
    for &(name, until) in users {
        if (0..=3).contains(&(until - today)) {
            let smtp = Smtp::connect("mail.firma.rs");
            smtp.send(name);
            reminded.push(name.to_string());
        }
    }
    reminded
}
