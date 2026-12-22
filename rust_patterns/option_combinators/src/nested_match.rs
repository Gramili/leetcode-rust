pub struct Person {
    pub name: String,
    pub boss: Option<String>,
    pub email: Option<String>,
}

/// Zajednička adresa, kad lične nema.
pub const COMMON: &str = "info@firma";

fn find<'a>(people: &'a [Person], name: &str) -> Option<&'a Person> {
    people.iter().find(|person| person.name == name)
}

/// Adresa šefa date osobe, ili zajednička.
pub fn address<'a>(people: &'a [Person], name: &str) -> &'a str {
    match find(people, name) {
        Some(person) => match &person.boss {
            Some(boss_name) => match find(people, boss_name) {
                Some(boss) => match &boss.email {
                    // Prazan tekst nije adresa.
                    Some(email) if !email.is_empty() => email,
                    _ => COMMON, // adresa prazna ili je nema
                },
                None => COMMON, // šef nije na spisku
            },
            None => COMMON, // osoba nema šefa
        },
        None => COMMON, // osoba nije na spisku
    }
}
