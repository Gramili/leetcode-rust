//! Grupe korisnika: grupa sadrži ljude i druge grupe, a ista osoba može
//! da bude na više mesta.
use std::collections::BTreeSet;
use std::rc::Rc;

/// Component: ko god može da dobije dozvolu.
trait Member {
    /// Broj mesta u stablu, sa ponavljanjem.
    fn seats(&self) -> usize;
    /// Dodaje ljude u zajednički skup.
    fn collect(&self, people: &mut BTreeSet<String>);
}

/// Leaf: jedan čovek.
struct User(&'static str);

/// Composite: `Rc`, jer ista osoba ili grupa sme da stoji na dva mesta.
struct Group {
    members: Vec<Rc<dyn Member>>,
}

impl Member for User {
    fn seats(&self) -> usize {
        1
    }
    fn collect(&self, people: &mut BTreeSet<String>) {
        people.insert(self.0.to_string());
    }
}

impl Member for Group {
    fn seats(&self) -> usize {
        self.members.iter().map(|m| m.seats()).sum()
    }
    fn collect(&self, people: &mut BTreeSet<String>) {
        for member in &self.members {
            member.collect(people);
        }
    }
}

/// Client: ne pita da li je dobio čoveka ili grupu.
fn show(name: &str, member: &dyn Member) {
    let mut people = BTreeSet::new();
    member.collect(&mut people);
    println!("{name}: mesta {}, ljudi {people:?}", member.seats());
}

fn main() {
    let ana = Rc::new(User("ana"));
    let backend = Rc::new(Group {
        members: vec![ana.clone(), Rc::new(User("bojan"))],
    });
    // Ana je i u grupi backend i, posebno, među dežurnima.
    let on_call = Group {
        members: vec![backend.clone(), ana.clone()],
    };
    show("ana", &*ana);
    show("backend", &*backend);
    show("dežurni", &on_call);
}
