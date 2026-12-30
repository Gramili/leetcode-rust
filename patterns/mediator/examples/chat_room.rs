//! Soba za ćaskanje: učesnik šalje sobi, a soba odlučuje kome poruka ide.
//! Učesnici se međusobno ne poznaju, pa ni blokiranje ne rešavaju sami.

/// Colleague: ima sanduče i ništa ne zna o ostalima.
struct User {
    name: &'static str,
    inbox: Vec<String>,
}

/// Mediator: drži učesnike i pravilo ko koga čuje.
#[derive(Default)]
struct Room {
    users: Vec<User>,
    /// Par (ko, koga): prvi ne želi poruke drugog.
    muted: Vec<(usize, usize)>,
}

impl Room {
    /// Učesnik od sobe dobija samo svoj broj.
    fn join(&mut self, name: &'static str) -> usize {
        self.users.push(User {
            name,
            inbox: Vec::new(),
        });
        self.users.len() - 1
    }

    fn mute(&mut self, who: usize, whom: usize) {
        self.muted.push((who, whom));
    }

    /// Jedino mesto kroz koje prolazi svaka poruka.
    fn send(&mut self, from: usize, text: &str) -> usize {
        let line = format!("{}: {text}", self.users[from].name);
        let mut reached = 0;
        for (i, user) in self.users.iter_mut().enumerate() {
            // Ni pošiljalac ni onaj ko ga je utišao ne dobijaju poruku.
            if i == from || self.muted.contains(&(i, from)) {
                continue;
            }
            user.inbox.push(line.clone());
            reached += 1;
        }
        reached
    }
}

fn main() {
    let mut room = Room::default();
    let ana = room.join("Ana");
    let ivan = room.join("Ivan");
    let vera = room.join("Vera");

    println!("stiglo do {}", room.send(ana, "zdravo"));
    room.mute(vera, ivan);
    // Ivan ne zna da ga Vera ne čuje; zna samo koliko ih je dobilo.
    println!("stiglo do {}", room.send(ivan, "ko igra šah?"));
    println!("stiglo do {}", room.send(vera, "ja bih šah"));

    for user in &room.users {
        println!("{} {:?}", user.name, user.inbox);
    }
}
