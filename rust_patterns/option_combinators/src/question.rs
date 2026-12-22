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

/// Lična adresa šefa. Svaki upitnik je izlaz sa `None`.
fn personal<'a>(people: &'a [Person], name: &str) -> Option<&'a str> {
    let person = find(people, name)?;
    let boss_name = person.boss.as_deref()?;
    // Od ovog reda su dostupni i osoba i njen šef.
    let boss = find(people, boss_name)?;
    let email = boss.email.as_deref()?;
    // Uslov nije Option, pa ide kao običan if.
    if email.is_empty() {
        return None;
    }
    Some(email)
}

/// Adresa šefa date osobe, ili zajednička.
pub fn address<'a>(people: &'a [Person], name: &str) -> &'a str {
    personal(people, name).unwrap_or(COMMON)
}
