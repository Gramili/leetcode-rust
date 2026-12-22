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
    find(people, name)
        // Iz &Option<String> pogled Option<&str>, bez kopije.
        .and_then(|person| person.boss.as_deref())
        // I ovaj korak može da ostane praznih ruku.
        .and_then(|boss_name| find(people, boss_name))
        .and_then(|boss| boss.email.as_deref())
        // Prazan tekst nije adresa, pa i on postaje None.
        .filter(|email| !email.is_empty())
        .unwrap_or(COMMON)
}
