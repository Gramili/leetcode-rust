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
    pub fn take(&mut self, number: u32) -> Result<String, Error> {
        let hook = self.tickets.remove(&number);
        // Dva različita razloga ovde postaju isti None.
        hook.and_then(|hook| self.hooks.get_mut(hook)?.take())
            .ok_or(Error::UnknownTicket)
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
