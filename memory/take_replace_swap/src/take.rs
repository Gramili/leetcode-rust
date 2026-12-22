use std::mem;

struct Draft {
    text: String,
    sent: u32,
}

fn send(draft: &mut Draft) -> String {
    draft.sent += 1;
    // Tekst izlazi, a na njegovom mestu ostaje prazan String.
    let text = mem::take(&mut draft.text);
    text
}

pub fn run(text: &str) -> String {
    let mut draft = Draft {
        text: String::from(text),
        sent: 0,
    };
    let out = send(&mut draft);
    // Nacrt je i dalje ceo, pa u njega može da se piše dalje.
    draft.text.push_str("ok");
    format!("{out}|{}|{}", draft.text, draft.sent)
}
