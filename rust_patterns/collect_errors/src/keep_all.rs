/// Obrazac kako je stigao: sve je tekst.
pub struct Form {
    pub name: String,
    pub guests: String,
    pub arrival: String,
    pub departure: String,
}

/// Rezervacija u jednom mesecu. Ako postoji, sva pravila važe.
#[derive(Debug, PartialEq)]
pub struct Booking {
    pub name: String,
    pub guests: u32,
    pub arrival: u32,
    pub departure: u32,
}

/// Naziv polja, kako piše na obrascu.
type Field = &'static str;

/// Poruka i polje uz koje treba da se ispiše.
#[derive(Debug, PartialEq)]
pub struct Problem {
    pub field: Field,
    pub text: &'static str,
}

fn problem(field: Field, text: &'static str) -> Problem {
    Problem { field, text }
}

/// Ceo broj u datim granicama, inače poruka za to polje.
fn number(field: Field, t: &str, lo: u32, hi: u32) -> Result<u32, Problem> {
    match t.parse() {
        Ok(n) if (lo..=hi).contains(&n) => Ok(n),
        Ok(_) => Err(problem(field, "van granica")),
        Err(_) => Err(problem(field, "samo cifre")),
    }
}

fn full_name(text: &str) -> Result<String, Problem> {
    if text.is_empty() {
        return Err(problem("ime", "obavezno"));
    }
    Ok(text.to_string())
}

/// Problem ide u spisak, a na mestu vrednosti ostaje `None`.
fn keep<T>(all: &mut Vec<Problem>, r: Result<T, Problem>) -> Option<T> {
    r.map_err(|p| all.push(p)).ok()
}

/// Cela rezervacija, ili svi problemi koji se odmah mogu znati.
pub fn read(form: &Form) -> Result<Booking, Vec<Problem>> {
    let mut all = Vec::new();
    let name = keep(&mut all, full_name(&form.name));
    let guests = number("gostiju", &form.guests, 1, 6);
    let guests = keep(&mut all, guests);
    let arrival = number("dolazak", &form.arrival, 1, 30);
    let arrival = keep(&mut all, arrival);
    let departure = number("odlazak", &form.departure, 2, 31);
    let departure = keep(&mut all, departure);

    // Pravilo o dva polja se pita samo kad su oba pročitana.
    let stay = arrival.zip(departure);
    if stay.is_some_and(|(from, to)| to <= from) {
        all.push(problem("odlazak", "mora posle dolaska"));
    }
    // Rezervacija se sklapa samo od pravih vrednosti, bez ijedne zamene.
    match (name, guests, stay) {
        (Some(name), Some(guests), Some((from, to))) if all.is_empty() => {
            // Sve četiri vrednosti su stvarno pročitane.
            Ok(Booking {
                name,
                guests,
                arrival: from,
                departure: to,
            })
        }
        _ => Err(all),
    }
}
