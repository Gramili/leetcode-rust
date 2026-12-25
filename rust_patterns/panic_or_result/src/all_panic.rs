use std::collections::BTreeMap;

/// Garderoba. Pravilo: svaki izdat broj pokazuje na punu kuku.
pub struct Cloakroom {
    pub tickets: BTreeMap<u32, usize>,
    pub hooks: Vec<Option<String>>,
}

impl Cloakroom {
    /// Gost pokaže broj i dobije ono što je ostavio.
    pub fn take(&mut self, number: u32) -> String {
        // Broj je rekao gost, a ovde se računa da sigurno postoji.
        let hook = self.tickets.remove(&number).unwrap();
        self.hooks[hook].take().unwrap()
    }
}

/// Usluži goste redom i vrati šta je kome dato ili rečeno.
pub fn serve(room: &mut Cloakroom, numbers: &[u32]) -> Vec<String> {
    numbers.iter().map(|&n| room.take(n)).collect()
}
