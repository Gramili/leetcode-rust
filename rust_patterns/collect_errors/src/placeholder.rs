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

/// Vrati vrednost, ili zapamti problem i vrati nulu, odnosno prazan tekst.
fn or_zero<T: Default>(all: &mut Vec<Problem>, r: Result<T, Problem>) -> T {
    r.unwrap_or_else(|p| {
        all.push(p);
        T::default()
    })
}

/// Cela rezervacija, ili spisak problema.
pub fn read(form: &Form) -> Result<Booking, Vec<Problem>> {
    let mut all = Vec::new();
    let name = or_zero(&mut all, full_name(&form.name));
    let guests = number("gostiju", &form.guests, 1, 6);
    let guests = or_zero(&mut all, guests);
    let arrival = number("dolazak", &form.arrival, 1, 30);
    let arrival = or_zero(&mut all, arrival);
    let departure = number("odlazak", &form.departure, 2, 31);
    let departure = or_zero(&mut all, departure);

    // Ovde se više ne zna koji je dan pročitan, a koji zamenjen nulom.
    if departure <= arrival {
        all.push(problem("odlazak", "mora posle dolaska"));
    }
    if !all.is_empty() {
        return Err(all);
    }
    Ok(Booking {
        name,
        guests,
        arrival,
        departure,
    })
}
