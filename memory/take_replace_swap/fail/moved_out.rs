struct Draft {
    text: String,
    sent: u32,
}

fn send(draft: &mut Draft) -> String {
    draft.sent += 1;
    let text = draft.text;
    text
}

pub fn run(text: &str) -> String {
    let mut draft = Draft {
        text: String::from(text),
        sent: 0,
    };
    let out = send(&mut draft);
    format!("{out}|{}|{}", draft.text, draft.sent)
}
