use std::collections::BTreeMap;

/// Garderoba. Pravilo: svaki izdat broj pokazuje na punu kuku.
pub struct Cloakroom {
    pub tickets: BTreeMap<u32, usize>,
    pub hooks: Vec<Option<String>>,
}

#[derive(Debug, PartialEq)]
pub enum Error {
    UnknownTicket,
}

impl Cloakroom {
    /// Gost pokaže broj i dobije ono što je ostavio.
    ///
    /// # Panics
    /// Kad izdat broj pokazuje na praznu kuku: greška u programu.
    pub fn take(&mut self, number: u32) -> Result<String, Error> {
        // Gost može da pogreši, pa je ovo očekivan ishod.
        let hook = self.tickets.remove(&number);
        let hook = hook.ok_or(Error::UnknownTicket)?;
        // Prazna kuka je kršenje našeg pravila, a ne gostova greška.
        let thing = self.hooks[hook].take();
        Ok(thing.expect("izdat broj treba da pokazuje na punu kuku"))
    }
}

/// Usluži goste redom i vrati šta je kome dato ili rečeno.
pub fn serve(room: &mut Cloakroom, numbers: &[u32]) -> Vec<String> {
    let answer = |&n: &u32| match room.take(n) {
        Ok(thing) => thing,
        Err(Error::UnknownTicket) => "nepoznat broj".to_string(),
    };
    numbers.iter().map(answer).collect()
}
